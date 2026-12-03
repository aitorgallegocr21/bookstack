import { computed, inject, Injectable, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { StorageAdapterService } from '../../../core/services/storage-adapter.service';
import { getLocaleCollator } from '../../../core/utils/date-formatter';
import { Book, BookFormat, BookStatus } from '../models/book.model';
import {
  CatalogCoverFilter,
  CatalogFilterCriteria,
  CatalogMetadataFilter,
  CatalogSagaScope,
  CatalogSortOption,
  CatalogViewMode,
  DEFAULT_CATALOG_FILTER_CRITERIA,
} from '../models/catalog-filter.model';
import { BooksService } from './books.service';
import { ReadingLogService } from './reading-log.service';
import { normalizeBookFormat } from '../utils/book-form.utils';
import { isValidIsbn } from '../utils/isbn.utils';
import { normalizeGenreKey, normalizeGenreTag } from '../utils/tag-normalization.utils';
import {
  extractYearFromIsoPrefix,
  isValidReadingActivityYear,
} from '../utils/temporal-bounds.utils';

/**
 * Normalizes text for search by trimming, folding diacritics/accents, and converting to lowercase.
 */
export function normalizeSearchText(text: string | null | undefined): string {
  if (!text) {
    return '';
  }
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const FORMAT_ALIASES: Readonly<Record<'physical' | 'ebook' | 'audiobook', readonly string[]>> = {
  physical: ['fisico', 'físico', 'physical', 'hardcover', 'paperback', 'tapa blanda', 'tapa dura'],
  ebook: ['ebook', 'e-book', 'digital'],
  audiobook: ['audiolibro', 'audiobook', 'audio'],
};

/**
 * Checks whether a book matches an already-normalized search query across title, author, and series.
 */
export function matchesNormalizedSearch(book: Book, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }

  const title = normalizeSearchText(book.title);
  if (title.includes(normalizedQuery)) {
    return true;
  }

  const author = normalizeSearchText(book.author);
  if (author.includes(normalizedQuery)) {
    return true;
  }

  const seriesName = normalizeSearchText(book.series?.name ?? book.seriesInfo?.seriesName);
  return seriesName.includes(normalizedQuery);
}

/**
 * Checks whether a book matches the search query across title, author, and series.
 */
export function matchesSearch(book: Book, query: string): boolean {
  return matchesNormalizedSearch(book, normalizeSearchText(query));
}

/**
 * Checks whether a book's format matches the selected format filter.
 */
export function matchesFormat(
  bookFormat: BookFormat | string | null | undefined,
  filterFormat: string
): boolean {
  if (!filterFormat || filterFormat === 'all') {
    return true;
  }

  const normalized = normalizeBookFormat(bookFormat).toLowerCase();
  const target = filterFormat.trim().toLowerCase();

  if (normalized === target) {
    return true;
  }

  for (const group of Object.values(FORMAT_ALIASES)) {
    if (group.includes(target) && group.includes(normalized)) {
      return true;
    }
  }

  return false;
}

/**
 * Checks whether a book's rating satisfies the minimum rating requirement.
 * If minRating <= 0, all books match (including unrated).
 * If minRating > 0:
 *   - minRating between 1 and 5 represents minimum stars (1★+ = >=2/10, ..., 5★ = >=10/10).
 *   - minRating > 5 represents a direct 0-10 score threshold.
 *   - Books without a positive numeric rating do NOT match.
 */
export function matchesRating(rating: number | undefined | null, minRating: number): boolean {
  if (minRating <= 0) {
    return true;
  }
  if (rating === undefined || rating === null || Number.isNaN(rating) || rating <= 0) {
    return false;
  }
  const threshold = minRating <= 5 ? minRating * 2 : minRating;
  return rating >= threshold;
}

/**
 * Checks whether a book belongs to a specified series ID or series name.
 */
export function matchesSeries(book: Book, seriesId?: string): boolean {
  if (!seriesId || !seriesId.trim()) {
    return true;
  }
  const target = seriesId.trim().toLowerCase();
  const bookSeriesId = book.series?.id?.toLowerCase();
  const bookSeriesName = (book.series?.name ?? book.seriesInfo?.seriesName)?.toLowerCase();

  return bookSeriesId === target || bookSeriesName === target;
}

/**
 * Checks whether a book includes at least one of the specified genre tags (OR semantics, case-/diacritic-insensitive).
 */
export function matchesGenres(book: Book, genres: readonly string[] = []): boolean {
  const targetKeys = new Set<string>();
  for (const rawGenre of genres) {
    const key = normalizeGenreKey(rawGenre);
    if (key) {
      targetKeys.add(key);
    }
  }
  if (targetKeys.size === 0) {
    return true;
  }
  if (!book.genre || book.genre.length === 0) {
    return false;
  }
  return book.genre.some((tag) => targetKeys.has(normalizeGenreKey(tag)));
}

/**
 * Checks whether a book includes a specified genre tag (case- and diacritic-insensitive).
 */
export function matchesGenre(book: Book, genre?: string): boolean {
  return genre ? matchesGenres(book, [genre]) : true;
}

/**
 * Checks whether a book's publisher matches the selected publisher (exact case- and diacritic-insensitive match).
 */
export function matchesPublisher(book: Book, publisher?: string): boolean {
  const target = normalizeSearchText(publisher);
  if (!target) {
    return true;
  }
  return normalizeSearchText(book.publisher) === target;
}

/**
 * Checks whether a book's publication year falls within the inclusive `[minYear, maxYear]` bounds.
 * Books without a valid `publicationYear` do not match when either bound is set.
 */
export function matchesPublicationYearRange(
  book: Book,
  minYear?: number,
  maxYear?: number
): boolean {
  const hasMin = minYear !== undefined && Number.isFinite(minYear);
  const hasMax = maxYear !== undefined && Number.isFinite(maxYear);
  if (!hasMin && !hasMax) {
    return true;
  }
  if (
    book.publicationYear === undefined ||
    book.publicationYear === null ||
    !Number.isFinite(book.publicationYear)
  ) {
    return false;
  }
  if (hasMin && book.publicationYear < (minYear as number)) {
    return false;
  }
  if (hasMax && book.publicationYear > (maxYear as number)) {
    return false;
  }
  return true;
}

/**
 * Checks whether a book has reading activity in `readingYear` via `startDate`/`endDate` or precomputed `ReadingLog` years.
 */
export function matchesReadingYear(
  book: Book,
  readingYear?: number,
  bookReadingYears?: ReadonlySet<number>
): boolean {
  if (readingYear === undefined || !Number.isFinite(readingYear)) {
    return true;
  }
  if (bookReadingYears?.has(readingYear)) {
    return true;
  }
  return (
    extractYearFromIsoPrefix(book.startDate) === readingYear ||
    extractYearFromIsoPrefix(book.endDate) === readingYear
  );
}

/**
 * Checks whether a book's `totalPages` falls within the inclusive `[minPages, maxPages]` bounds.
 */
export function matchesPageRange(book: Book, minPages?: number, maxPages?: number): boolean {
  const hasMin = minPages !== undefined && Number.isFinite(minPages);
  const hasMax = maxPages !== undefined && Number.isFinite(maxPages);
  if (!hasMin && !hasMax) {
    return true;
  }
  if (!Number.isFinite(book.totalPages)) {
    return false;
  }
  if (hasMin && book.totalPages < (minPages as number)) {
    return false;
  }
  if (hasMax && book.totalPages > (maxPages as number)) {
    return false;
  }
  return true;
}

/**
 * Checks whether a book matches the selected saga scope (`all`, `in-saga`, `standalone`) and optional `seriesId`.
 */
export function matchesSagaScope(
  book: Book,
  sagaScope: CatalogSagaScope = 'all',
  seriesId?: string
): boolean {
  if (seriesId && seriesId.trim()) {
    return matchesSeries(book, seriesId);
  }
  if (sagaScope === 'all') {
    return true;
  }
  const hasSaga = Boolean(
    book.series?.id?.trim() || book.series?.name?.trim() || book.seriesInfo?.seriesName?.trim()
  );
  return sagaScope === 'in-saga' ? hasSaga : !hasSaga;
}

/**
 * Checks whether a book matches the cover presence filter.
 */
export function matchesCoverFilter(book: Book, coverFilter: CatalogCoverFilter = 'all'): boolean {
  if (coverFilter === 'all') {
    return true;
  }
  const hasCover = Boolean(book.coverUrl?.trim());
  return coverFilter === 'has-cover' ? hasCover : !hasCover;
}

/**
 * Checks whether a book matches the metadata completeness filter.
 */
export function matchesMetadataFilter(
  book: Book,
  metadataFilter: CatalogMetadataFilter = 'all'
): boolean {
  switch (metadataFilter) {
    case 'missing-isbn':
      return !book.isbn?.trim() || !isValidIsbn(book.isbn);
    case 'missing-publisher':
      return !book.publisher?.trim();
    case 'missing-year':
      return !book.publicationYear;
    case 'missing-pages':
      return book.totalPages <= 1;
    case 'unrated':
      return (
        book.rating === undefined ||
        book.rating === null ||
        Number.isNaN(book.rating) ||
        book.rating <= 0
      );
    case 'has-notes':
      return Boolean(book.notes?.trim());
    case 'all':
    default:
      return true;
  }
}

function matchesSecondaryCriteria(
  book: Book,
  criteria: Omit<CatalogFilterCriteria, 'status'>,
  normalizedQuery: string,
  readingYearsByBook?: ReadonlyMap<string, ReadonlySet<number>>
): boolean {
  return (
    matchesNormalizedSearch(book, normalizedQuery) &&
    matchesFormat(book.format, criteria.format) &&
    matchesRating(book.rating, criteria.minRating) &&
    matchesSagaScope(book, criteria.sagaScope, criteria.seriesId) &&
    matchesGenres(book, criteria.genres) &&
    matchesPublisher(book, criteria.publisher) &&
    matchesPublicationYearRange(book, criteria.publicationYearMin, criteria.publicationYearMax) &&
    matchesReadingYear(book, criteria.readingYear, readingYearsByBook?.get(book.id)) &&
    matchesPageRange(book, criteria.pagesMin, criteria.pagesMax) &&
    matchesCoverFilter(book, criteria.coverFilter) &&
    matchesMetadataFilter(book, criteria.metadataFilter)
  );
}

/**
 * Filters a list of books by all catalog filter criteria.
 */
export function filterBooks(
  books: readonly Book[],
  criteria: CatalogFilterCriteria,
  readingYearsByBook?: ReadonlyMap<string, ReadonlySet<number>>
): Book[] {
  const normalizedQuery = normalizeSearchText(criteria.searchQuery);

  return books.filter((book) => {
    if (criteria.status !== 'all' && book.status !== criteria.status) {
      return false;
    }
    return matchesSecondaryCriteria(book, criteria, normalizedQuery, readingYearsByBook);
  });
}

/**
 * Deterministically sorts a collection of books based on the given sort option.
 */
export function sortBooks(
  books: readonly Book[],
  sortOption: CatalogSortOption,
  locale = 'es-ES'
): Book[] {
  const result = [...books];
  const collator = getLocaleCollator(locale);
  const baseCollator = getLocaleCollator(locale, { sensitivity: 'base' });

  let timestampByBook: Map<Book, number> | null = null;
  if (sortOption === 'recent') {
    timestampByBook = new Map<Book, number>();
    for (const book of result) {
      const rawDate = book.updatedAt || book.createdAt;
      const parsed = rawDate ? Date.parse(rawDate) : 0;
      timestampByBook.set(book, Number.isNaN(parsed) ? 0 : parsed);
    }
  }

  return result.sort((a, b) => {
    switch (sortOption) {
      case 'recent': {
        const timeA = timestampByBook?.get(a) ?? 0;
        const timeB = timestampByBook?.get(b) ?? 0;
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        return collator.compare(a.title, b.title) || collator.compare(a.id, b.id);
      }
      case 'title-asc':
        return baseCollator.compare(a.title, b.title) || collator.compare(a.id, b.id);
      case 'title-desc':
        return baseCollator.compare(b.title, a.title) || collator.compare(b.id, a.id);
      case 'author-asc':
        return (
          baseCollator.compare(a.author, b.author) ||
          baseCollator.compare(a.title, b.title) ||
          collator.compare(a.id, b.id)
        );
      case 'rating-desc': {
        const hasRatingA =
          a.rating !== undefined && a.rating !== null && !Number.isNaN(a.rating) && a.rating > 0;
        const hasRatingB =
          b.rating !== undefined && b.rating !== null && !Number.isNaN(b.rating) && b.rating > 0;

        if (hasRatingA && !hasRatingB) {
          return -1;
        }
        if (!hasRatingA && hasRatingB) {
          return 1;
        }
        if (hasRatingA && hasRatingB) {
          const diff = (b.rating as number) - (a.rating as number);
          if (diff !== 0) {
            return diff;
          }
        }
        return collator.compare(a.title, b.title) || collator.compare(a.id, b.id);
      }
      case 'progress-desc': {
        const progressA = a.totalPages > 0 ? a.currentPage / a.totalPages : 0;
        const progressB = b.totalPages > 0 ? b.currentPage / b.totalPages : 0;
        if (progressB !== progressA) {
          return progressB - progressA;
        }
        return collator.compare(a.title, b.title) || collator.compare(a.id, b.id);
      }
      case 'pages-desc': {
        if (b.totalPages !== a.totalPages) {
          return b.totalPages - a.totalPages;
        }
        return collator.compare(a.title, b.title) || collator.compare(a.id, b.id);
      }
      default:
        return 0;
    }
  });
}

/**
 * Calculates dynamic counts per book status.
 * Reflects current secondary filters so status counts remain context-aware.
 */
export function computeStatusCounts(
  books: readonly Book[],
  criteria?: Omit<CatalogFilterCriteria, 'status'>,
  readingYearsByBook?: ReadonlyMap<string, ReadonlySet<number>>
): Record<BookStatus | 'all', number> {
  const counts: Record<BookStatus | 'all', number> = {
    all: 0,
    pending: 0,
    reading: 0,
    completed: 0,
    abandoned: 0,
  };

  const normalizedQuery = criteria ? normalizeSearchText(criteria.searchQuery) : '';

  for (const book of books) {
    if (
      criteria &&
      !matchesSecondaryCriteria(book, criteria, normalizedQuery, readingYearsByBook)
    ) {
      continue;
    }

    counts.all++;
    if (book.status in counts) {
      counts[book.status]++;
    }
  }

  return counts;
}

/**
 * Counts secondary filters that are active (non-default).
 */
export function countActiveSecondaryFilters(criteria: CatalogFilterCriteria): number {
  let count = 0;
  if (criteria.format && criteria.format !== 'all') {
    count++;
  }
  if (criteria.minRating > 0) {
    count++;
  }
  if (criteria.seriesId && criteria.seriesId.trim().length > 0) {
    count++;
  } else if (criteria.sagaScope && criteria.sagaScope !== 'all') {
    count++;
  }

  if (criteria.genres.length > 0) {
    const uniqueGenreKeys = new Set<string>();
    for (const rawGenre of criteria.genres) {
      const key = normalizeGenreKey(rawGenre);
      if (key) {
        uniqueGenreKeys.add(key);
      }
    }
    count += uniqueGenreKeys.size;
  }

  if (criteria.publisher && criteria.publisher.trim().length > 0) {
    count++;
  }
  if (
    (criteria.publicationYearMin !== undefined && Number.isFinite(criteria.publicationYearMin)) ||
    (criteria.publicationYearMax !== undefined && Number.isFinite(criteria.publicationYearMax))
  ) {
    count++;
  }
  if (criteria.readingYear !== undefined && Number.isFinite(criteria.readingYear)) {
    count++;
  }
  if (
    (criteria.pagesMin !== undefined && Number.isFinite(criteria.pagesMin)) ||
    (criteria.pagesMax !== undefined && Number.isFinite(criteria.pagesMax))
  ) {
    count++;
  }
  if (criteria.coverFilter && criteria.coverFilter !== 'all') {
    count++;
  }
  if (criteria.metadataFilter && criteria.metadataFilter !== 'all') {
    count++;
  }
  return count;
}

/**
 * Counts all active filters including status (if not 'all') and search query (if non-empty).
 */
export function countActiveFilters(criteria: CatalogFilterCriteria): number {
  let count = countActiveSecondaryFilters(criteria);
  if (criteria.status && criteria.status !== 'all') {
    count++;
  }
  if (criteria.searchQuery && criteria.searchQuery.trim().length > 0) {
    count++;
  }
  return count;
}

@Injectable({
  providedIn: 'root',
})
export class CatalogFilterService {
  private readonly storageAdapter = inject(StorageAdapterService);
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly i18n = inject(I18nService);

  readonly criteria = signal<CatalogFilterCriteria>({
    ...DEFAULT_CATALOG_FILTER_CRITERIA,
    genres: [...DEFAULT_CATALOG_FILTER_CRITERIA.genres],
  });
  readonly viewMode = signal<CatalogViewMode>(this.storageAdapter.getCatalogViewMode());
  readonly sortOption = signal<CatalogSortOption>(this.storageAdapter.getCatalogSort());

  /**
   * Single-pass map of `bookId -> Set<readingYear>` built from Book dates and ReadingLog entries.
   */
  readonly readingYearsByBook = computed<ReadonlyMap<string, ReadonlySet<number>>>(() => {
    const yearsByBook = new Map<string, Set<number>>();
    const addYear = (bookId: string, rawDate?: string | null): void => {
      const year = extractYearFromIsoPrefix(rawDate);
      if (year === null || !isValidReadingActivityYear(year)) {
        return;
      }
      let set = yearsByBook.get(bookId);
      if (!set) {
        set = new Set<number>();
        yearsByBook.set(bookId, set);
      }
      set.add(year);
    };

    for (const book of this.booksService.books()) {
      addYear(book.id, book.startDate);
      addYear(book.id, book.endDate);
    }

    for (const log of this.readingLogService.readingLogs()) {
      if (log.pagesRead > 0) {
        addYear(log.bookId, log.date);
      }
    }

    return yearsByBook;
  });

  readonly filteredBooks = computed(() => {
    const books = this.booksService.books();
    const criteria = this.criteria();
    const sort = this.sortOption();
    const locale = this.i18n.intlLocale();
    const readingYears = this.readingYearsByBook();
    const filtered = filterBooks(books, criteria, readingYears);
    return sortBooks(filtered, sort, locale);
  });

  readonly statusCounts = computed(
    () => {
      const books = this.booksService.books();
      const criteria = this.criteria();
      const readingYears = this.readingYearsByBook();
      return computeStatusCounts(books, criteria, readingYears);
    },
    {
      equal: (a, b) =>
        a.all === b.all &&
        a.reading === b.reading &&
        a.completed === b.completed &&
        a.pending === b.pending &&
        a.abandoned === b.abandoned,
    }
  );

  readonly activeSecondaryFilterCount = computed(() => {
    return countActiveSecondaryFilters(this.criteria());
  });

  readonly totalActiveFilterCount = computed(() => {
    return countActiveFilters(this.criteria());
  });

  readonly hasActiveFilters = computed(() => {
    return this.totalActiveFilterCount() > 0;
  });

  readonly totalBooksCount = computed(() => {
    return this.booksService.books().length;
  });

  readonly filteredBooksCount = computed(() => {
    return this.filteredBooks().length;
  });

  readonly selectedGenre = computed(() => {
    return this.criteria().genres[0];
  });

  readonly selectedGenres = computed(() => {
    return this.criteria().genres;
  });

  readonly genreFrequencyList = computed<Array<{ tag: string; count: number }>>(() => {
    const counts = new Map<string, { tag: string; count: number }>();
    for (const book of this.booksService.books()) {
      if (!book.genre) {
        continue;
      }
      const seenInBook = new Set<string>();
      for (const rawTag of book.genre) {
        const tag = normalizeGenreTag(rawTag);
        const key = normalizeGenreKey(tag);
        if (!key || seenInBook.has(key)) {
          continue;
        }
        seenInBook.add(key);
        const existing = counts.get(key);
        if (existing) {
          existing.count++;
        } else {
          counts.set(key, { tag, count: 1 });
        }
      }
    }

    const collator = getLocaleCollator(this.i18n.intlLocale(), { sensitivity: 'base' });
    return Array.from(counts.values()).sort(
      (a, b) => b.count - a.count || collator.compare(a.tag, b.tag)
    );
  });

  readonly availableGenres = computed<string[]>(() => {
    return this.genreFrequencyList().map((entry) => entry.tag);
  });

  readonly availablePublishers = computed<Array<{ name: string; count: number }>>(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const book of this.booksService.books()) {
      const trimmed = book.publisher?.trim();
      if (!trimmed) {
        continue;
      }
      const key = normalizeSearchText(trimmed);
      if (!key) {
        continue;
      }
      const existing = counts.get(key);
      if (existing) {
        existing.count++;
      } else {
        counts.set(key, { name: trimmed, count: 1 });
      }
    }

    const collator = getLocaleCollator(this.i18n.intlLocale(), { sensitivity: 'base' });
    return Array.from(counts.values()).sort(
      (a, b) => b.count - a.count || collator.compare(a.name, b.name)
    );
  });

  readonly availableReadingYears = computed<number[]>(() => {
    const uniqueYears = new Set<number>();
    for (const years of this.readingYearsByBook().values()) {
      for (const year of years) {
        uniqueYears.add(year);
      }
    }
    return Array.from(uniqueYears).sort((a, b) => b - a);
  });

  readonly availableSeriesOptions = computed<Array<{ id: string; name: string; count: number }>>(
    () => {
      const counts = new Map<string, { id: string; name: string; count: number }>();
      for (const book of this.booksService.books()) {
        const rawId = book.series?.id?.trim();
        const rawName = (book.series?.name ?? book.seriesInfo?.seriesName)?.trim();
        if (!rawId && !rawName) {
          continue;
        }
        const id = rawId || rawName!;
        const name = rawName || rawId!;
        const key = id.toLowerCase();
        const existing = counts.get(key);
        if (existing) {
          existing.count++;
        } else {
          counts.set(key, { id, name, count: 1 });
        }
      }

      const collator = getLocaleCollator(this.i18n.intlLocale(), { sensitivity: 'base' });
      return Array.from(counts.values()).sort(
        (a, b) => b.count - a.count || collator.compare(a.name, b.name)
      );
    }
  );

  setSearchQuery(searchQuery: string): void {
    this.criteria.update((c) => ({ ...c, searchQuery }));
  }

  setStatus(status: BookStatus | 'all'): void {
    this.criteria.update((c) => ({ ...c, status }));
  }

  setFormat(format: BookFormat['name'] | 'all'): void {
    this.criteria.update((c) => ({ ...c, format }));
  }

  setMinRating(minRating: number): void {
    this.criteria.update((c) => ({ ...c, minRating }));
  }

  setSeriesId(seriesId?: string): void {
    this.criteria.update((c) => ({ ...c, seriesId }));
  }

  setGenre(genre?: string): void {
    const normalized = genre ? normalizeGenreTag(genre) : undefined;
    this.criteria.update((c) => ({ ...c, genres: normalized ? [normalized] : [] }));
  }

  setGenres(genres: readonly string[]): void {
    const seen = new Set<string>();
    const normalized: string[] = [];
    for (const raw of genres) {
      const tag = normalizeGenreTag(raw);
      const key = normalizeGenreKey(tag);
      if (key && !seen.has(key)) {
        seen.add(key);
        normalized.push(tag);
      }
    }
    this.criteria.update((c) => ({ ...c, genres: normalized }));
  }

  toggleGenre(genre: string): void {
    const tag = normalizeGenreTag(genre);
    const targetKey = normalizeGenreKey(tag);
    if (!targetKey) {
      return;
    }
    this.criteria.update((c) => {
      const exists = c.genres.some((g) => normalizeGenreKey(g) === targetKey);
      const nextGenres = exists
        ? c.genres.filter((g) => normalizeGenreKey(g) !== targetKey)
        : [...c.genres, tag];
      return { ...c, genres: nextGenres };
    });
  }

  setCriteria(partial: Partial<CatalogFilterCriteria>): void {
    this.criteria.update((c) => ({
      ...c,
      ...partial,
      genres: partial.genres !== undefined ? [...partial.genres] : c.genres,
    }));
  }

  resetFilters(): void {
    this.criteria.set({
      ...DEFAULT_CATALOG_FILTER_CRITERIA,
      genres: [...DEFAULT_CATALOG_FILTER_CRITERIA.genres],
    });
  }

  setViewMode(viewMode: CatalogViewMode): void {
    this.viewMode.set(viewMode);
    this.storageAdapter.setCatalogViewMode(viewMode);
  }

  setSortOption(sortOption: CatalogSortOption): void {
    this.sortOption.set(sortOption);
    this.storageAdapter.setCatalogSort(sortOption);
  }
}
