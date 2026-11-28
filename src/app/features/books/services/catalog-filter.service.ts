import { computed, inject, Injectable, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { StorageAdapterService } from '../../../core/services/storage-adapter.service';
import { getLocaleCollator } from '../../../core/utils/date-formatter';
import { Book, BookFormat, BookStatus } from '../models/book.model';
import {
  CatalogFilterCriteria,
  CatalogSortOption,
  CatalogViewMode,
  DEFAULT_CATALOG_FILTER_CRITERIA,
} from '../models/catalog-filter.model';
import { BooksService } from './books.service';
import { normalizeBookFormat } from '../utils/book-form.utils';
import { normalizeGenreKey, normalizeGenreTag } from '../utils/tag-normalization.utils';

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
 * Checks whether a book includes a specified genre tag (case- and diacritic-insensitive).
 */
export function matchesGenre(book: Book, genre?: string): boolean {
  const targetKey = genre ? normalizeGenreKey(genre) : '';
  if (!targetKey) {
    return true;
  }
  if (!book.genre || book.genre.length === 0) {
    return false;
  }
  return book.genre.some((tag) => normalizeGenreKey(tag) === targetKey);
}

/**
 * Filters a list of books by search query, status, format, minRating, optional series, and optional genre.
 */
export function filterBooks(books: readonly Book[], criteria: CatalogFilterCriteria): Book[] {
  const normalizedQuery = normalizeSearchText(criteria.searchQuery);

  return books.filter((book) => {
    if (criteria.status !== 'all' && book.status !== criteria.status) {
      return false;
    }
    if (!matchesNormalizedSearch(book, normalizedQuery)) {
      return false;
    }
    if (!matchesFormat(book.format, criteria.format)) {
      return false;
    }
    if (!matchesRating(book.rating, criteria.minRating)) {
      return false;
    }
    if (!matchesSeries(book, criteria.seriesId)) {
      return false;
    }
    if (!matchesGenre(book, criteria.genre)) {
      return false;
    }
    return true;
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
 * Reflects current search query, format, and rating filters so status counts remain context-aware.
 */
export function computeStatusCounts(
  books: readonly Book[],
  criteria?: Omit<CatalogFilterCriteria, 'status'>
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
      (!matchesNormalizedSearch(book, normalizedQuery) ||
        !matchesFormat(book.format, criteria.format) ||
        !matchesRating(book.rating, criteria.minRating) ||
        !matchesSeries(book, criteria.seriesId) ||
        !matchesGenre(book, criteria.genre))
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
 * Counts secondary filters that are active (non-default): format != 'all', minRating > 0, seriesId set.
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
  }
  if (criteria.genre && criteria.genre.trim().length > 0) {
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
  private readonly i18n = inject(I18nService);

  readonly criteria = signal<CatalogFilterCriteria>({ ...DEFAULT_CATALOG_FILTER_CRITERIA });
  readonly viewMode = signal<CatalogViewMode>(this.storageAdapter.getCatalogViewMode());
  readonly sortOption = signal<CatalogSortOption>(this.storageAdapter.getCatalogSort());

  readonly filteredBooks = computed(() => {
    const books = this.booksService.books();
    const criteria = this.criteria();
    const sort = this.sortOption();
    const locale = this.i18n.intlLocale();
    const filtered = filterBooks(books, criteria);
    return sortBooks(filtered, sort, locale);
  });

  readonly statusCounts = computed(
    () => {
      const books = this.booksService.books();
      const criteria = this.criteria();
      return computeStatusCounts(books, criteria);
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
    return this.criteria().genre;
  });

  readonly availableGenres = computed<string[]>(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const book of this.booksService.books()) {
      if (!book.genre) {
        continue;
      }
      const seenInBook = new Set<string>();
      for (const rawTag of book.genre) {
        const label = normalizeGenreTag(rawTag);
        const key = normalizeGenreKey(label);
        if (!key || seenInBook.has(key)) {
          continue;
        }
        seenInBook.add(key);
        const existing = counts.get(key);
        if (existing) {
          existing.count++;
        } else {
          counts.set(key, { label, count: 1 });
        }
      }
    }

    const collator = getLocaleCollator(this.i18n.intlLocale(), { sensitivity: 'base' });
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count || collator.compare(a.label, b.label))
      .map((entry) => entry.label);
  });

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
    this.criteria.update((c) => ({ ...c, genre: normalized || undefined }));
  }

  setCriteria(partial: Partial<CatalogFilterCriteria>): void {
    this.criteria.update((c) => ({ ...c, ...partial }));
  }

  resetFilters(): void {
    this.criteria.set({ ...DEFAULT_CATALOG_FILTER_CRITERIA });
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
