import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { TabSyncService } from '@core/services/tab-sync.service';
import { UiStateService } from '@core/services/ui-state.service';
import { ReadingLog } from '@domain/books/models/book.model';
import { parseStoredReadingLogs } from '@domain/books/schemas/book.schema';
import { BooksService } from '@domain/books/services/books.service';

@Injectable({ providedIn: 'root' })
export class ReadingLogService {
  private readonly storage = inject(StorageAdapterService);
  private readonly booksService = inject(BooksService);
  private readonly uiState = inject(UiStateService);
  private readonly i18n = inject(I18nService);
  private readonly tabSync = inject(TabSyncService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly storeName = 'readingLogs';
  private initPromise: Promise<void> | null = null;

  readonly readingLogs = signal<ReadingLog[]>([]);

  constructor() {
    void this.ensureInitialized();
    this.tabSync.onRemoteChange(
      ['readingLogs', 'factoryReset'],
      () => this.rehydrateFromStorage(),
      {
        destroyRef: this.destroyRef,
      }
    );
  }

  async rehydrateFromStorage(): Promise<void> {
    await this.ensureInitialized();
    try {
      const storedLogs = await this.storage.getAll<unknown>(this.storeName);
      this.readingLogs.set(parseStoredReadingLogs(storedLogs));
    } catch (error: unknown) {
      console.error('[ReadingLogService] Failed to rehydrate reading logs from storage:', error);
    }
  }

  private ensureInitialized(): Promise<void> {
    this.initPromise ??= this.storage
      .getAll<unknown>(this.storeName)
      .then((storedLogs) => {
        this.readingLogs.set(parseStoredReadingLogs(storedLogs));
      })
      .catch((error: unknown) => {
        console.error('[ReadingLogService] Failed to initialize reading logs:', error);
        this.readingLogs.set([]);
      });
    return this.initPromise;
  }

  async getAll(): Promise<ReadingLog[]> {
    await this.ensureInitialized();
    return this.readingLogs();
  }

  async getById(id: string): Promise<ReadingLog | undefined> {
    await this.ensureInitialized();
    return this.readingLogs().find((log) => log.id === id);
  }

  async getByBookId(bookId: string): Promise<ReadingLog[]> {
    await this.ensureInitialized();
    return this.readingLogs().filter((log) => log.bookId === bookId);
  }

  async add(log: ReadingLog, options?: { skipBookProgressSync?: boolean }): Promise<void> {
    await this.ensureInitialized();
    const persisted = await this.storage.set(this.storeName, log);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist reading log.');
    }
    this.readingLogs.update((current) => [...current, log]);
    this.tabSync.notify('readingLogs');
    if (!options?.skipBookProgressSync) {
      await this.booksService.applyReadingDelta(log.bookId, log.pagesRead);
    }
  }

  async update(
    id: string,
    updatedLog: ReadingLog,
    options?: { skipBookProgressSync?: boolean }
  ): Promise<void> {
    await this.ensureInitialized();
    const previousLog = this.readingLogs().find((log) => log.id === id);
    const persisted = await this.storage.set(this.storeName, updatedLog);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist updated reading log.');
    }
    this.readingLogs.update((current) => current.map((log) => (log.id === id ? updatedLog : log)));
    this.tabSync.notify('readingLogs');

    if (previousLog && !options?.skipBookProgressSync) {
      if (previousLog.bookId === updatedLog.bookId) {
        await this.booksService.applyReadingDelta(
          updatedLog.bookId,
          updatedLog.pagesRead - previousLog.pagesRead
        );
      } else {
        await this.booksService.applyReadingDelta(previousLog.bookId, -previousLog.pagesRead);
        await this.booksService.applyReadingDelta(updatedLog.bookId, updatedLog.pagesRead);
      }
    }
  }

  async updateMany(updatedLogs: ReadingLog[]): Promise<boolean> {
    await this.ensureInitialized();
    if (updatedLogs.length === 0) {
      return true;
    }

    const persisted = await this.storage.putMany(this.storeName, updatedLogs);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return false;
    }

    const updatedById = new Map<string, ReadingLog>(updatedLogs.map((log) => [log.id, log]));
    this.readingLogs.update((current) => current.map((log) => updatedById.get(log.id) ?? log));
    this.tabSync.notify('readingLogs');
    return true;
  }

  async remove(id: string): Promise<void> {
    await this.ensureInitialized();
    const log = this.readingLogs().find((currentLog) => currentLog.id === id);
    await this.storage.remove(this.storeName, id);
    this.readingLogs.update((current) => current.filter((l) => l.id !== id));
    this.tabSync.notify('readingLogs');
    if (log) {
      await this.booksService.applyReadingDelta(log.bookId, -log.pagesRead);
      this.uiState.showToast(this.i18n.t().toast.readingLogDeleted, {
        actionLabel: this.i18n.t().toast.undoAction,
        onAction: () => this.add(log),
        durationMs: 5000,
      });
    }
  }

  async restoreMany(logs: readonly ReadingLog[]): Promise<void> {
    await this.ensureInitialized();
    if (logs.length === 0) {
      return;
    }

    const logList = [...logs];
    if (typeof this.storage.putMany === 'function') {
      const persisted = await this.storage.putMany(this.storeName, logList);
      if (persisted === false) {
        this.uiState.showToast(this.i18n.t().books.persistenceError);
        return;
      }
    } else {
      await Promise.all(logList.map((log) => this.storage.set(this.storeName, log)));
    }

    const restoredIds = new Set(logList.map((log) => log.id));
    this.readingLogs.update((current) => [
      ...current.filter((log) => !restoredIds.has(log.id)),
      ...logList,
    ]);
    this.tabSync.notify('readingLogs');
  }

  async removeByBookId(bookId: string): Promise<void> {
    await this.removeByBookIds([bookId]);
  }

  async removeByBookIds(bookIds: string[]): Promise<void> {
    await this.ensureInitialized();
    if (bookIds.length === 0) {
      return;
    }

    const bookIdSet = new Set(bookIds);
    const matchingIds = this.readingLogs()
      .filter((log) => bookIdSet.has(log.bookId))
      .map((log) => log.id);

    if (matchingIds.length === 0) {
      return;
    }

    if (typeof this.storage.removeMany === 'function') {
      await this.storage.removeMany(this.storeName, matchingIds);
    } else {
      await Promise.all(matchingIds.map((id) => this.storage.remove(this.storeName, id)));
    }
    const matchingSet = new Set(matchingIds);
    this.readingLogs.update((current) => current.filter((log) => !matchingSet.has(log.id)));
    this.tabSync.notify('readingLogs');
  }

  async replaceAll(logs: ReadingLog[], options?: { skipStorageWrite?: boolean }): Promise<void> {
    await this.ensureInitialized();
    if (!options?.skipStorageWrite) {
      const persisted = await this.storage.replaceStore(this.storeName, logs);
      if (!persisted) {
        throw new Error('Failed to persist replaced reading logs collection.');
      }
    }
    this.readingLogs.set([...logs]);
    if (!options?.skipStorageWrite) {
      this.tabSync.notify('readingLogs');
    }
  }

  async clearAll(): Promise<void> {
    await this.ensureInitialized();
    await this.storage.clearStore(this.storeName);
    this.readingLogs.set([]);
    this.tabSync.notify('readingLogs');
  }

  async clearAllLogs(): Promise<void> {
    return this.clearAll();
  }
}
