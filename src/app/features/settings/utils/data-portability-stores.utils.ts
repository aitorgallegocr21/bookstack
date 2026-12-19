import { BookCoverRecord } from '@core/models/cover-blob.model';
import { Book, ReadingGoals, ReadingLog } from '@domain/books/models/book.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { SeriesMetadata } from '@domain/series/models/series.model';
import { BackupPreferences } from '../models/data-portability.model';

export interface DataSnapshot {
  books: Book[];
  readingLogs: ReadingLog[];
  annotations: ReadingAnnotation[];
  seriesMetadata: SeriesMetadata[];
  readingGoals: ReadingGoals;
  preferences: BackupPreferences;
  coverBlobs?: BookCoverRecord[];
}

export interface LibraryCollections {
  books: Book[];
  readingLogs: ReadingLog[];
  seriesMetadata: SeriesMetadata[];
  annotations: ReadingAnnotation[];
}

export interface LibraryStoreAdapters {
  replaceLibraryStores?: (payload: LibraryCollections) => Promise<boolean>;
  replaceBooks: (items: Book[], options?: { skipStorageWrite?: boolean }) => Promise<unknown>;
  replaceLogs: (items: ReadingLog[], options?: { skipStorageWrite?: boolean }) => Promise<unknown>;
  replaceAnnotations: (
    items: ReadingAnnotation[],
    options?: { skipStorageWrite?: boolean }
  ) => Promise<unknown>;
  replaceSeriesMetadata: (
    items: SeriesMetadata[],
    options?: { skipStorageWrite?: boolean }
  ) => Promise<unknown>;
}

export async function replaceLibraryCollections(
  adapters: LibraryStoreAdapters,
  collections: LibraryCollections,
  throwOnPersistFailure: boolean
): Promise<void> {
  if (typeof adapters.replaceLibraryStores === 'function') {
    const persisted = await adapters.replaceLibraryStores(collections);
    if (throwOnPersistFailure && !persisted) {
      throw new Error('Failed to persist imported library collections.');
    }
    await Promise.all([
      adapters.replaceBooks(collections.books, { skipStorageWrite: true }),
      adapters.replaceLogs(collections.readingLogs, { skipStorageWrite: true }),
      adapters.replaceAnnotations(collections.annotations, { skipStorageWrite: true }),
      adapters.replaceSeriesMetadata(collections.seriesMetadata, { skipStorageWrite: true }),
    ]);
    return;
  }

  await adapters.replaceBooks(collections.books);
  await adapters.replaceLogs(collections.readingLogs);
  await adapters.replaceAnnotations(collections.annotations);
  await adapters.replaceSeriesMetadata(collections.seriesMetadata);
}
