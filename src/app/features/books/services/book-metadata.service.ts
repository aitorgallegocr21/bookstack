import { Injectable, inject } from '@angular/core';
import { ConfigurableMetadataProvider } from '../../../core/models/app-preferences.model';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { I18nService } from '@core/i18n/i18n.service';
import {
  BookMetadataCandidate,
  DuplicateLibraryMatch,
  MetadataProviderSource,
  MetadataSearchOptions,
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
  fetchOpenLibraryWorkDetails,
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
  private readonly i18n = inject(I18nService);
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

  async lookupByIsbn(rawIsbn: string, signal?: AbortSignal): Promise<BookMetadataCandidate | null> {
    this.assertOnline();
    if (signal?.aborted) return null;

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
      primaryTasks.push(fetchOpenLibraryIsbnCandidate(normalizedIsbn, signal));
    }
    if (enabledSet.has('googlebooks')) {
      primaryTasks.push(fetchGoogleBooksIsbnCandidate(normalizedIsbn, signal));
    }

    let resolved: BookMetadataCandidate | null = null;
    if (primaryTasks.length > 0) {
      const settled = await Promise.allSettled(primaryTasks);
      if (signal?.aborted) return null;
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
        secondaryRequests.push(fetchWikidataIsbnCandidates(normalizedIsbn, signal));
      }
      if (enabledSet.has('archive')) {
        secondaryRequests.push(fetchCrossrefIsbnCandidates(normalizedIsbn, signal));
      }
      if (enabledSet.has('openlibrary') && resolved?.workKey) {
        secondaryRequests.push(
          fetchOpenLibraryWorkEditions(
            resolved.workKey,
            {
              title: resolved.title,
              author: resolved.author,
            },
            signal
          )
        );
      }

      const secondarySettled = await Promise.allSettled(secondaryRequests);
      if (signal?.aborted) return null;
      for (const settled of secondarySettled) {
        if (settled.status !== 'fulfilled') continue;
        for (const extra of settled.value) {
          resolved = resolved ? mergeCandidates(resolved, extra) : extra;
        }
      }
    }

    if (resolved && !resolved.coverUrl && enabledSet.has('openlibrary')) {
      if (signal?.aborted) return null;
      const probedCover = await probeOpenLibraryIsbnCover(normalizedIsbn, undefined, signal);
      if (signal?.aborted) return null;
      if (probedCover) resolved = { ...resolved, coverUrl: probedCover };
    }

    if (resolved && !signal?.aborted) this.setInCache(this.isbnCache, cacheKey, resolved);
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
    hints?: SearchQueryHints,
    options?: MetadataSearchOptions
  ): Promise<BookMetadataCandidate[]> {
    this.assertOnline();
    const signal = options?.signal;
    const onProgress = options?.onProgress;
    if (signal?.aborted) return [];

    const parsedHint = parseStructuredSearchHint(rawQuery, hints);
    const { query } = parsedHint;
    if (query.length < 2) return [];

    const enabledProviders = this.getEnabledOrderedProviders();

    if (isValidIsbn(query)) {
      const match = await this.lookupByIsbn(query, signal);
      if (signal?.aborted) return [];
      const results = match ? [match] : [];
      onProgress?.({
        candidates: results,
        completedProviders: enabledProviders.length,
        totalProviders: enabledProviders.length,
        isFinal: true,
      });
      return results;
    }

    if (enabledProviders.length === 0) return [];

    const quotaLimit = this.appPreferences.metadataSearchQuota();
    const preferredLanguage = this.i18n.locale();
    const baseKey =
      hints?.title || hints?.author
        ? `${query.toLowerCase()}|t:${parsedHint.title?.toLowerCase() ?? ''}|a:${parsedHint.author?.toLowerCase() ?? ''}`
        : query.toLowerCase();
    const cacheKey = `${baseKey}|p:${enabledProviders.join(',')}|q:${quotaLimit}|l:${preferredLanguage}`;
    const rankingContext = {
      query,
      title: parsedHint.title,
      author: parsedHint.author,
      preferredLanguage,
    };
    const cached = this.getFromCache(this.queryCache, cacheKey);
    if (cached) {
      onProgress?.({
        candidates: cached,
        completedProviders: enabledProviders.length,
        totalProviders: enabledProviders.length,
        isFinal: true,
      });
      return cached;
    }

    const providerRequests: Record<
      ConfigurableMetadataProvider,
      () => Promise<BookMetadataCandidate[]>
    > = {
      openlibrary: () => fetchOpenLibrarySearchCandidates(parsedHint, signal),
      googlebooks: () => fetchGoogleBooksSearchCandidates(parsedHint, signal),
      applebooks: () => fetchAppleBooksSearchCandidates(query, signal),
      wikidata: () => fetchWikidataSearchCandidates(query, signal),
      archive: () => fetchArchiveAndCrossrefCandidates(query, signal),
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
    const expandedOrder = this.expandProviderQuotaOrder(enabledProviders);
    const totalProviders = providersToQuery.length;

    let completedProviders = 0;
    let failedProviders = 0;
    const collected: BookMetadataCandidate[] = [];

    const providerPromises = providersToQuery.map((provider) =>
      providerRequests[provider]().then(
        (candidates) => {
          completedProviders++;
          if (candidates.length > 0) {
            collected.push(...candidates);
          }
          if (
            !signal?.aborted &&
            (candidates.length > 0 || completedProviders === totalProviders)
          ) {
            const fused = fuseEquivalentCandidates(collected, preferredLanguage);
            const ranked = rankBalancedCandidates(fused, quotaLimit, expandedOrder, rankingContext);
            onProgress?.({
              candidates: ranked,
              completedProviders,
              totalProviders,
              isFinal: completedProviders === totalProviders,
            });
          }
          return candidates;
        },
        (err) => {
          completedProviders++;
          failedProviders++;
          if (
            !signal?.aborted &&
            completedProviders === totalProviders &&
            failedProviders < totalProviders
          ) {
            const fused = fuseEquivalentCandidates(collected, preferredLanguage);
            const ranked = rankBalancedCandidates(fused, quotaLimit, expandedOrder, rankingContext);
            onProgress?.({
              candidates: ranked,
              completedProviders,
              totalProviders,
              isFinal: true,
            });
          }
          throw err;
        }
      )
    );

    await Promise.allSettled(providerPromises);

    if (signal?.aborted) return [];

    if (failedProviders === totalProviders) {
      throw new BookMetadataError('LOOKUP_FAILED', 'All metadata providers failed during search.');
    }

    const fused = fuseEquivalentCandidates(collected, preferredLanguage);
    const ranked = rankBalancedCandidates(fused, quotaLimit, expandedOrder, rankingContext);

    this.setInCache(this.queryCache, cacheKey, ranked);
    return ranked;
  }

  /**
   * Fetches missing edition metadata (pages/cover) and work description/subjects for an Open Library candidate on demand.
   */
  async enrichCandidateOnApply(
    candidate: BookMetadataCandidate,
    signal?: AbortSignal
  ): Promise<BookMetadataCandidate> {
    if (this.appPreferences.offlineMode() || signal?.aborted || !candidate.workKey) {
      return candidate;
    }

    const needsEditions = !candidate.totalPages || !candidate.coverUrl;
    const needsWorkDetails = !candidate.synopsis?.trim() || !candidate.genre?.length;
    if (!needsEditions && !needsWorkDetails) {
      return candidate;
    }

    if (!this.getEnabledOrderedProviders().includes('openlibrary')) {
      return candidate;
    }

    let enriched = candidate;
    const preferredLanguage = this.i18n.locale();

    if (needsEditions) {
      try {
        const editions = await fetchOpenLibraryWorkEditions(
          candidate.workKey,
          {
            title: candidate.title,
            author: candidate.author,
          },
          signal
        );
        if (!signal?.aborted) {
          for (const edition of editions) {
            enriched = mergeCandidates(enriched, edition, preferredLanguage);
            if (hasAllKeyFields(enriched)) break;
          }
        }
      } catch {
        // Optional edition lookup must not fail candidate application
      }
    }

    if (signal?.aborted) {
      return enriched;
    }

    if (!enriched.synopsis?.trim() || !enriched.genre?.length) {
      try {
        const workDetails = await fetchOpenLibraryWorkDetails(candidate.workKey, signal);
        if (!signal?.aborted && workDetails) {
          enriched = {
            ...enriched,
            ...(!enriched.synopsis?.trim() && workDetails.synopsis
              ? { synopsis: workDetails.synopsis }
              : {}),
            ...(!enriched.genre?.length && workDetails.genre?.length
              ? { genre: workDetails.genre }
              : {}),
          };
        }
      } catch {
        // Optional work description lookup must not fail candidate application
      }
    }

    return enriched;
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
