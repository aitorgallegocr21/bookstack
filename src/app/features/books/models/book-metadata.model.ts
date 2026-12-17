import { BookStatus } from '@domain/books/models/book.model';

export type MetadataProviderSource =
  'openlibrary' | 'googlebooks' | 'wikidata' | 'applebooks' | 'archive' | 'crossref' | 'merged';

export type MetadataLookupMode = 'scan' | 'search';

export type BookMetadataApplyMode = 'fill-empty' | 'overwrite-public';

export interface BookMetadataCandidate {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  publisher?: string;
  publicationYear?: number;
  totalPages?: number;
  coverUrl?: string;
  workKey?: string;
  seriesName?: string;
  seriesOrder?: number;
  genre?: string[];
  synopsis?: string;
  language?: string;
  source: MetadataProviderSource;
  sources?: MetadataProviderSource[];
}

export interface MetadataSearchProgress {
  candidates: BookMetadataCandidate[];
  completedProviders: number;
  totalProviders: number;
  isFinal: boolean;
}

export interface MetadataSearchOptions {
  signal?: AbortSignal;
  onProgress?: (progress: MetadataSearchProgress) => void;
}

export interface DuplicateLibraryMatch {
  bookId: string;
  title: string;
  author: string;
  isbn?: string;
  status: BookStatus;
  discardReason?: string;
  matchReason: 'isbn' | 'title-author';
}
