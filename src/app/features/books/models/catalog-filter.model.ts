import { BookFormat, BookStatus } from '@domain/books/models/book.model';

export {
  CATALOG_SORT_OPTIONS,
  CATALOG_VIEW_MODES,
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_VIEW_MODE,
  isCatalogSortOption,
  isCatalogViewMode,
} from '../../../core/models/catalog-preferences.model';
export type {
  CatalogSortOption,
  CatalogViewMode,
} from '../../../core/models/catalog-preferences.model';

export type CatalogSagaScope = 'all' | 'in-saga' | 'standalone';

export type CatalogCoverFilter = 'all' | 'has-cover' | 'missing-cover';

export type CatalogMetadataFilter =
  | 'all'
  | 'missing-isbn'
  | 'missing-publisher'
  | 'missing-year'
  | 'missing-pages'
  | 'unrated'
  | 'has-notes';

export interface CatalogFilterCriteria {
  searchQuery: string;
  status: BookStatus | 'all';
  format: BookFormat['name'] | 'all';
  minRating: number;
  seriesId?: string;
  genres: string[];
  publisher?: string;
  publicationYearMin?: number;
  publicationYearMax?: number;
  readingYear?: number;
  pagesMin?: number;
  pagesMax?: number;
  sagaScope: CatalogSagaScope;
  coverFilter: CatalogCoverFilter;
  metadataFilter: CatalogMetadataFilter;
  shelves: string[];
  lentOnly: boolean;
}

export const DEFAULT_CATALOG_FILTER_CRITERIA: Readonly<CatalogFilterCriteria> = Object.freeze({
  searchQuery: '',
  status: 'all',
  format: 'all',
  minRating: 0,
  seriesId: undefined,
  genres: Object.freeze([]) as unknown as string[],
  publisher: undefined,
  publicationYearMin: undefined,
  publicationYearMax: undefined,
  readingYear: undefined,
  pagesMin: undefined,
  pagesMax: undefined,
  sagaScope: 'all',
  coverFilter: 'all',
  metadataFilter: 'all',
  shelves: Object.freeze([]) as unknown as string[],
  lentOnly: false,
});
