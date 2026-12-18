import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { TabSyncService } from '@core/services/tab-sync.service';
import { UiStateService } from '@core/services/ui-state.service';
import { UndoHistoryService } from '@core/services/undo-history.service';
import { Book } from '@domain/books/models/book.model';
import {
  CreateReadingAnnotationInput,
  ReadingAnnotation,
} from '@domain/books/models/reading-annotation.model';
import {
  ReadingAnnotationSchema,
  parseStoredReadingAnnotations,
} from '@domain/books/schemas/reading-annotation.schema';

export interface LegacyBookmarkMigrationResult {
  migratedCount: number;
  updatedBooks: Book[];
}

function generateAnnotationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

@Injectable({ providedIn: 'root' })
export class ReadingAnnotationsService {
  private readonly storage = inject(StorageAdapterService);
  private readonly uiState = inject(UiStateService);
  private readonly i18n = inject(I18nService);
  private readonly tabSync = inject(TabSyncService);
  private readonly undoHistory = inject(UndoHistoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly storeName = this.storage.readingAnnotationsStoreName;
  private initPromise: Promise<void> | null = null;

  readonly annotations = signal<ReadingAnnotation[]>([]);
  readonly loading = signal<boolean>(false);

  private readonly annotationsByBookId = computed(() => {
    const grouped = new Map<string, ReadingAnnotation[]>();
    for (const annotation of this.annotations()) {
      const list = grouped.get(annotation.bookId);
      if (list) {
        list.push(annotation);
      } else {
        grouped.set(annotation.bookId, [annotation]);
      }
    }
    return grouped;
  });

  readonly quotes = computed(() => this.annotations().filter((item) => item.type === 'quote'));
  readonly notes = computed(() => this.annotations().filter((item) => item.type === 'note'));
  readonly bookmarks = computed(() =>
    this.annotations().filter((item) => item.type === 'bookmark')
  );
  readonly recallCandidates = computed(() =>
    this.annotations().filter((item) => item.content.trim().length > 0)
  );

  constructor() {
    void this.ensureInitialized();
    this.tabSync.onRemoteChange(
      ['annotations', 'factoryReset'],
      () => this.rehydrateFromStorage(),
      {
        destroyRef: this.destroyRef,
      }
    );
  }

  async ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.loading.set(true);
      this.initPromise = this.storage
        .getAll<unknown>(this.storeName)
        .then((stored) => {
          this.annotations.set(parseStoredReadingAnnotations(stored));
        })
        .catch((error: unknown) => {
          console.error('[ReadingAnnotationsService] Failed to initialize annotations:', error);
          this.annotations.set([]);
        })
        .finally(() => {
          this.loading.set(false);
        });
    }
    return this.initPromise;
  }

  async rehydrateFromStorage(): Promise<void> {
    await this.ensureInitialized();
    this.loading.set(true);
    try {
      const stored = await this.storage.getAll<unknown>(this.storeName);
      this.annotations.set(parseStoredReadingAnnotations(stored));
    } catch (error: unknown) {
      console.error('[ReadingAnnotationsService] Failed to rehydrate annotations:', error);
    } finally {
      this.loading.set(false);
    }
  }

  getByBookId(bookId: string): ReadingAnnotation[] {
    return this.annotationsByBookId().get(bookId) ?? [];
  }

  async getAll(): Promise<ReadingAnnotation[]> {
    await this.ensureInitialized();
    return this.annotations();
  }

  async addAnnotation(input: CreateReadingAnnotationInput): Promise<ReadingAnnotation> {
    await this.ensureInitialized();
    const now = new Date().toISOString();
    const candidate: ReadingAnnotation = {
      ...input,
      id: input.id?.trim() || generateAnnotationId(),
      createdAt: input.createdAt?.trim() || now,
      updatedAt: input.updatedAt?.trim() || now,
    };
    const parsed = ReadingAnnotationSchema.parse(candidate);
    const persisted = await this.storage.set(this.storeName, parsed);
    if (!persisted) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist reading annotation.');
    }
    this.annotations.update((current) => [...current, parsed]);
    this.tabSync.notify('annotations');
    this.undoHistory.record({
      label: this.i18n.t().undo.annotationAdded,
      undo: async () => {
        await this.storage.remove(this.storeName, parsed.id);
        this.annotations.update((current) => current.filter((item) => item.id !== parsed.id));
        this.tabSync.notify('annotations');
      },
      redo: async () => {
        await this.storage.set(this.storeName, parsed);
        this.annotations.update((current) => [
          ...current.filter((item) => item.id !== parsed.id),
          parsed,
        ]);
        this.tabSync.notify('annotations');
      },
    });
    return parsed;
  }

  async updateAnnotation(
    id: string,
    patch: Partial<Omit<ReadingAnnotation, 'id' | 'bookId' | 'createdAt'>>
  ): Promise<ReadingAnnotation | null> {
    await this.ensureInitialized();
    const existing = this.annotations().find((item) => item.id === id);
    if (!existing) {
      return null;
    }
    const updated: ReadingAnnotation = ReadingAnnotationSchema.parse({
      ...existing,
      ...patch,
      id: existing.id,
      bookId: existing.bookId,
      createdAt: existing.createdAt,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    });
    const persisted = await this.storage.set(this.storeName, updated);
    if (!persisted) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist updated reading annotation.');
    }
    this.annotations.update((current) => current.map((item) => (item.id === id ? updated : item)));
    this.tabSync.notify('annotations');
    this.undoHistory.record({
      label: this.i18n.t().undo.annotationUpdated,
      undo: async () => {
        await this.storage.set(this.storeName, existing);
        this.annotations.update((current) =>
          current.map((item) => (item.id === id ? existing : item))
        );
        this.tabSync.notify('annotations');
      },
      redo: async () => {
        await this.storage.set(this.storeName, updated);
        this.annotations.update((current) =>
          current.map((item) => (item.id === id ? updated : item))
        );
        this.tabSync.notify('annotations');
      },
    });
    return updated;
  }

  async deleteAnnotation(id: string): Promise<void> {
    await this.ensureInitialized();
    const existing = this.annotations().find((item) => item.id === id);
    await this.storage.remove(this.storeName, id);
    this.annotations.update((current) => current.filter((item) => item.id !== id));
    this.tabSync.notify('annotations');
    if (existing) {
      this.undoHistory.record({
        label: this.i18n.t().undo.annotationDeleted,
        undo: async () => {
          await this.storage.set(this.storeName, existing);
          this.annotations.update((current) => [
            ...current.filter((item) => item.id !== existing.id),
            existing,
          ]);
          this.tabSync.notify('annotations');
        },
        redo: async () => {
          await this.storage.remove(this.storeName, existing.id);
          this.annotations.update((current) => current.filter((item) => item.id !== existing.id));
          this.tabSync.notify('annotations');
        },
      });
    }
  }

  async deleteMany(ids: readonly string[]): Promise<number> {
    await this.ensureInitialized();
    if (ids.length === 0) {
      return 0;
    }
    const idSet = new Set(ids);
    const existingIds = this.annotations()
      .filter((item) => idSet.has(item.id))
      .map((item) => item.id);
    if (existingIds.length === 0) {
      return 0;
    }
    if (typeof this.storage.removeMany === 'function') {
      await this.storage.removeMany(this.storeName, existingIds);
    } else {
      await Promise.all(existingIds.map((id) => this.storage.remove(this.storeName, id)));
    }
    const removedSet = new Set(existingIds);
    this.annotations.update((current) => current.filter((item) => !removedSet.has(item.id)));
    this.tabSync.notify('annotations');
    return existingIds.length;
  }

  async deleteByBookId(bookId: string): Promise<number> {
    return this.deleteByBookIds([bookId]);
  }

  async deleteByBookIds(bookIds: readonly string[]): Promise<number> {
    await this.ensureInitialized();
    if (bookIds.length === 0) {
      return 0;
    }
    const bookIdSet = new Set(bookIds);
    const targetIds = this.annotations()
      .filter((item) => bookIdSet.has(item.bookId))
      .map((item) => item.id);
    if (targetIds.length === 0) {
      return 0;
    }
    if (typeof this.storage.removeMany === 'function') {
      await this.storage.removeMany(this.storeName, targetIds);
    } else {
      await Promise.all(targetIds.map((id) => this.storage.remove(this.storeName, id)));
    }
    const idSet = new Set(targetIds);
    this.annotations.update((current) => current.filter((item) => !idSet.has(item.id)));
    this.tabSync.notify('annotations');
    return targetIds.length;
  }

  async restoreMany(annotations: readonly ReadingAnnotation[]): Promise<void> {
    await this.ensureInitialized();
    if (annotations.length === 0) {
      return;
    }
    const valid = parseStoredReadingAnnotations([...annotations]);
    if (valid.length === 0) {
      return;
    }
    let persisted = true;
    if (typeof this.storage.putMany === 'function') {
      persisted = await this.storage.putMany(this.storeName, valid);
    } else {
      const results = await Promise.all(
        valid.map((item) => this.storage.set(this.storeName, item))
      );
      persisted = results.every((result) => result !== false);
    }
    if (!persisted) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return;
    }
    const restoredIds = new Set(valid.map((item) => item.id));
    this.annotations.update((current) => [
      ...current.filter((item) => !restoredIds.has(item.id)),
      ...valid,
    ]);
    this.tabSync.notify('annotations');
  }

  async replaceAll(
    annotations: ReadingAnnotation[],
    options?: { skipStorageWrite?: boolean }
  ): Promise<boolean> {
    await this.ensureInitialized();
    const valid = parseStoredReadingAnnotations([...annotations]);
    if (!options?.skipStorageWrite) {
      const persisted = await this.storage.replaceStore(this.storeName, valid);
      if (!persisted) {
        this.uiState.showToast(this.i18n.t().books.persistenceError);
        return false;
      }
    }
    this.annotations.set(valid);
    if (!options?.skipStorageWrite) {
      this.tabSync.notify('annotations');
    }
    return true;
  }

  async clearAll(): Promise<void> {
    await this.ensureInitialized();
    await this.storage.clearStore(this.storeName);
    this.annotations.set([]);
    this.tabSync.notify('annotations');
  }

  /**
   * Idempotently migrates legacy Phase 22B `book.ebook.bookmarks` into the unified
   * `readingAnnotations` store and returns books whose `ebook.bookmarks` were cleared.
   */
  async migrateLegacyEbookBookmarks(books: Book[]): Promise<LegacyBookmarkMigrationResult> {
    await this.ensureInitialized();
    const current = this.annotations();
    const existingIds = new Set(current.map((item) => item.id));
    const existingCfiKeys = new Set(
      current
        .filter((item) => item.type === 'bookmark' && item.cfi)
        .map((item) => `${item.bookId}::${item.cfi}`)
    );

    const toInsert: ReadingAnnotation[] = [];
    const updatedBooks: Book[] = [];

    for (const book of books) {
      const legacyBookmarks = book.ebook?.bookmarks;
      if (!book.ebook || !legacyBookmarks || legacyBookmarks.length === 0) {
        continue;
      }

      for (const bm of legacyBookmarks) {
        const cfiKey = `${book.id}::${bm.cfi}`;
        if (existingIds.has(bm.id) || existingCfiKeys.has(cfiKey)) {
          continue;
        }
        const parsed = ReadingAnnotationSchema.safeParse({
          id: bm.id,
          bookId: book.id,
          type: 'bookmark',
          content: bm.label.trim() || bm.cfi,
          cfi: bm.cfi,
          progressFraction: bm.progressFraction,
          createdAt: bm.createdAt,
          updatedAt: bm.createdAt,
        });
        if (parsed.success) {
          toInsert.push(parsed.data);
          existingIds.add(parsed.data.id);
          existingCfiKeys.add(cfiKey);
        }
      }

      const { bookmarks: _clearedBookmarks, ...restEbook } = book.ebook;
      updatedBooks.push({
        ...book,
        ebook: restEbook,
      });
    }

    if (toInsert.length > 0) {
      const persisted = await this.storage.putMany(this.storeName, toInsert);
      if (!persisted) {
        this.uiState.showToast(this.i18n.t().books.persistenceError);
        return { migratedCount: 0, updatedBooks: [] };
      }
      this.annotations.update((items) => [...items, ...toInsert]);
      this.tabSync.notify('annotations');
    }

    return {
      migratedCount: toInsert.length,
      updatedBooks,
    };
  }
}
