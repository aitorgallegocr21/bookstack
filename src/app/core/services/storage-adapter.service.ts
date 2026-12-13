import { Injectable } from '@angular/core';
import {
  CatalogSortOption,
  CatalogViewMode,
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_VIEW_MODE,
  isCatalogSortOption,
  isCatalogViewMode,
} from '../models/catalog-preferences.model';
import { ConfirmSuppressionKey, isConfirmSuppressionKey } from '../models/confirm-dialog.model';
import { AppPreferences } from '../models/app-preferences.model';
import { BookCoverRecord, BookCoverStorageStats } from '../models/cover-blob.model';
import { parseAppPreferences } from '../schemas/app-preferences.schema';
import { EbookFileInfo, EbookFileRecord, EbookStorageError } from '../models/ebook-storage.model';
import {
  estimateBrowserStorageQuota,
  idbClear,
  idbDelete,
  idbGet,
  idbGetAll,
  idbGetCoverStats,
  idbListAssetSizes,
  idbPutMany,
  idbReplaceAll,
  idbReplaceMultipleStores,
  idbRunMultiStoreWrite,
  isIndexedDbAvailable,
  openBookstackDatabase,
} from '../utils/indexeddb-client.utils';
import {
  clearLocalStorageStore,
  getAllFromLocalStorageStore,
  getFromLocalStorageStore,
  getJsonItem,
  isQuotaExceededError,
  putManyInLocalStorageStore,
  removeFromLocalStorageStore,
  removeStorageKey,
  replaceInLocalStorageStore,
  setJsonItem,
  setToLocalStorageStore,
} from '../utils/local-storage-prefs.utils';

@Injectable({
  providedIn: 'root',
})
export class StorageAdapterService {
  private readonly dbName = 'bookstackDB';
  private readonly dbVersion = 5;
  private dbPromise: Promise<IDBDatabase> | null = null;
  readonly ebookFilesStoreName = 'ebookFiles';
  readonly ebookMetadataStoreName = 'ebookMetadata';
  readonly bookCoversStoreName = 'bookCovers';
  readonly goalsStorageKey = 'bookstack_reading_goals';
  readonly catalogViewModeKey = 'bookstack_catalog_view_mode';
  readonly catalogSortKey = 'bookstack_catalog_sort';
  readonly suppressedConfirmsKey = 'bookstack_suppressed_confirms_v1';
  readonly appPreferencesKey = 'bookstack_app_preferences_v1';

  getDatabaseDiagnostics(): { dbName: string; version: number; objectStoresCount: number } {
    return {
      dbName: this.dbName,
      version: this.dbVersion,
      objectStoresCount: 6,
    };
  }

  private getDB(): Promise<IDBDatabase> {
    if (!isIndexedDbAvailable()) {
      return Promise.reject(new Error('IndexedDB is not available in this environment.'));
    }

    this.dbPromise ??= openBookstackDatabase(
      this.dbName,
      this.dbVersion,
      this.ebookFilesStoreName,
      this.ebookMetadataStoreName,
      () => {
        this.dbPromise = null;
      },
      this.bookCoversStoreName
    ).catch((error: unknown) => {
      this.dbPromise = null;
      throw error;
    });
    return this.dbPromise;
  }

  async get<T>(storeName: string, key: string): Promise<T | null> {
    try {
      const db = await this.getDB();
      return await idbGet<T>(db, storeName, key);
    } catch {
      return getFromLocalStorageStore<T>(storeName, key);
    }
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    try {
      const db = await this.getDB();
      return await idbGetAll<T>(db, storeName);
    } catch {
      return getAllFromLocalStorageStore<T>(storeName);
    }
  }

  async set<T extends { id: string }>(storeName: string, value: T): Promise<boolean> {
    try {
      const db = await this.getDB();
      await idbPutMany(db, storeName, [value]);
      removeFromLocalStorageStore(storeName, value.id);
      return true;
    } catch (error: unknown) {
      this.logWriteFailure(storeName, 'set', error);
      return setToLocalStorageStore(storeName, value);
    }
  }

  async putMany<T extends { id: string }>(storeName: string, items: T[]): Promise<boolean> {
    if (items.length === 0) {
      return true;
    }

    try {
      const db = await this.getDB();
      await idbPutMany(db, storeName, items);
      for (const item of items) {
        removeFromLocalStorageStore(storeName, item.id);
      }
      return true;
    } catch (error: unknown) {
      this.logWriteFailure(storeName, 'putMany', error);
      return putManyInLocalStorageStore(storeName, items);
    }
  }

  async remove(storeName: string, key: string): Promise<void> {
    try {
      const db = await this.getDB();
      await idbDelete(db, storeName, key);
    } catch {
      // Fallback to localStorage cleanup below
    } finally {
      removeFromLocalStorageStore(storeName, key);
    }
  }

  async removeMany(storeName: string, keys: string[]): Promise<void> {
    if (keys.length === 0) {
      return;
    }

    try {
      const db = await this.getDB();
      await idbRunMultiStoreWrite(db, [storeName], 'removeMany', (stores) => {
        const store = stores[storeName];
        for (const key of keys) {
          store.delete(key);
        }
      });
    } catch {
      // Fallback to localStorage cleanup below
    } finally {
      for (const key of keys) {
        removeFromLocalStorageStore(storeName, key);
      }
    }
  }

  async clearStore(storeName: string): Promise<void> {
    try {
      const db = await this.getDB();
      await idbClear(db, storeName);
    } catch {
      // Fallback to localStorage cleanup below
    } finally {
      clearLocalStorageStore(storeName);
    }
  }

  async getEbookFile(bookId: string): Promise<EbookFileRecord | null> {
    if (!isIndexedDbAvailable()) {
      return null;
    }

    try {
      const db = await this.getDB();
      return await idbGet<EbookFileRecord>(db, this.ebookFilesStoreName, bookId);
    } catch {
      return null;
    }
  }

  async putEbookFile(record: EbookFileRecord): Promise<void> {
    await this.putManyEbookFiles([record]);
  }

  async putManyEbookFiles(records: EbookFileRecord[]): Promise<void> {
    if (records.length === 0) {
      return;
    }

    let db: IDBDatabase;
    try {
      db = await this.getDB();
    } catch {
      throw new EbookStorageError(
        'INDEXEDDB_UNAVAILABLE',
        'IndexedDB is unavailable for storing eBook binary files.'
      );
    }

    try {
      await idbRunMultiStoreWrite(
        db,
        [this.ebookFilesStoreName, this.ebookMetadataStoreName],
        'putManyEbookFiles',
        (stores) => {
          const filesStore = stores[this.ebookFilesStoreName];
          const metaStore = stores[this.ebookMetadataStoreName];
          for (const record of records) {
            const { blob: _blob, ...info } = record;
            filesStore.put(record);
            metaStore.put(info);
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

  async deleteEbookFile(bookId: string): Promise<void> {
    await this.deleteManyEbookFiles([bookId]);
  }

  async deleteManyEbookFiles(bookIds: string[]): Promise<void> {
    if (!isIndexedDbAvailable() || bookIds.length === 0) {
      return;
    }

    try {
      const db = await this.getDB();
      await idbRunMultiStoreWrite(
        db,
        [this.ebookFilesStoreName, this.ebookMetadataStoreName],
        'deleteManyEbookFiles',
        (stores) => {
          const filesStore = stores[this.ebookFilesStoreName];
          const metaStore = stores[this.ebookMetadataStoreName];
          for (const bookId of bookIds) {
            filesStore.delete(bookId);
            metaStore.delete(bookId);
          }
        }
      );
    } catch {
      // Ignore deletion errors when IndexedDB is unavailable
    }
  }

  async listEbookFileInfos(): Promise<EbookFileInfo[]> {
    if (!isIndexedDbAvailable()) {
      return [];
    }

    try {
      const db = await this.getDB();
      return await idbGetAll<EbookFileInfo>(db, this.ebookMetadataStoreName);
    } catch {
      return [];
    }
  }

  async clearEbookFiles(): Promise<void> {
    if (!isIndexedDbAvailable()) {
      return;
    }

    try {
      const db = await this.getDB();
      await idbRunMultiStoreWrite(
        db,
        [this.ebookFilesStoreName, this.ebookMetadataStoreName],
        'clearEbookFiles',
        (stores) => {
          stores[this.ebookFilesStoreName].clear();
          stores[this.ebookMetadataStoreName].clear();
        }
      );
    } catch {
      // Ignore clear errors when IndexedDB is unavailable
    }
  }

  async getBookCover(bookId: string): Promise<BookCoverRecord | null> {
    if (!isIndexedDbAvailable()) {
      return null;
    }

    try {
      const db = await this.getDB();
      return await idbGet<BookCoverRecord>(db, this.bookCoversStoreName, bookId);
    } catch {
      return null;
    }
  }

  async getAllBookCovers(): Promise<BookCoverRecord[]> {
    if (!isIndexedDbAvailable()) {
      return [];
    }

    try {
      const db = await this.getDB();
      return await idbGetAll<BookCoverRecord>(db, this.bookCoversStoreName);
    } catch {
      return [];
    }
  }

  async listEbookFileSizes(): Promise<Array<{ bookId: string; sizeBytes: number }>> {
    if (!isIndexedDbAvailable()) {
      return [];
    }

    try {
      const db = await this.getDB();
      return await idbListAssetSizes(db, this.ebookFilesStoreName);
    } catch {
      return [];
    }
  }

  async listBookCoverSizes(): Promise<Array<{ bookId: string; sizeBytes: number }>> {
    if (!isIndexedDbAvailable()) {
      return [];
    }

    try {
      const db = await this.getDB();
      return await idbListAssetSizes(db, this.bookCoversStoreName);
    } catch {
      return [];
    }
  }

  async getBookCoversStats(): Promise<BookCoverStorageStats> {
    if (!isIndexedDbAvailable()) {
      return { count: 0, totalBytes: 0 };
    }

    try {
      const db = await this.getDB();
      return await idbGetCoverStats(db, this.bookCoversStoreName);
    } catch {
      return { count: 0, totalBytes: 0 };
    }
  }

  async putBookCover(record: BookCoverRecord): Promise<boolean> {
    return this.putManyBookCovers([record]);
  }

  async putManyBookCovers(records: BookCoverRecord[]): Promise<boolean> {
    if (records.length === 0) {
      return true;
    }
    if (!isIndexedDbAvailable()) {
      return false;
    }

    try {
      const db = await this.getDB();
      await idbPutMany(db, this.bookCoversStoreName, records);
      return true;
    } catch (error: unknown) {
      this.logWriteFailure(this.bookCoversStoreName, 'putManyBookCovers', error);
      return false;
    }
  }

  async deleteBookCover(bookId: string): Promise<void> {
    await this.deleteManyBookCovers([bookId]);
  }

  async deleteManyBookCovers(bookIds: string[]): Promise<void> {
    if (!isIndexedDbAvailable() || bookIds.length === 0) {
      return;
    }

    try {
      const db = await this.getDB();
      await idbRunMultiStoreWrite(
        db,
        [this.bookCoversStoreName],
        'deleteManyBookCovers',
        (stores) => {
          const store = stores[this.bookCoversStoreName];
          for (const bookId of bookIds) {
            store.delete(bookId);
          }
        }
      );
    } catch {
      // Ignore deletion errors when IndexedDB is unavailable
    }
  }

  async clearBookCovers(): Promise<void> {
    if (!isIndexedDbAvailable()) {
      return;
    }

    try {
      const db = await this.getDB();
      await idbClear(db, this.bookCoversStoreName);
    } catch {
      // Ignore clear errors when IndexedDB is unavailable
    }
  }

  async replaceBookCovers(records: BookCoverRecord[]): Promise<boolean> {
    if (!isIndexedDbAvailable()) {
      return false;
    }

    try {
      const db = await this.getDB();
      await idbReplaceAll(db, this.bookCoversStoreName, records);
      return true;
    } catch (error: unknown) {
      this.logWriteFailure(this.bookCoversStoreName, 'replaceBookCovers', error);
      return false;
    }
  }

  async replaceStore<T extends { id: string }>(storeName: string, items: T[]): Promise<boolean> {
    try {
      const db = await this.getDB();
      await idbReplaceAll(db, storeName, items);
      clearLocalStorageStore(storeName);
      return true;
    } catch {
      console.warn(
        `[StorageAdapter] IndexedDB replaceStore failed for "${storeName}"; falling back to localStorage.`
      );
      return replaceInLocalStorageStore(storeName, items);
    }
  }

  async replaceLibraryStores(collections: {
    books: ReadonlyArray<{ id: string }>;
    readingLogs: ReadonlyArray<{ id: string }>;
    seriesMetadata: ReadonlyArray<{ id: string }>;
  }): Promise<boolean> {
    const entries: Array<{ storeName: string; items: ReadonlyArray<{ id: string }> }> = [
      { storeName: 'books', items: collections.books },
      { storeName: 'readingLogs', items: collections.readingLogs },
      { storeName: 'seriesMetadata', items: collections.seriesMetadata },
    ];

    try {
      const db = await this.getDB();
      await idbReplaceMultipleStores(db, entries);
      clearLocalStorageStore('books');
      clearLocalStorageStore('readingLogs');
      clearLocalStorageStore('seriesMetadata');
      return true;
    } catch {
      console.warn(
        '[StorageAdapter] IndexedDB replaceLibraryStores failed; falling back to localStorage.'
      );
      return (
        replaceInLocalStorageStore('books', [...collections.books]) &&
        replaceInLocalStorageStore('readingLogs', [...collections.readingLogs]) &&
        replaceInLocalStorageStore('seriesMetadata', [...collections.seriesMetadata])
      );
    }
  }

  async isUsingIndexedDb(): Promise<boolean> {
    try {
      await this.getDB();
      return true;
    } catch {
      return false;
    }
  }

  async estimateBrowserQuota(): Promise<{ usageBytes: number | null; quotaBytes: number | null }> {
    return estimateBrowserStorageQuota();
  }

  getItem<T>(key: string): T | null {
    return getJsonItem<T>(key);
  }

  setItem<T>(key: string, value: T): boolean {
    return setJsonItem(key, value);
  }

  getReadingGoals(): unknown | null {
    return this.getItem<unknown>(this.goalsStorageKey);
  }

  saveReadingGoals(goals: unknown): boolean {
    return this.setItem(this.goalsStorageKey, goals);
  }

  getCatalogViewMode(): CatalogViewMode {
    const raw = this.getItem<unknown>(this.catalogViewModeKey);
    return isCatalogViewMode(raw) ? raw : DEFAULT_CATALOG_VIEW_MODE;
  }

  setCatalogViewMode(viewMode: CatalogViewMode): boolean {
    return this.setItem(this.catalogViewModeKey, viewMode);
  }

  getCatalogSort(): CatalogSortOption {
    const raw = this.getItem<unknown>(this.catalogSortKey);
    return isCatalogSortOption(raw) ? raw : DEFAULT_CATALOG_SORT;
  }

  setCatalogSort(sort: CatalogSortOption): boolean {
    return this.setItem(this.catalogSortKey, sort);
  }

  getSuppressedConfirms(): ConfirmSuppressionKey[] {
    const raw = this.getItem<unknown>(this.suppressedConfirmsKey);
    if (!Array.isArray(raw)) {
      return [];
    }

    const validKeys = raw.filter(isConfirmSuppressionKey);
    return Array.from(new Set(validKeys));
  }

  isConfirmSuppressed(key: ConfirmSuppressionKey): boolean {
    return this.getSuppressedConfirms().includes(key);
  }

  setConfirmSuppressed(key: ConfirmSuppressionKey, suppressed: boolean): void {
    const current = this.getSuppressedConfirms();
    const next = suppressed
      ? Array.from(new Set([...current, key]))
      : current.filter((item) => item !== key);

    if (next.length === 0) {
      this.resetSuppressedConfirms();
      return;
    }

    this.setItem(this.suppressedConfirmsKey, next);
  }

  resetSuppressedConfirms(): void {
    removeStorageKey(this.suppressedConfirmsKey, 'reset suppressed confirms');
  }

  setSuppressedConfirms(keys: ConfirmSuppressionKey[]): void {
    const validKeys = Array.from(new Set(keys.filter(isConfirmSuppressionKey)));
    if (validKeys.length === 0) {
      this.resetSuppressedConfirms();
      return;
    }
    this.setItem(this.suppressedConfirmsKey, validKeys);
  }

  loadAppPreferences(): AppPreferences {
    const raw = this.getItem<unknown>(this.appPreferencesKey);
    return parseAppPreferences(raw);
  }

  saveAppPreferences(preferences: AppPreferences): boolean {
    const normalized = parseAppPreferences(preferences);
    return this.setItem(this.appPreferencesKey, normalized);
  }

  clearAppPreferences(): void {
    removeStorageKey(this.appPreferencesKey, 'clear app preferences');
  }

  private logWriteFailure(storeName: string, operation: string, error: unknown): void {
    if (isQuotaExceededError(error)) {
      console.error(
        `[StorageAdapter] IndexedDB quota exceeded during ${operation} on "${storeName}"; falling back to localStorage.`,
        error
      );
      return;
    }
    console.warn(
      `[StorageAdapter] IndexedDB ${operation} failed for "${storeName}"; falling back to localStorage.`
    );
  }
}
