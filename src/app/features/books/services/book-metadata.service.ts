import { Injectable, inject } from '@angular/core';
import { ConfigurableMetadataProvider } from '../../../core/models/app-preferences.model';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import {
  BookMetadataCandidate,
  DuplicateLibraryMatch,
  MetadataProviderSource,
} from '../models/book-metadata.model';
import { isValidIsbn, normalizeIsbn } from '../utils/isbn.utils';
import {
  findDuplicateBookInLibrary,
  fuseEquivalentCandidates,
  hasAllKeyFields,
  mergeCandidates,
  parseStructuredSearchHint,
  rankBalancedCandidates,
  SearchQueryHints,
  verifyStrictTitleAuthorCandidate,
} from '../utils/metadata-fusion.utils';
import {
  fetchAppleBooksSearchCandidates,
  fetchArchiveAndCrossrefCandidates,
  fetchCrossrefIsbnCandidates,
  fetchGoogleBooksIsbnCandidate,
  fetchGoogleBooksSearchCandidates,
  fetchOpenLibraryIsbnBatch,
  fetchOpenLibraryIsbnCandidate,
  fetchOpenLibrarySearchCandidates,
  fetchOpenLibraryWorkEditions,
  fetchWikidataIsbnCandidates,
  fetchWikidataSearchCandidates,
  probeOpenLibraryIsbnCover,
} from '../utils/metadata-providers.utils';
import { BooksService } from '@domain/books/services/books.service';
import { ImageOptimizerService } from './image-optimizer.service';

export { mergeCandidates } from '../utils/metadata-fusion.utils';
export type { SearchQueryHints } from '../utils/metadata-fusion.utils';

export type BookMetadataErrorCode = 'INVALID_ISBN' | 'LOOKUP_FAILED' | 'OFFLINE_MODE';

export class BookMetadataError extends Error {
  constructor(
    public readonly code: BookMetadataErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'BookMetadataError';
  }
}

const MAX_CACHE_ENTRIES = 50;
const MAX_OPEN_LIBRARY_BATCH_SIZE = 20;

@Injectable({ providedIn: 'root' })
export class BookMetadataService {
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly booksService = inject(BooksService);
  private readonly imageOptimizer = inject(ImageOptimizerService);

  private readonly isbnCache = new Map<string, BookMetadataCandidate>();
  private readonly queryCache = new Map<string, BookMetadataCandidate[]>();

  private assertOnline(): void {
    if (this.appPreferences.offlineMode()) {
      throw new BookMetadataError(
        'OFFLINE_MODE',
        '100% Offline Mode is active. Outbound metadata requests are blocked.'
      );
    }
  }

  private getEnabledOrderedProviders(): ConfigurableMetadataProvider[] {
    return this.appPreferences
      .metadataProviders()
      .filter((provider) => provider.enabled)
      .map((provider) => provider.id);
  }

  private expandProviderQuotaOrder(
    enabledProviders: readonly ConfigurableMetadataProvider[]
  ): MetadataProviderSource[] {
    const expanded: MetadataProviderSource[] = [];
    for (const id of enabledProviders) {
      if (id === 'archive') expanded.push('archive', 'crossref');
      else expanded.push(id);
    }
    return expanded;
  }

  clearSessionCache(): void {
    this.isbnCache.clear();
    this.queryCache.clear();
  }

  async lookupByIsbn(rawIsbn: string): Promise<BookMetadataCandidate | null> {
    this.assertOnline();

    const normalizedIsbn = normalizeIsbn(rawIsbn);
    if (!normalizedIsbn) {
      throw new BookMetadataError('INVALID_ISBN', 'Invalid ISBN checksum or format.');
    }

    const enabledProviders = this.getEnabledOrderedProviders();
    if (enabledProviders.length === 0) return null;

    const enabledSet = new Set(enabledProviders);
    const cacheKey = `${normalizedIsbn}|${enabledProviders.join(',')}`;
    const cached = this.getFromCache(this.isbnCache, cacheKey);
    if (cached) return cached;

    const primaryTasks: Promise<BookMetadataCandidate | null>[] = [];
    if (enabledSet.has('openlibrary')) {
      primaryTasks.push(fetchOpenLibraryIsbnCandidate(normalizedIsbn));
    }
    if (enabledSet.has('googlebooks')) {
      primaryTasks.push(fetchGoogleBooksIsbnCandidate(normalizedIsbn));
    }

    let resolved: BookMetadataCandidate | null = null;
    if (primaryTasks.length > 0) {
      const settled = await Promise.allSettled(primaryTasks);
      if (settled.every((item) => item.status === 'rejected')) {
        throw new BookMetadataError(
          'LOOKUP_FAILED',
          'Enabled metadata providers failed during ISBN lookup.'
        );
      }

      for (const item of settled) {
        if (item.status === 'fulfilled' && item.value !== null) {
          resolved = resolved ? mergeCandidates(resolved, item.value) : item.value;
        }
      }
    }

    if (!resolved || !hasAllKeyFields(resolved)) {
      const secondaryRequests: Promise<BookMetadataCandidate[]>[] = [];
      if (enabledSet.has('wikidata')) {
        secondaryRequests.push(fetchWikidataIsbnCandidates(normalizedIsbn));
      }
      if (enabledSet.has('archive')) {
        secondaryRequests.push(fetchCrossrefIsbnCandidates(normalizedIsbn));
      }
      if (enabledSet.has('openlibrary') && resolved?.workKey) {
        secondaryRequests.push(
          fetchOpenLibraryWorkEditions(resolved.workKey, {
            title: resolved.title,
            author: resolved.author,
          })
        );
      }

      const secondarySettled = await Promise.allSettled(secondaryRequests);
      for (const settled of secondarySettled) {
        if (settled.status !== 'fulfilled') continue;
        for (const extra of settled.value) {
          resolved = resolved ? mergeCandidates(resolved, extra) : extra;
        }
      }
    }

    if (resolved && !resolved.coverUrl && enabledSet.has('openlibrary')) {
      const probedCover = await probeOpenLibraryIsbnCover(normalizedIsbn);
      if (probedCover) resolved = { ...resolved, coverUrl: probedCover };
    }

    if (resolved) this.setInCache(this.isbnCache, cacheKey, resolved);
    return resolved;
  }

  async lookupBatchByIsbns(
    rawIsbns: readonly string[]
  ): Promise<Map<string, BookMetadataCandidate>> {
    this.assertOnline();

    const enabledProviders = this.getEnabledOrderedProviders();
    const enabledSet = new Set(enabledProviders);
    const result = new Map<string, BookMetadataCandidate>();
    if (enabledProviders.length === 0) return result;

    const providerSignature = enabledProviders.join(',');
    const uncachedIsbns: string[] = [];
    const seen = new Set<string>();

    for (const rawIsbn of rawIsbns) {
      const normalized = normalizeIsbn(rawIsbn);
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);

      const cached = this.getFromCache(this.isbnCache, `${normalized}|${providerSignature}`);
      if (cached) result.set(normalized, cached);
      else uncachedIsbns.push(normalized);
    }

    for (let i = 0; i < uncachedIsbns.length; i += MAX_OPEN_LIBRARY_BATCH_SIZE) {
      const chunk = uncachedIsbns.slice(i, i + MAX_OPEN_LIBRARY_BATCH_SIZE);

      if (enabledSet.has('openlibrary')) {
        try {
          const parsedMap = await fetchOpenLibraryIsbnBatch(chunk);
          for (const [isbn, candidate] of parsedMap.entries()) {
            result.set(isbn, candidate);
            if (candidate.coverUrl && candidate.totalPages) {
              this.setInCache(this.isbnCache, `${isbn}|${providerSignature}`, candidate);
            }
          }
        } catch {
          // Ignore transient batch chunk failures so per-ISBN fallback can recover
        }
      }

      const incompleteInChunk = chunk.filter((isbn) => {
        const current = result.get(isbn);
        return !current || !current.coverUrl || !current.totalPages;
      });

      if (incompleteInChunk.length > 0) {
        const fallbackResults = await Promise.allSettled(
          incompleteInChunk.map(async (isbn) => ({
            isbn,
            candidate: await this.lookupByIsbn(isbn),
          }))
        );

        for (const settled of fallbackResults) {
          if (settled.status !== 'fulfilled' || !settled.value.candidate) continue;
          const { isbn, candidate } = settled.value;
          const existing = result.get(isbn);
          const merged = existing ? mergeCandidates(existing, candidate) : candidate;
          this.setInCache(this.isbnCache, `${isbn}|${providerSignature}`, merged);
          result.set(isbn, merged);
        }
      }
    }

    return result;
  }

  verifyStrictTitleAuthorCandidate(
    book: { title: string; author: string; publisher?: string; publicationYear?: number },
    candidates: readonly BookMetadataCandidate[]
  ): BookMetadataCandidate | null {
    return verifyStrictTitleAuthorCandidate(book, candidates);
  }

  async searchByQuery(
    rawQuery: string,
    hints?: SearchQueryHints
  ): Promise<BookMetadataCandidate[]> {
    this.assertOnline();

    const parsedHint = parseStructuredSearchHint(rawQuery, hints);
    const { query } = parsedHint;
    if (query.length < 2) return [];

    if (isValidIsbn(query)) {
      const match = await this.lookupByIsbn(query);
      return match ? [match] : [];
    }

    const enabledProviders = this.getEnabledOrderedProviders();
    if (enabledProviders.length === 0) return [];

    const quotaLimit = this.appPreferences.metadataSearchQuota();
    const baseKey =
      hints?.title || hints?.author
        ? `${query.toLowerCase()}|t:${parsedHint.title?.toLowerCase() ?? ''}|a:${parsedHint.author?.toLowerCase() ?? ''}`
        : query.toLowerCase();
    const cacheKey = `${baseKey}|p:${enabledProviders.join(',')}|q:${quotaLimit}`;
    const cached = this.getFromCache(this.queryCache, cacheKey);
    if (cached) return cached;

    const providerRequests: Record<
      ConfigurableMetadataProvider,
      () => Promise<BookMetadataCandidate[]>
    > = {
      openlibrary: () => fetchOpenLibrarySearchCandidates(parsedHint),
      googlebooks: () => fetchGoogleBooksSearchCandidates(parsedHint),
      applebooks: () => fetchAppleBooksSearchCandidates(query),
      wikidata: () => fetchWikidataSearchCandidates(query),
      archive: () => fetchArchiveAndCrossrefCandidates(query),
    };

    const fetchOrder: readonly ConfigurableMetadataProvider[] = [
      'openlibrary',
      'googlebooks',
      'applebooks',
      'wikidata',
      'archive',
    ];
    const enabledSet = new Set(enabledProviders);
    const providersToQuery = fetchOrder.filter((provider) => enabledSet.has(provider));

    const settled = await Promise.allSettled(
      providersToQuery.map((provider) => providerRequests[provider]())
    );

    if (settled.every((result) => result.status === 'rejected')) {
      throw new BookMetadataError('LOOKUP_FAILED', 'All metadata providers failed during search.');
    }

    const combined: BookMetadataCandidate[] = settled.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : []
    );

    const fused = fuseEquivalentCandidates(combined);
    const ranked = rankBalancedCandidates(
      fused,
      quotaLimit,
      this.expandProviderQuotaOrder(enabledProviders)
    );

    this.setInCache(this.queryCache, cacheKey, ranked);
    return ranked;
  }

  private getFromCache<T>(cache: Map<string, T>, key: string): T | undefined {
    const value = cache.get(key);
    if (value !== undefined) {
      cache.delete(key);
      cache.set(key, value);
    }
    return value;
  }

  private setInCache<T>(cache: Map<string, T>, key: string, value: T): void {
    if (cache.has(key)) {
      cache.delete(key);
    } else if (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) cache.delete(oldestKey);
    }
    cache.set(key, value);
  }

  async resolveLocalCover(coverUrl?: string): Promise<string | undefined> {
    this.assertOnline();
    const trimmed = coverUrl?.trim();
    if (!trimmed) return undefined;
    const optimized = await this.imageOptimizer.optimizeRemoteUrl(trimmed);
    return optimized || undefined;
  }

  findDuplicateInLibrary(
    input: { isbn?: string | null; title?: string | null; author?: string | null },
    excludeBookId?: string
  ): DuplicateLibraryMatch | null {
    return findDuplicateBookInLibrary(this.booksService.books(), input, excludeBookId);
  }
}
