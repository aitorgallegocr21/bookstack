import { getLocaleCollator } from '@core/utils/date-formatter';
import { Book } from '@domain/books/models/book.model';
import { matchesBookFormats } from '@domain/books/utils/book-format.utils';
import { normalizeSearchText } from '@domain/books/utils/text-normalization.utils';
import { normalizeGenreKey } from '@domain/books/utils/tag-normalization.utils';
import {
  extractYearFromIsoPrefix,
  isValidReadingActivityYear,
} from '@core/utils/temporal-bounds.utils';
import {
  SagaAggregation,
  SagaBentoScale,
  SagaCoverFilter,
  SagaFilterState,
  SagaFilterStatus,
  SagaPublicationStatusFilter,
  SagaRatingFilter,
  SagaSortOption,
  SagaVolumeRangeFilter,
  SagaVolumeSlot,
} from '@domain/series/models/series.model';

/**
 * Normalizes a series name into a canonical lookup key by removing diacritics,
 * trimming edges, collapsing repeated whitespace, and lowercasing.
 */
export function normalizeSeriesKey(name: string | null | undefined): string {
  if (!name) {
    return '';
  }
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Computes sorted missing positive integer volume numbers in `1..maxVolume`,
 * where `maxVolume = Math.max(highestOwned, expectedVolumes ?? 0)`.
 */
export function computeMissingVolumes(
  ownedVolumes: readonly number[],
  expectedVolumes?: number
): number[] {
  const validOwned = ownedVolumes.filter((v) => Number.isInteger(v) && v > 0);
  const highestOwned = validOwned.length > 0 ? Math.max(...validOwned) : 0;
  const normalizedExpected =
    typeof expectedVolumes === 'number' && Number.isInteger(expectedVolumes) && expectedVolumes > 0
      ? expectedVolumes
      : 0;
  const maxVolume = Math.max(highestOwned, normalizedExpected);

  if (maxVolume <= 0) {
    return [];
  }

  const ownedSet = new Set(validOwned);
  const missing: number[] = [];
  for (let volume = 1; volume <= maxVolume; volume++) {
    if (!ownedSet.has(volume)) {
      missing.push(volume);
    }
  }
  return missing;
}

/**
 * Maps total target volumes to the Bento Grid visual card scale.
 */
export function resolveSagaBentoScale(totalTargetVolumes: number): SagaBentoScale {
  if (totalTargetVolumes <= 2) {
    return 'compact';
  }
  if (totalTargetVolumes <= 5) {
    return 'medium';
  }
  return 'showcase';
}

/**
 * Sorts books belonging to a saga chronologically by volume number ascending,
 * breaking ties by publicationYear ascending, createdAt ascending, and title.
 */
export function sortSagaBooksChronologically(books: readonly Book[]): Book[] {
  return [...books].sort((a, b) => {
    const volA = a.series?.volumeNumber ?? Number.MAX_SAFE_INTEGER;
    const volB = b.series?.volumeNumber ?? Number.MAX_SAFE_INTEGER;
    if (volA !== volB) {
      return volA - volB;
    }

    const pubA = a.publicationYear ?? Number.MAX_SAFE_INTEGER;
    const pubB = b.publicationYear ?? Number.MAX_SAFE_INTEGER;
    if (pubA !== pubB) {
      return pubA - pubB;
    }

    const createdA = new Date(a.createdAt || 0).getTime();
    const createdB = new Date(b.createdAt || 0).getTime();
    if (createdA !== createdB) {
      return createdA - createdB;
    }

    const collator = getLocaleCollator('es-ES');
    return collator.compare(a.title, b.title);
  });
}

/**
 * Interleaves owned numbered books and missing volume slots in ascending volume order,
 * preserving unnumbered owned books cleanly at the end.
 */
export function buildTimelineSlots(
  sortedBooks: readonly Book[],
  missingVolumes: readonly number[]
): SagaVolumeSlot[] {
  const numberedBooks: Book[] = [];
  const unnumberedBooks: Book[] = [];

  for (const book of sortedBooks) {
    const vol = book.series?.volumeNumber;
    if (typeof vol === 'number' && Number.isFinite(vol) && vol > 0) {
      numberedBooks.push(book);
    } else {
      unnumberedBooks.push(book);
    }
  }

  const sortedMissing = missingVolumes;

  const slots: SagaVolumeSlot[] = [];
  let bookIdx = 0;
  let missingIdx = 0;

  while (bookIdx < numberedBooks.length && missingIdx < sortedMissing.length) {
    const book = numberedBooks[bookIdx];
    const bookVol = book.series?.volumeNumber ?? Number.MAX_SAFE_INTEGER;
    const missingVol = sortedMissing[missingIdx];

    if (bookVol <= missingVol) {
      slots.push({ volumeNumber: bookVol, kind: 'owned', book });
      bookIdx++;
    } else {
      slots.push({ volumeNumber: missingVol, kind: 'missing' });
      missingIdx++;
    }
  }

  while (bookIdx < numberedBooks.length) {
    const book = numberedBooks[bookIdx];
    slots.push({ volumeNumber: book.series?.volumeNumber ?? null, kind: 'owned', book });
    bookIdx++;
  }

  while (missingIdx < sortedMissing.length) {
    slots.push({ volumeNumber: sortedMissing[missingIdx], kind: 'missing' });
    missingIdx++;
  }

  for (const book of unnumberedBooks) {
    slots.push({ volumeNumber: null, kind: 'owned', book });
  }

  return slots;
}

/**
 * Checks whether a saga matches the search query across saga name, authors, book titles, or notes.
 */
/**
 * Checks whether a saga matches an already-normalized search query.
 */
export function matchesNormalizedSagaSearch(
  saga: SagaAggregation,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) {
    return true;
  }

  if (normalizeSeriesKey(saga.name).includes(normalizedQuery)) {
    return true;
  }

  if (saga.authors.some((author) => normalizeSeriesKey(author).includes(normalizedQuery))) {
    return true;
  }

  if (saga.books.some((book) => normalizeSeriesKey(book.title).includes(normalizedQuery))) {
    return true;
  }

  if (saga.metadata?.notes && normalizeSeriesKey(saga.metadata.notes).includes(normalizedQuery)) {
    return true;
  }

  return false;
}

export function matchesSagaSearch(saga: SagaAggregation, query: string): boolean {
  return matchesNormalizedSagaSearch(saga, normalizeSeriesKey(query));
}

/**
 * Checks whether a saga matches the selected status filter chip.
 */
export function matchesSagaStatusFilter(saga: SagaAggregation, status: SagaFilterStatus): boolean {
  switch (status) {
    case 'all':
      return true;
    case 'reading':
      return saga.statusCategory === 'reading';
    case 'completed':
      return saga.statusCategory === 'completed';
    case 'pending':
      return saga.statusCategory === 'pending';
    case 'has-gaps':
      return !saga.isDropped && saga.missingVolumes.length > 0;
    case 'dropped':
      return saga.isDropped || saga.statusCategory === 'dropped';
  }
}

/**
 * Deterministically sorts saga aggregations by the requested sort option.
 */
export function sortSagas(
  sagas: readonly SagaAggregation[],
  sortOption: SagaSortOption
): SagaAggregation[] {
  const baseCollator = getLocaleCollator('es-ES', { sensitivity: 'base' });
  return [...sagas].sort((a, b) => {
    switch (sortOption) {
      case 'recent': {
        const timeA = new Date(a.lastActivityAt || 0).getTime();
        const timeB = new Date(b.lastActivityAt || 0).getTime();
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'completed-first': {
        const compA = a.statusCategory === 'completed' ? 1 : 0;
        const compB = b.statusCategory === 'completed' ? 1 : 0;
        if (compB !== compA) {
          return compB - compA;
        }
        if (b.progressPercent !== a.progressPercent) {
          return b.progressPercent - a.progressPercent;
        }
        const timeA = new Date(a.lastActivityAt || 0).getTime();
        const timeB = new Date(b.lastActivityAt || 0).getTime();
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'progress-desc': {
        if (b.progressPercent !== a.progressPercent) {
          return b.progressPercent - a.progressPercent;
        }
        if (b.completedCount !== a.completedCount) {
          return b.completedCount - a.completedCount;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'volumes-desc': {
        if (b.totalTargetVolumes !== a.totalTargetVolumes) {
          return b.totalTargetVolumes - a.totalTargetVolumes;
        }
        if (b.ownedCount !== a.ownedCount) {
          return b.ownedCount - a.ownedCount;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'volumes-asc': {
        if (a.totalTargetVolumes !== b.totalTargetVolumes) {
          return a.totalTargetVolumes - b.totalTargetVolumes;
        }
        if (a.ownedCount !== b.ownedCount) {
          return a.ownedCount - b.ownedCount;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'missing-desc': {
        if (b.missingVolumes.length !== a.missingVolumes.length) {
          return b.missingVolumes.length - a.missingVolumes.length;
        }
        if (b.totalTargetVolumes !== a.totalTargetVolumes) {
          return b.totalTargetVolumes - a.totalTargetVolumes;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'pages-desc': {
        if (b.totalPages !== a.totalPages) {
          return b.totalPages - a.totalPages;
        }
        if (b.ownedCount !== a.ownedCount) {
          return b.ownedCount - a.ownedCount;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'rating-desc': {
        const ratingA = a.averageRating ?? -1;
        const ratingB = b.averageRating ?? -1;
        if (ratingB !== ratingA) {
          return ratingB - ratingA;
        }
        if (b.progressPercent !== a.progressPercent) {
          return b.progressPercent - a.progressPercent;
        }
        return baseCollator.compare(a.name, b.name);
      }
      case 'title-asc':
        return baseCollator.compare(a.name, b.name);
      case 'title-desc':
        return baseCollator.compare(b.name, a.name);
    }
  });
}

/**
 * Checks whether a saga matches the selected publication status filter.
 */
export function matchesSagaPublicationStatus(
  saga: SagaAggregation,
  publicationStatus: SagaPublicationStatusFilter
): boolean {
  if (publicationStatus === 'all') {
    return true;
  }
  const current = saga.metadata?.publicationStatus;
  if (publicationStatus === 'unset') {
    return current === undefined;
  }
  return current === publicationStatus;
}

/**
 * Checks whether a saga's total target volume count matches the selected tier.
 */
export function matchesSagaVolumeRange(
  saga: SagaAggregation,
  volumeRange: SagaVolumeRangeFilter
): boolean {
  switch (volumeRange) {
    case 'all':
      return true;
    case 'short':
      return saga.totalTargetVolumes <= 3;
    case 'medium':
      return saga.totalTargetVolumes >= 4 && saga.totalTargetVolumes <= 6;
    case 'epic':
      return saga.totalTargetVolumes >= 7;
  }
}

/**
 * Checks whether a saga's average rating matches the selected rating filter.
 */
export function matchesSagaRating(saga: SagaAggregation, ratingFilter: SagaRatingFilter): boolean {
  const avg = saga.averageRating;
  switch (ratingFilter) {
    case 'all':
      return true;
    case 'unrated':
      return avg === undefined;
    case '3':
      return avg !== undefined && avg >= 6;
    case '4':
      return avg !== undefined && avg >= 8;
    case '4.5':
      return avg !== undefined && avg >= 9;
  }
}

/**
 * Checks whether at least one book in the saga matches the selected format.
 */
export function matchesSagaFormat(saga: SagaAggregation, format: string): boolean {
  if (!format || format === 'all') {
    return true;
  }
  return saga.books.some((book) => matchesBookFormats(book, format));
}

/**
 * Checks whether at least one book in the saga matches any of the selected genres (OR semantics).
 */
export function matchesSagaGenres(saga: SagaAggregation, genres: readonly string[]): boolean {
  if (!genres || genres.length === 0) {
    return true;
  }
  const normalizedTargets = new Set(genres.map((g) => normalizeGenreKey(g)).filter(Boolean));
  if (normalizedTargets.size === 0) {
    return true;
  }
  return saga.books.some((book) =>
    (book.genre ?? []).some((tag) => {
      const genreKey = normalizeGenreKey(tag);
      return Boolean(genreKey && normalizedTargets.has(genreKey));
    })
  );
}

/**
 * Checks whether a saga's authors include the selected author (case- and diacritic-insensitive).
 */
export function matchesSagaAuthor(saga: SagaAggregation, author?: string): boolean {
  const target = normalizeSearchText(author);
  if (!target) {
    return true;
  }
  return saga.authors.some((item) => normalizeSearchText(item) === target);
}

/**
 * Checks whether a saga has at least one book started, finished, or logged in `readingYear`.
 */
export function matchesSagaReadingYear(
  saga: SagaAggregation,
  readingYear?: number,
  readingYearsByBook?: ReadonlyMap<string, ReadonlySet<number>>
): boolean {
  if (readingYear === undefined) {
    return true;
  }
  return saga.books.some((book) => {
    if (readingYearsByBook?.get(book.id)?.has(readingYear)) {
      return true;
    }
    const startYear = extractYearFromIsoPrefix(book.startDate);
    const endYear = extractYearFromIsoPrefix(book.endDate);
    return (
      (startYear === readingYear && isValidReadingActivityYear(startYear)) ||
      (endYear === readingYear && isValidReadingActivityYear(endYear))
    );
  });
}

/**
 * Checks whether a saga matches the selected cover completeness filter.
 */
export function matchesSagaCoverFilter(
  saga: SagaAggregation,
  coverFilter: SagaCoverFilter
): boolean {
  switch (coverFilter) {
    case 'all':
      return true;
    case 'missing-covers':
      return saga.books.some((book) => !book.coverUrl?.trim());
    case 'complete-covers':
      return saga.books.length > 0 && saga.books.every((book) => Boolean(book.coverUrl?.trim()));
  }
}

/**
 * Checks whether a saga matches all advanced secondary filter criteria.
 */
export function matchesSagaAdvancedFilters(
  saga: SagaAggregation,
  state: Pick<
    SagaFilterState,
    | 'publicationStatus'
    | 'volumeRange'
    | 'ratingFilter'
    | 'format'
    | 'genres'
    | 'author'
    | 'readingYear'
    | 'coverFilter'
  >,
  readingYearsByBook?: ReadonlyMap<string, ReadonlySet<number>>
): boolean {
  return (
    matchesSagaPublicationStatus(saga, state.publicationStatus) &&
    matchesSagaVolumeRange(saga, state.volumeRange) &&
    matchesSagaRating(saga, state.ratingFilter) &&
    matchesSagaFormat(saga, state.format) &&
    matchesSagaGenres(saga, state.genres) &&
    matchesSagaAuthor(saga, state.author) &&
    matchesSagaReadingYear(saga, state.readingYear, readingYearsByBook) &&
    matchesSagaCoverFilter(saga, state.coverFilter)
  );
}

/**
 * Counts how many advanced (secondary) saga filters are currently active.
 */
export function countActiveSagaAdvancedFilters(
  state: Pick<
    SagaFilterState,
    | 'publicationStatus'
    | 'volumeRange'
    | 'ratingFilter'
    | 'format'
    | 'genres'
    | 'author'
    | 'readingYear'
    | 'coverFilter'
  >
): number {
  let count = 0;
  if (state.publicationStatus !== 'all') {
    count++;
  }
  if (state.volumeRange !== 'all') {
    count++;
  }
  if (state.ratingFilter !== 'all') {
    count++;
  }
  if (state.format && state.format !== 'all') {
    count++;
  }
  if (state.genres.length > 0) {
    count++;
  }
  if (state.author?.trim()) {
    count++;
  }
  if (state.readingYear !== undefined) {
    count++;
  }
  if (state.coverFilter !== 'all') {
    count++;
  }
  return count;
}
