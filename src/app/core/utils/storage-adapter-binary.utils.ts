import { BookCoverRecord, BookCoverStorageStats } from '../models/cover-blob.model';
import { EbookFileInfo, EbookFileRecord, EbookStorageError } from '../models/ebook-storage.model';
import {
  idbClear,
  idbGet,
  idbGetAll,
  idbGetCoverStats,
  idbListAssetSizes,
  idbPutMany,
  idbReplaceAll,
  idbRunMultiStoreWrite,
  isIndexedDbAvailable,
} from './indexeddb-client.utils';
import { isQuotaExceededError } from './local-storage-prefs.utils';
import { logStorageWriteFailure } from './storage-adapter-idb.utils';

async function readFromIdbOrFallback<T>(
  getDB: () => Promise<IDBDatabase>,
  fallback: T,
  operation: (db: IDBDatabase) => Promise<T>
): Promise<T> {
  if (!isIndexedDbAvailable()) return fallback;
  try {
    return await operation(await getDB());
  } catch {
    return fallback;
  }
}

export function getEbookFileFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string,
  bookId: string
): Promise<EbookFileRecord | null> {
  return readFromIdbOrFallback(getDB, null, (db) => idbGet<EbookFileRecord>(db, storeName, bookId));
}

export async function putManyEbookFilesToIdb(
  getDB: () => Promise<IDBDatabase>,
  filesStoreName: string,
  metaStoreName: string,
  records: EbookFileRecord[]
): Promise<void> {
  if (records.length === 0) return;
  let db: IDBDatabase;
  try {
    db = await getDB();
  } catch {
    throw new EbookStorageError(
      'INDEXEDDB_UNAVAILABLE',
      'IndexedDB is unavailable for storing eBook binary files.'
    );
  }
  try {
    await idbRunMultiStoreWrite(
      db,
      [filesStoreName, metaStoreName],
      'putManyEbookFiles',
      (stores) => {
        for (const record of records) {
          const { blob: _blob, ...info } = record;
          stores[filesStoreName].put(record);
          stores[metaStoreName].put(info);
        }
      }
    );
  } catch (error: unknown) {
    if (isQuotaExceededError(error)) {
      throw new EbookStorageError(
        'STORAGE_QUOTA_EXCEEDED',
        'Browser IndexedDB storage quota exceeded while saving eBook file.'
      );
    }
    throw error instanceof Error
      ? error
      : new Error('Failed to persist eBook binary to IndexedDB.');
  }
}

export async function deleteManyEbookFilesFromIdb(
  getDB: () => Promise<IDBDatabase>,
  filesStoreName: string,
  metaStoreName: string,
  bookIds: string[]
): Promise<void> {
  if (!isIndexedDbAvailable() || bookIds.length === 0) return;
  try {
    const db = await getDB();
    await idbRunMultiStoreWrite(
      db,
      [filesStoreName, metaStoreName],
      'deleteManyEbookFiles',
      (stores) => {
        for (const bookId of bookIds) {
          stores[filesStoreName].delete(bookId);
          stores[metaStoreName].delete(bookId);
        }
      }
    );
  } catch {
    // Ignore deletion errors when IndexedDB is unavailable
  }
}

export function listEbookFileInfosFromIdb(
  getDB: () => Promise<IDBDatabase>,
  metaStoreName: string
): Promise<EbookFileInfo[]> {
  return readFromIdbOrFallback(getDB, [], (db) => idbGetAll<EbookFileInfo>(db, metaStoreName));
}

export function clearEbookFilesFromIdb(
  getDB: () => Promise<IDBDatabase>,
  filesStoreName: string,
  metaStoreName: string
): Promise<void> {
  return readFromIdbOrFallback(getDB, undefined, (db) =>
    idbRunMultiStoreWrite(db, [filesStoreName, metaStoreName], 'clearEbookFiles', (stores) => {
      stores[filesStoreName].clear();
      stores[metaStoreName].clear();
    })
  );
}

export function listBinaryAssetSizesFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string
): Promise<Array<{ bookId: string; sizeBytes: number }>> {
  return readFromIdbOrFallback(getDB, [], (db) => idbListAssetSizes(db, storeName));
}

export function getBookCoverFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string,
  bookId: string
): Promise<BookCoverRecord | null> {
  return readFromIdbOrFallback(getDB, null, (db) => idbGet<BookCoverRecord>(db, storeName, bookId));
}

export function getAllBookCoversFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string
): Promise<BookCoverRecord[]> {
  return readFromIdbOrFallback(getDB, [], (db) => idbGetAll<BookCoverRecord>(db, storeName));
}

export function getBookCoversStatsFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string
): Promise<BookCoverStorageStats> {
  return readFromIdbOrFallback(getDB, { count: 0, totalBytes: 0 }, (db) =>
    idbGetCoverStats(db, storeName)
  );
}

export async function putManyBookCoversToIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string,
  records: BookCoverRecord[]
): Promise<boolean> {
  if (records.length === 0) return true;
  if (!isIndexedDbAvailable()) return false;
  try {
    await idbPutMany(await getDB(), storeName, records);
    return true;
  } catch (error: unknown) {
    logStorageWriteFailure(storeName, 'putManyBookCovers', error);
    return false;
  }
}

export function deleteManyBookCoversFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string,
  bookIds: string[]
): Promise<void> {
  if (bookIds.length === 0) return Promise.resolve();
  return readFromIdbOrFallback(getDB, undefined, (db) =>
    idbRunMultiStoreWrite(db, [storeName], 'deleteManyBookCovers', (stores) => {
      for (const bookId of bookIds) stores[storeName].delete(bookId);
    })
  );
}

export function clearBookCoversFromIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string
): Promise<void> {
  return readFromIdbOrFallback(getDB, undefined, (db) => idbClear(db, storeName));
}

export async function replaceBookCoversInIdb(
  getDB: () => Promise<IDBDatabase>,
  storeName: string,
  records: BookCoverRecord[]
): Promise<boolean> {
  if (!isIndexedDbAvailable()) return false;
  try {
    await idbReplaceAll(await getDB(), storeName, records);
    return true;
  } catch (error: unknown) {
    logStorageWriteFailure(storeName, 'replaceBookCovers', error);
    return false;
  }
}
