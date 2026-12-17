import {
  BookMetadataCandidate,
  DuplicateLibraryMatch,
  MetadataProviderSource,
} from '../models/book-metadata.model';
import { Book } from '@domain/books/models/book.model';
import { areIsbnsEquivalent } from './isbn.utils';
import {
  CandidateRankingContext,
  isStrictAuthorMatch,
  isStrictTitleMatch,
  normalizeTextForComparison,
  scoreCandidateCompleteness,
  scoreCandidateRelevance,
} from './metadata-matching.utils';

export {
  computeAuthorSimilarityScore,
  computeTitleSimilarityScore,
  isStrictAuthorMatch,
  isStrictTitleMatch,
  normalizeTextForComparison,
  scoreCandidateCompleteness,
  scoreCandidateRelevance,
  stripEditionNoise,
} from './metadata-matching.utils';
export type { CandidateRankingContext } from './metadata-matching.utils';

export const MAX_SEARCH_RESULTS = 8;
export const PROVIDER_QUOTA_ORDER: readonly MetadataProviderSource[] = [
  'googlebooks',
  'openlibrary',
  'applebooks',
  'wikidata',
  'archive',
  'crossref',
];

export interface SearchQueryHints {
  title?: string;
  author?: string;
}

export interface ParsedSearchHint {
  query: string;
  title?: string;
  author?: string;
}

export function hasAllKeyFields(candidate: BookMetadataCandidate): boolean {
  return Boolean(
    candidate.totalPages && candidate.coverUrl && candidate.publisher && candidate.publicationYear
  );
}

export function parseStructuredSearchHint(
  rawQuery: string,
  explicit?: SearchQueryHints
): ParsedSearchHint {
  const query = rawQuery.trim().replace(/\s+/g, ' ');
  const explicitTitle = explicit?.title?.trim();
  const explicitAuthor = explicit?.author?.trim();

  if (explicitTitle || explicitAuthor) {
    return { query, title: explicitTitle || undefined, author: explicitAuthor || undefined };
  }

  const delimiterMatch = /^(.{2,}?)\s+(?:—|-|by|por)\s+(.{2,})$/i.exec(query);
  if (delimiterMatch) {
    return {
      query,
      title: delimiterMatch[1].trim(),
      author: delimiterMatch[2].trim(),
    };
  }

  return { query };
}

function collectCandidateSources(candidate: BookMetadataCandidate): MetadataProviderSource[] {
  if (candidate.sources && candidate.sources.length > 0) {
    return candidate.sources.filter((src) => src !== 'merged');
  }
  return candidate.source !== 'merged' ? [candidate.source] : [];
}

function selectRealisticPageCount(
  primaryPages?: number,
  secondaryPages?: number
): number | undefined {
  if (primaryPages && primaryPages > 1) return primaryPages;
  if (secondaryPages && secondaryPages > 1) return secondaryPages;
  return primaryPages ?? secondaryPages;
}

function selectBestSynopsis(
  primary: BookMetadataCandidate,
  secondary: BookMetadataCandidate,
  preferredLanguage?: string
): string | undefined {
  const pSyn = primary.synopsis?.trim();
  const sSyn = secondary.synopsis?.trim();
  if (!pSyn && !sSyn) return undefined;
  if (pSyn && !sSyn) return pSyn;
  if (!pSyn && sSyn) return sSyn;

  if (preferredLanguage) {
    const pref = preferredLanguage.toLowerCase();
    const pMatches = primary.language?.toLowerCase() === pref;
    const sMatches = secondary.language?.toLowerCase() === pref;
    if (pMatches && !sMatches) return pSyn;
    if (sMatches && !pMatches) return sSyn;
  }

  return (sSyn?.length ?? 0) > (pSyn?.length ?? 0) ? sSyn : pSyn;
}

function selectPreferredLanguage(
  primaryLang?: string,
  secondaryLang?: string,
  preferredLanguage?: string
): string | undefined {
  if (preferredLanguage) {
    const pref = preferredLanguage.toLowerCase();
    if (primaryLang?.toLowerCase() === pref) return primaryLang;
    if (secondaryLang?.toLowerCase() === pref) return secondaryLang;
  }
  return primaryLang || secondaryLang;
}

export function mergeCandidates(
  primary: BookMetadataCandidate,
  secondary: BookMetadataCandidate,
  preferredLanguage?: string
): BookMetadataCandidate {
  const uniqueSources = Array.from(
    new Set([...collectCandidateSources(primary), ...collectCandidateSources(secondary)])
  );
  const mergedGenres = Array.from(new Set([...(primary.genre ?? []), ...(secondary.genre ?? [])]));
  const synopsis = selectBestSynopsis(primary, secondary, preferredLanguage);
  const language = selectPreferredLanguage(primary.language, secondary.language, preferredLanguage);

  return {
    id: primary.id,
    title: primary.title || secondary.title,
    author: primary.author || secondary.author,
    isbn: primary.isbn || secondary.isbn,
    publisher: primary.publisher || secondary.publisher,
    publicationYear: primary.publicationYear ?? secondary.publicationYear,
    totalPages: selectRealisticPageCount(primary.totalPages, secondary.totalPages),
    coverUrl: primary.coverUrl || secondary.coverUrl,
    ...(primary.workKey || secondary.workKey
      ? { workKey: primary.workKey || secondary.workKey }
      : {}),
    ...(primary.seriesName || secondary.seriesName
      ? { seriesName: primary.seriesName || secondary.seriesName }
      : {}),
    ...(primary.seriesOrder !== undefined || secondary.seriesOrder !== undefined
      ? { seriesOrder: primary.seriesOrder ?? secondary.seriesOrder }
      : {}),
    ...(mergedGenres.length > 0 ? { genre: mergedGenres } : {}),
    ...(synopsis ? { synopsis } : {}),
    ...(language ? { language } : {}),
    source: uniqueSources.length >= 2 ? 'merged' : (uniqueSources[0] ?? primary.source),
    ...(uniqueSources.length > 0 ? { sources: uniqueSources } : {}),
  };
}

export function rankBalancedCandidates(
  candidates: readonly BookMetadataCandidate[],
  limit = MAX_SEARCH_RESULTS,
  providerOrder: readonly MetadataProviderSource[] = PROVIDER_QUOTA_ORDER,
  context?: CandidateRankingContext
): BookMetadataCandidate[] {
  const sorted = [...candidates].sort(
    (a, b) => scoreCandidateRelevance(b, context) - scoreCandidateRelevance(a, context)
  );
  const selected: BookMetadataCandidate[] = [];
  const selectedIds = new Set<string>();

  const bestMerged = sorted.find((candidate) => candidate.source === 'merged');
  if (bestMerged) {
    selected.push(bestMerged);
    selectedIds.add(bestMerged.id);
  }

  for (const provider of providerOrder) {
    if (selected.length >= limit) break;
    const topForProvider = sorted.find(
      (candidate) => candidate.source === provider && !selectedIds.has(candidate.id)
    );
    if (topForProvider) {
      selected.push(topForProvider);
      selectedIds.add(topForProvider.id);
    }
  }

  for (const candidate of sorted) {
    if (selected.length >= limit) break;
    if (!selectedIds.has(candidate.id)) {
      selected.push(candidate);
      selectedIds.add(candidate.id);
    }
  }

  return selected.sort(
    (a, b) => scoreCandidateRelevance(b, context) - scoreCandidateRelevance(a, context)
  );
}

export function areCandidatesSameEdition(
  a: BookMetadataCandidate,
  b: BookMetadataCandidate
): boolean {
  if (a.isbn && b.isbn && areIsbnsEquivalent(a.isbn, b.isbn)) return true;
  const titleA = normalizeTextForComparison(a.title);
  const titleB = normalizeTextForComparison(b.title);
  const authorA = normalizeTextForComparison(a.author);
  const authorB = normalizeTextForComparison(b.author);
  return Boolean(titleA && authorA && titleA === titleB && authorA === authorB);
}

export function fuseEquivalentCandidates(
  candidates: readonly BookMetadataCandidate[],
  preferredLanguage?: string
): BookMetadataCandidate[] {
  const deduplicated: BookMetadataCandidate[] = [];
  for (const incoming of candidates) {
    const existingIndex = deduplicated.findIndex((existing) =>
      areCandidatesSameEdition(existing, incoming)
    );
    if (existingIndex === -1) {
      deduplicated.push(incoming);
    } else {
      deduplicated[existingIndex] = mergeCandidates(
        deduplicated[existingIndex],
        incoming,
        preferredLanguage
      );
    }
  }

  const groups: BookMetadataCandidate[][] = [];
  for (const candidate of deduplicated) {
    const group = groups.find((existingGroup) =>
      existingGroup.some(
        (member) =>
          isStrictTitleMatch(member.title, candidate.title) &&
          isStrictAuthorMatch(member.author, candidate.author)
      )
    );
    if (group) group.push(candidate);
    else groups.push([candidate]);
  }

  const result: BookMetadataCandidate[] = [...deduplicated];
  const groupContext: CandidateRankingContext | undefined = preferredLanguage
    ? { preferredLanguage }
    : undefined;
  for (const group of groups) {
    if (group.length < 2) continue;

    const sortedGroup = [...group].sort(
      (a, b) => scoreCandidateRelevance(b, groupContext) - scoreCandidateRelevance(a, groupContext)
    );
    let fused = sortedGroup[0];
    for (let i = 1; i < sortedGroup.length; i++) {
      fused = mergeCandidates(fused, sortedGroup[i], preferredLanguage);
    }

    const synthesized: BookMetadataCandidate = {
      ...fused,
      id: fused.id.startsWith('merged:') ? fused.id : `merged:${fused.id}`,
      source: 'merged',
    };

    const alreadyHasEquivalentMerged = result.some(
      (item) => item.source === 'merged' && item.id === synthesized.id
    );
    if (!alreadyHasEquivalentMerged) result.push(synthesized);
  }

  return result;
}

export function verifyStrictTitleAuthorCandidate(
  book: { title: string; author: string; publisher?: string; publicationYear?: number },
  candidates: readonly BookMetadataCandidate[]
): BookMetadataCandidate | null {
  const normalizedBookPublisher = normalizeTextForComparison(book.publisher);
  let bestCandidate: BookMetadataCandidate | null = null;
  let bestScore = -1;

  for (const candidate of candidates) {
    if (!candidate.coverUrl?.trim()) continue;
    if (
      !isStrictTitleMatch(book.title, candidate.title) ||
      !isStrictAuthorMatch(book.author, candidate.author)
    ) {
      continue;
    }

    let score = scoreCandidateCompleteness(candidate);
    if (book.publicationYear && candidate.publicationYear === book.publicationYear) score += 4;
    if (normalizedBookPublisher && candidate.publisher) {
      const normalizedCandPublisher = normalizeTextForComparison(candidate.publisher);
      if (
        normalizedCandPublisher &&
        (normalizedCandPublisher.includes(normalizedBookPublisher) ||
          normalizedBookPublisher.includes(normalizedCandPublisher))
      ) {
        score += 3;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestCandidate = candidate;
    }
  }

  if (bestCandidate) return bestCandidate;

  const candidatesWithCover = candidates.filter((candidate) => Boolean(candidate.coverUrl?.trim()));
  return candidatesWithCover.length === 1 ? candidatesWithCover[0] : null;
}

export function findDuplicateBookInLibrary(
  library: readonly Book[],
  input: { isbn?: string | null; title?: string | null; author?: string | null },
  excludeBookId?: string
): DuplicateLibraryMatch | null {
  if (input.isbn?.trim()) {
    const isbnMatch = library.find(
      (book) => book.id !== excludeBookId && areIsbnsEquivalent(book.isbn, input.isbn)
    );
    if (isbnMatch) {
      return {
        bookId: isbnMatch.id,
        title: isbnMatch.title,
        author: isbnMatch.author,
        isbn: isbnMatch.isbn,
        status: isbnMatch.status,
        discardReason: isbnMatch.discardReason,
        matchReason: 'isbn',
      };
    }
  }

  const normalizedTitle = normalizeTextForComparison(input.title);
  const normalizedAuthor = normalizeTextForComparison(input.author);
  if (!normalizedTitle || !normalizedAuthor) return null;

  const titleAuthorMatch = library.find(
    (book) =>
      book.id !== excludeBookId &&
      normalizeTextForComparison(book.title) === normalizedTitle &&
      normalizeTextForComparison(book.author) === normalizedAuthor
  );

  if (!titleAuthorMatch) return null;

  return {
    bookId: titleAuthorMatch.id,
    title: titleAuthorMatch.title,
    author: titleAuthorMatch.author,
    isbn: titleAuthorMatch.isbn,
    status: titleAuthorMatch.status,
    discardReason: titleAuthorMatch.discardReason,
    matchReason: 'title-author',
  };
}
