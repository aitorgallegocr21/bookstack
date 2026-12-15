import { Injectable, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { AppPreferencesService } from '@core/services/app-preferences.service';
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

@Injectable({ providedIn: 'root' })
export class SeriesMetadataLookupService {
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly i18n = inject(I18nService);

  async lookupSeries(
    seriesName: string,
    authorHint?: string,
    signal?: AbortSignal
  ): Promise<SagaMetadataLookupResult> {
    const trimmedName = seriesName.trim();
    if (!trimmedName) {
      return { status: 'empty', candidates: [] };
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

    const preferredLang = this.i18n.locale() === 'en' ? 'en' : 'es';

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

    return {
      status: 'success',
      candidates: merged.slice(0, MAX_SERIES_CANDIDATES),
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
