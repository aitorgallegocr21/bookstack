import { Injectable, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { AppPreferencesService } from '@core/services/app-preferences.service';
import { MetadataCacheService } from '@core/services/metadata-cache.service';
import { normalizeTextForComparison } from '../../books/utils/metadata-matching.utils';
import {
  SagaMetadataCandidate,
  SagaMetadataLookupResult,
} from '../models/series-metadata-lookup.model';
import {
  fetchOpenLibrarySeriesCandidates,
  fetchWikidataSeriesCandidates,
} from '../utils/series-metadata-providers.utils';

const MAX_SERIES_CANDIDATES = 5;

function isSagaCandidateArray(value: unknown): value is SagaMetadataCandidate[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { title?: unknown }).title === 'string' &&
        typeof (item as { matchScore?: unknown }).matchScore === 'number'
    )
  );
}

@Injectable({ providedIn: 'root' })
export class SeriesMetadataLookupService {
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly i18n = inject(I18nService);
  private readonly metadataCache = inject(MetadataCacheService);

  async lookupSeries(
    seriesName: string,
    authorHint?: string,
    signal?: AbortSignal
  ): Promise<SagaMetadataLookupResult> {
    const trimmedName = seriesName.trim();
    if (!trimmedName) {
      return { status: 'empty', candidates: [] };
    }

    if (signal?.aborted) {
      return { status: 'empty', candidates: [] };
    }

    const preferredLang = this.i18n.locale() === 'en' ? 'en' : 'es';
    const normalizedAuthor = authorHint ? normalizeTextForComparison(authorHint) : '';
    const cacheKey = normalizedAuthor
      ? `${normalizeTextForComparison(trimmedName)}|a:${normalizedAuthor}`
      : normalizeTextForComparison(trimmedName);

    const cached = await this.metadataCache.get<SagaMetadataCandidate[]>(
      'saga',
      cacheKey,
      preferredLang,
      isSagaCandidateArray
    );
    if (cached && cached.length > 0) {
      return {
        status: 'success',
        candidates: cached.slice(0, MAX_SERIES_CANDIDATES),
      };
    }

    if (this.appPreferences.offlineMode()) {
      return {
        status: 'offline',
        candidates: [],
      };
    }

    if (signal?.aborted) {
      return { status: 'empty', candidates: [] };
    }

    const [wikidataResult, openLibraryResult] = await Promise.allSettled([
      fetchWikidataSeriesCandidates(trimmedName, authorHint, preferredLang, signal),
      fetchOpenLibrarySeriesCandidates(trimmedName, authorHint, signal),
    ]);

    if (signal?.aborted) {
      return { status: 'empty', candidates: [] };
    }

    const wikidataCandidates = wikidataResult.status === 'fulfilled' ? wikidataResult.value : [];
    const openLibraryCandidates =
      openLibraryResult.status === 'fulfilled' ? openLibraryResult.value : [];

    const bothRejected =
      wikidataResult.status === 'rejected' && openLibraryResult.status === 'rejected';

    if (bothRejected) {
      return {
        status: 'error',
        candidates: [],
        errorMessage: 'Series metadata lookup failed.',
      };
    }

    const merged = this.deduplicateAndRank([...wikidataCandidates, ...openLibraryCandidates]);
    if (merged.length === 0) {
      return { status: 'empty', candidates: [] };
    }

    const topCandidates = merged.slice(0, MAX_SERIES_CANDIDATES);
    void this.metadataCache.set('saga', cacheKey, topCandidates, preferredLang);
    return {
      status: 'success',
      candidates: topCandidates,
    };
  }

  private deduplicateAndRank(candidates: SagaMetadataCandidate[]): SagaMetadataCandidate[] {
    const seen = new Map<string, SagaMetadataCandidate>();

    for (const candidate of candidates) {
      const key = `${candidate.source}:${normalizeTextForComparison(candidate.title)}`;
      const existing = seen.get(key);
      if (!existing || candidate.matchScore > existing.matchScore) {
        seen.set(key, candidate);
      }
    }

    return Array.from(seen.values()).sort((a, b) => b.matchScore - a.matchScore);
  }
}
