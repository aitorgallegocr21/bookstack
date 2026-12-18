import { DestroyRef, Injectable, Injector, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { formatLocalIsoDate } from '@core/utils/date-formatter';
import { CoverBlobService } from '@core/services/cover-blob.service';
import { CoverColorService } from '@core/services/cover-color.service';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { TabSyncService } from '@core/services/tab-sync.service';
import { UndoHistoryService } from '@core/services/undo-history.service';
import { isIdbCoverUrl } from '@core/utils/cover-blob.utils';
import { CreateBookPrefill, UiStateService } from '@core/services/ui-state.service';
import { Book, BookLoanInfo, BookReadSession, ReadingLog } from '@domain/books/models/book.model';
import { EbookFileRecord } from '@domain/books/models/ebook.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { parseStoredBooks } from '@domain/books/schemas/book.schema';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { syncEbookProgressFromPhysical } from '@domain/books/utils/ebook-sync.utils';
import {
  normalizeShelfKey,
  normalizeShelfList,
  normalizeShelfTag,
} from '@domain/books/utils/tag-normalization.utils';

export type { CreateBookPrefill } from '@core/services/ui-state.service';

export interface BookUpdateOptions {
  source?: 'manual' | 'reader' | 'undo';
  skipUndo?: boolean;
}

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly storage = inject(StorageAdapterService);
  private readonly uiState = inject(UiStateService);
  private readonly coverColor = inject(CoverColorService);
  private readonly coverBlob = inject(CoverBlobService);
  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly tabSync = inject(TabSyncService);
  private readonly undoHistory = inject(UndoHistoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly storeName = 'books';
  private initPromise: Promise<void> | null = null;

  readonly books = signal<Book[]>([]);
  readonly isCreateModalOpen = this.uiState.isCreateModalOpen;
  readonly createModalPrefill = this.uiState.createModalPrefill;

  constructor() {
    void this.ensureInitialized();
    this.tabSync.onRemoteChange(['books', 'factoryReset'], () => this.rehydrateFromStorage(), {
      destroyRef: this.destroyRef,
    });
  }

  async rehydrateFromStorage(): Promise<void> {
    await this.ensureInitialized();
    try {
      const storedBooks = await this.storage.getAll<unknown>(this.storeName);
      this.books.set(parseStoredBooks(storedBooks));
    } catch (error: unknown) {
      console.error('[BooksService] Failed to rehydrate books from storage:', error);
    }
  }

  private ensureInitialized(): Promise<void> {
    this.initPromise ??= this.storage
      .getAll<unknown>(this.storeName)
      .then((storedBooks) => {
        const parsed = parseStoredBooks(storedBooks);
        this.books.set(parsed);
        queueMicrotask(() => {
          void this.migrateInlineCovers(parsed);
          void this.migrateLegacyBookmarks(parsed);
        });
      })
      .catch((error: unknown) => {
        console.error('[BooksService] Failed to initialize books list:', error);
        this.books.set([]);
      });
    return this.initPromise;
  }

  private async migrateInlineCovers(books: Book[]): Promise<void> {
    if (typeof this.coverBlob.migrateInlineBase64Covers !== 'function') {
      return;
    }
    try {
      const migrated = await this.coverBlob.migrateInlineBase64Covers(books);
      if (migrated.length > 0) {
        await this.updateMany(migrated);
      }
    } catch (error: unknown) {
      console.warn('[BooksService] Background cover migration failed:', error);
    }
  }

  private async migrateLegacyBookmarks(books: Book[]): Promise<void> {
    if (!books.some((book) => (book.ebook?.bookmarks?.length ?? 0) > 0)) {
      return;
    }
    try {
      const annotationsService = this.injector.get(ReadingAnnotationsService, null);
      if (
        !annotationsService ||
        typeof annotationsService.migrateLegacyEbookBookmarks !== 'function'
      ) {
        return;
      }
      const { updatedBooks } = await annotationsService.migrateLegacyEbookBookmarks(books);
      if (updatedBooks.length > 0) {
        await this.updateMany(updatedBooks);
      }
    } catch (error: unknown) {
      console.warn('[BooksService] Background legacy bookmark migration failed:', error);
    }
  }

  async getAll(): Promise<Book[]> {
    await this.ensureInitialized();
    return this.books();
  }

  async getById(id: string): Promise<Book | undefined> {
    await this.ensureInitialized();
    return this.books().find((book) => book.id === id);
  }

  async add(book: Book): Promise<void> {
    await this.ensureInitialized();
    let bookToPersist = book;
    if (book.coverUrl?.startsWith('data:image/') && (await this.coverBlob.canStoreBlobs())) {
      const offloadedUrl = await this.coverBlob.offloadDataUrl(book.id, book.coverUrl);
      bookToPersist = { ...book, coverUrl: offloadedUrl };
    }
    const persisted = await this.storage.set(this.storeName, bookToPersist);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist new book.');
    }
    this.books.update((current) => [...current, bookToPersist]);
    this.tabSync.notify('books');

    const addedBook = bookToPersist;
    this.undoHistory.record({
      label: this.i18n.t().undo.bookAdded.replace('{title}', addedBook.title),
      undo: async () => {
        await this.removeWithoutHistory(addedBook.id);
      },
      redo: async () => {
        await this.restoreDeletedBook(addedBook, [], [], null, null);
      },
    });
  }

  async update(id: string, updatedBook: Book, options?: BookUpdateOptions): Promise<void> {
    await this.ensureInitialized();
    const previousBook = this.books().find((b) => b.id === id);
    let bookToPersist = updatedBook;
    if (
      options?.source !== 'reader' &&
      options?.source !== 'undo' &&
      previousBook &&
      bookToPersist.ebook &&
      (previousBook.currentPage !== bookToPersist.currentPage ||
        (previousBook.totalPages !== bookToPersist.totalPages && bookToPersist.currentPage > 0) ||
        (!previousBook.ebook && bookToPersist.currentPage > 0 && !bookToPersist.ebook.lastCfi))
    ) {
      const nowIso = bookToPersist.updatedAt || new Date().toISOString();
      bookToPersist = {
        ...bookToPersist,
        ebook: syncEbookProgressFromPhysical(
          bookToPersist.ebook,
          bookToPersist.currentPage,
          bookToPersist.totalPages,
          nowIso
        ),
      };
    }
    if (updatedBook.coverUrl?.startsWith('data:image/') && (await this.coverBlob.canStoreBlobs())) {
      const offloadedUrl = await this.coverBlob.offloadDataUrl(id, updatedBook.coverUrl);
      bookToPersist = { ...bookToPersist, coverUrl: offloadedUrl };
    }

    const persisted = await this.storage.set(this.storeName, bookToPersist);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      throw new Error('Failed to persist updated book.');
    }
    if (previousBook && previousBook.coverUrl !== bookToPersist.coverUrl) {
      this.coverColor.evictBook(id);
      if (!isIdbCoverUrl(bookToPersist.coverUrl)) {
        await this.coverBlob.deleteCover(id);
      }
    }
    this.books.update((current) => current.map((b) => (b.id === id ? bookToPersist : b)));
    this.tabSync.notify('books');

    if (
      previousBook &&
      options?.source !== 'reader' &&
      options?.source !== 'undo' &&
      !options?.skipUndo
    ) {
      const before = previousBook;
      const after = bookToPersist;
      this.undoHistory.record({
        label: this.i18n.t().undo.bookUpdated.replace('{title}', after.title),
        undo: async () => {
          await this.update(id, before, { source: 'undo', skipUndo: true });
        },
        redo: async () => {
          await this.update(id, after, { source: 'undo', skipUndo: true });
        },
      });
    }
  }

  async updateMany(updatedBooks: Book[]): Promise<boolean> {
    await this.ensureInitialized();
    if (updatedBooks.length === 0) {
      return true;
    }

    const persisted = await this.storage.putMany(this.storeName, updatedBooks);
    if (!persisted) {
      return false;
    }

    const updatedById = new Map<string, Book>(updatedBooks.map((book) => [book.id, book]));
    this.books.update((current) => current.map((book) => updatedById.get(book.id) ?? book));
    this.tabSync.notify('books');
    return true;
  }

  /**
   * Renames a custom shelf across all matching books in a single ACID batch.
   * Merges cleanly if the target shelf already exists on a book.
   */
  async renameShelf(oldShelf: string, newShelf: string): Promise<number> {
    await this.ensureInitialized();
    const oldKey = normalizeShelfKey(oldShelf);
    const normalizedNew = normalizeShelfTag(newShelf);
    if (!oldKey || !normalizedNew) {
      return 0;
    }

    const nowIso = new Date().toISOString();
    const beforeBooks: Book[] = [];
    const afterBooks: Book[] = [];

    for (const book of this.books()) {
      const currentShelves = book.shelves ?? [];
      if (!currentShelves.some((shelf) => normalizeShelfKey(shelf) === oldKey)) {
        continue;
      }

      const nextShelves = normalizeShelfList(
        currentShelves.map((shelf) => (normalizeShelfKey(shelf) === oldKey ? normalizedNew : shelf))
      );

      const isUnchanged =
        nextShelves.length === currentShelves.length &&
        nextShelves.every((shelf, index) => shelf === currentShelves[index]);
      if (isUnchanged) {
        continue;
      }

      beforeBooks.push(book);
      afterBooks.push({
        ...book,
        shelves: nextShelves.length > 0 ? nextShelves : undefined,
        updatedAt: nowIso,
      });
    }

    if (afterBooks.length === 0) {
      return 0;
    }

    const persisted = await this.updateMany(afterBooks);
    if (!persisted) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return 0;
    }

    const t = this.i18n.t();
    const opId = this.undoHistory.record({
      label: t.undo.shelfRenamed.replace('{old}', oldShelf).replace('{next}', normalizedNew),
      undo: async () => {
        await this.updateMany(beforeBooks);
      },
      redo: async () => {
        await this.updateMany(afterBooks);
      },
    });

    this.uiState.showToast(
      t.catalog.shelvesModal.renamedToast
        .replace('{old}', oldShelf)
        .replace('{next}', normalizedNew)
        .replace('{count}', String(afterBooks.length)),
      opId
        ? {
            actionLabel: t.toast.undoAction,
            onAction: () => this.undoHistory.undoById(opId).then(() => undefined),
          }
        : undefined
    );

    return afterBooks.length;
  }

  /**
   * Removes a custom shelf label from all matching books in a single ACID batch without deleting any books.
   */
  async removeShelf(shelf: string): Promise<number> {
    await this.ensureInitialized();
    const targetKey = normalizeShelfKey(shelf);
    if (!targetKey) {
      return 0;
    }

    const nowIso = new Date().toISOString();
    const beforeBooks: Book[] = [];
    const afterBooks: Book[] = [];

    for (const book of this.books()) {
      const currentShelves = book.shelves ?? [];
      if (!currentShelves.some((item) => normalizeShelfKey(item) === targetKey)) {
        continue;
      }

      const nextShelves = currentShelves.filter((item) => normalizeShelfKey(item) !== targetKey);
      beforeBooks.push(book);
      afterBooks.push({
        ...book,
        shelves: nextShelves.length > 0 ? nextShelves : undefined,
        updatedAt: nowIso,
      });
    }

    if (afterBooks.length === 0) {
      return 0;
    }

    const persisted = await this.updateMany(afterBooks);
    if (!persisted) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return 0;
    }

    const t = this.i18n.t();
    const opId = this.undoHistory.record({
      label: t.undo.shelfRemoved.replace('{name}', shelf),
      undo: async () => {
        await this.updateMany(beforeBooks);
      },
      redo: async () => {
        await this.updateMany(afterBooks);
      },
    });

    this.uiState.showToast(
      t.catalog.shelvesModal.removedToast
        .replace('{name}', shelf)
        .replace('{count}', String(afterBooks.length)),
      opId
        ? {
            actionLabel: t.toast.undoAction,
            onAction: () => this.undoHistory.undoById(opId).then(() => undefined),
          }
        : undefined
    );

    return afterBooks.length;
  }

  async applyReadingDelta(bookId: string, deltaPages: number): Promise<void> {
    await this.ensureInitialized();

    if (!Number.isFinite(deltaPages) || deltaPages === 0) {
      return;
    }

    const book = this.books().find((currentBook) => currentBook.id === bookId);
    if (!book) {
      return;
    }

    const totalPages = Math.max(0, book.totalPages);
    const currentPage = Math.min(totalPages, Math.max(0, book.currentPage));
    const nextPage = Math.min(totalPages, Math.max(0, currentPage + deltaPages));
    const nextStatus =
      nextPage >= totalPages && totalPages > 0
        ? 'completed'
        : book.status === 'completed' || (deltaPages > 0 && book.status === 'pending')
          ? 'reading'
          : book.status;

    const nowIso = new Date().toISOString();
    const syncedEbook =
      book.ebook && nextPage !== book.currentPage
        ? syncEbookProgressFromPhysical(book.ebook, nextPage, totalPages, nowIso)
        : book.ebook;

    const updatedBook: Book = {
      ...book,
      currentPage: nextPage,
      status: nextStatus,
      startDate:
        nextStatus === 'reading' && !book.startDate ? formatLocalIsoDate() : book.startDate,
      endDate: nextStatus === 'completed' ? book.endDate || formatLocalIsoDate() : book.endDate,
      ...(syncedEbook ? { ebook: syncedEbook } : {}),
      updatedAt: nowIso,
    };

    const persisted = await this.storage.set(this.storeName, updatedBook);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return;
    }
    this.books.update((current) =>
      current.map((currentBook) => (currentBook.id === bookId ? updatedBook : currentBook))
    );
    this.tabSync.notify('books');
  }

  async startReread(bookId: string): Promise<Book | null> {
    await this.ensureInitialized();
    const book = this.books().find((currentBook) => currentBook.id === bookId);
    if (!book || book.status !== 'completed') {
      return null;
    }

    const todayIso = formatLocalIsoDate();
    const archivedSession: BookReadSession = {
      id: crypto.randomUUID(),
      ...(book.startDate ? { startDate: book.startDate } : {}),
      finishDate: book.endDate || todayIso,
      ...(book.rating !== undefined ? { rating: book.rating } : {}),
    };

    const nowIso = new Date().toISOString();
    const nextHistory = [archivedSession, ...(book.readHistory ?? [])].slice(0, 50);
    const updatedBook: Book = {
      ...book,
      status: 'reading',
      currentPage: 0,
      ...(book.currentChapter !== undefined ? { currentChapter: 0 } : {}),
      ...(book.currentWords !== undefined ? { currentWords: 0 } : {}),
      startDate: todayIso,
      endDate: undefined,
      readHistory: nextHistory,
      ...(book.ebook
        ? { ebook: syncEbookProgressFromPhysical(book.ebook, 0, book.totalPages, nowIso) }
        : {}),
      updatedAt: nowIso,
    };

    const result = await this.persistSingleBookUpdate(updatedBook);
    if (result) {
      this.recordSingleBookMutation(
        book,
        result,
        this.i18n.t().undo.rereadStarted.replace('{title}', book.title)
      );
    }
    return result;
  }

  async updateReadHistoryEntry(bookId: string, session: BookReadSession): Promise<Book | null> {
    await this.ensureInitialized();
    const book = this.books().find((currentBook) => currentBook.id === bookId);
    if (!book || !book.readHistory?.some((entry) => entry.id === session.id)) {
      return null;
    }

    const nextHistory = book.readHistory.map((entry) =>
      entry.id === session.id ? { ...session } : entry
    );
    const updatedBook: Book = {
      ...book,
      readHistory: nextHistory,
      updatedAt: new Date().toISOString(),
    };

    const result = await this.persistSingleBookUpdate(updatedBook);
    if (result) {
      this.recordSingleBookMutation(
        book,
        result,
        this.i18n.t().undo.bookUpdated.replace('{title}', book.title)
      );
    }
    return result;
  }

  async removeReadHistoryEntry(bookId: string, sessionId: string): Promise<Book | null> {
    await this.ensureInitialized();
    const book = this.books().find((currentBook) => currentBook.id === bookId);
    if (!book || !book.readHistory?.some((entry) => entry.id === sessionId)) {
      return null;
    }

    const nextHistory = book.readHistory.filter((entry) => entry.id !== sessionId);
    const updatedBook: Book = {
      ...book,
      readHistory: nextHistory.length > 0 ? nextHistory : undefined,
      updatedAt: new Date().toISOString(),
    };

    const result = await this.persistSingleBookUpdate(updatedBook);
    if (result) {
      this.recordSingleBookMutation(
        book,
        result,
        this.i18n.t().undo.bookUpdated.replace('{title}', book.title)
      );
    }
    return result;
  }

  async lendBook(bookId: string, loan: BookLoanInfo): Promise<Book | null> {
    await this.ensureInitialized();
    const book = this.books().find((currentBook) => currentBook.id === bookId);
    const borrower = loan.borrower.trim();
    const lentDate = loan.lentDate.trim();
    if (!book || !borrower || !lentDate) {
      return null;
    }

    const notes = loan.notes?.trim();
    const updatedBook: Book = {
      ...book,
      loan: {
        borrower: borrower.slice(0, 120),
        lentDate,
        ...(notes ? { notes: notes.slice(0, 1_000) } : {}),
      },
      updatedAt: new Date().toISOString(),
    };

    const result = await this.persistSingleBookUpdate(updatedBook);
    if (result) {
      this.recordSingleBookMutation(
        book,
        result,
        this.i18n.t().undo.bookLent.replace('{title}', book.title)
      );
    }
    return result;
  }

  async markBookReturned(bookId: string): Promise<Book | null> {
    await this.ensureInitialized();
    const book = this.books().find((currentBook) => currentBook.id === bookId);
    if (!book || !book.loan) {
      return null;
    }

    const updatedBook: Book = {
      ...book,
      loan: undefined,
      updatedAt: new Date().toISOString(),
    };

    const result = await this.persistSingleBookUpdate(updatedBook);
    if (result) {
      this.recordSingleBookMutation(
        book,
        result,
        this.i18n.t().undo.bookReturned.replace('{title}', book.title)
      );
    }
    return result;
  }

  private recordSingleBookMutation(before: Book, after: Book, label: string): void {
    this.undoHistory.record({
      label,
      undo: async () => {
        await this.persistSingleBookUpdate(before);
      },
      redo: async () => {
        await this.persistSingleBookUpdate(after);
      },
    });
  }

  private async persistSingleBookUpdate(updatedBook: Book): Promise<Book | null> {
    const persisted = await this.storage.set(this.storeName, updatedBook);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return null;
    }
    this.books.update((current) =>
      current.map((currentBook) => (currentBook.id === updatedBook.id ? updatedBook : currentBook))
    );
    this.tabSync.notify('books');
    return updatedBook;
  }

  async remove(id: string): Promise<void> {
    await this.ensureInitialized();
    const bookSnapshot = this.books().find((b) => b.id === id);
    const readingLogService = this.injector.get(ReadingLogService);
    const annotationsService = this.injector.get(ReadingAnnotationsService);
    await annotationsService.ensureInitialized();
    const logsSnapshot = bookSnapshot
      ? readingLogService.readingLogs().filter((log) => log.bookId === id)
      : [];
    const annotationsSnapshot = bookSnapshot ? annotationsService.getByBookId(id) : [];
    const coverSnapshot =
      bookSnapshot && typeof this.coverBlob.getCoverRecord === 'function'
        ? await this.coverBlob.getCoverRecord(id)
        : null;
    const ebookStorage = this.injector.get(EbookStorageService);
    const ebookSnapshot =
      bookSnapshot?.ebook && typeof ebookStorage.getFile === 'function'
        ? await ebookStorage.getFile(id)
        : null;

    await this.removeWithoutHistory(id);

    if (bookSnapshot) {
      const opId = this.undoHistory.record({
        label: this.i18n.t().undo.bookDeleted.replace('{title}', bookSnapshot.title),
        undo: async () => {
          await this.restoreDeletedBook(
            bookSnapshot,
            logsSnapshot,
            annotationsSnapshot,
            coverSnapshot?.blob ?? null,
            ebookSnapshot ?? null
          );
        },
        redo: async () => {
          await this.removeWithoutHistory(bookSnapshot.id);
        },
      });
      this.uiState.showToast(this.i18n.t().toast.bookDeleted, {
        actionLabel: this.i18n.t().toast.undoAction,
        onAction: () => {
          if (opId) {
            return this.undoHistory.undoById(opId).then(() => undefined);
          }
          return this.restoreDeletedBook(
            bookSnapshot,
            logsSnapshot,
            annotationsSnapshot,
            coverSnapshot?.blob ?? null,
            ebookSnapshot ?? null
          );
        },
        durationMs: 5000,
      });
    }
  }

  private async removeWithoutHistory(id: string): Promise<void> {
    const readingLogService = this.injector.get(ReadingLogService);
    const annotationsService = this.injector.get(ReadingAnnotationsService);
    await this.storage.remove(this.storeName, id);
    await this.coverBlob.deleteCover(id);
    await this.injector.get(EbookStorageService).deleteFile(id);
    await readingLogService.removeByBookId(id);
    await annotationsService.deleteByBookId(id);
    this.coverColor.evictBook(id);
    this.books.update((current) => current.filter((b) => b.id !== id));
    this.tabSync.notify('books');
  }

  private async restoreDeletedBook(
    book: Book,
    logs: readonly ReadingLog[],
    annotations: readonly ReadingAnnotation[],
    coverBlob: Blob | null,
    ebookRecord: EbookFileRecord | null = null
  ): Promise<void> {
    await this.ensureInitialized();
    if (coverBlob && typeof this.coverBlob.saveCoverBlob === 'function') {
      await this.coverBlob.saveCoverBlob(book.id, coverBlob);
    }
    if (ebookRecord) {
      const ebookStorage = this.injector.get(EbookStorageService);
      if (typeof ebookStorage.saveFile === 'function') {
        await ebookStorage.saveFile(ebookRecord);
      }
    }
    const persisted = await this.storage.set(this.storeName, book);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return;
    }
    this.books.update((current) => [book, ...current.filter((b) => b.id !== book.id)]);
    this.tabSync.notify('books');
    if (logs.length > 0) {
      await this.injector.get(ReadingLogService).restoreMany(logs);
    }
    if (annotations.length > 0) {
      await this.injector.get(ReadingAnnotationsService).restoreMany(annotations);
    }
  }

  async removeMany(
    ids: string[],
    options?: { enableUndo?: boolean; toastMessage?: string }
  ): Promise<void> {
    await this.ensureInitialized();
    if (ids.length === 0) {
      return;
    }

    const idSet = new Set(ids);
    const readingLogService = this.injector.get(ReadingLogService);
    const annotationsService = this.injector.get(ReadingAnnotationsService);

    let booksSnapshot: Book[] = [];
    let logsSnapshot: ReadingLog[] = [];
    let annotationsSnapshot: ReadingAnnotation[] = [];
    const coverSnapshots = new Map<string, Blob>();

    if (options?.enableUndo) {
      await annotationsService.ensureInitialized();
      booksSnapshot = this.books().filter((b) => idSet.has(b.id));
      logsSnapshot = readingLogService.readingLogs().filter((log) => idSet.has(log.bookId));
      annotationsSnapshot = booksSnapshot.flatMap((book) =>
        annotationsService.getByBookId(book.id)
      );
      if (typeof this.coverBlob.getCoverRecord === 'function') {
        const records = await Promise.all(
          booksSnapshot.map(async (book) => ({
            id: book.id,
            record: await this.coverBlob.getCoverRecord(book.id),
          }))
        );
        for (const item of records) {
          if (item.record?.blob) {
            coverSnapshots.set(item.id, item.record.blob);
          }
        }
      }
    }

    if (typeof this.storage.removeMany === 'function') {
      await this.storage.removeMany(this.storeName, ids);
    } else {
      await Promise.all(ids.map((id) => this.storage.remove(this.storeName, id)));
    }
    await this.coverBlob.deleteManyCovers(ids);
    await this.injector.get(EbookStorageService).deleteManyFiles(ids);
    await readingLogService.removeByBookIds(ids);
    await annotationsService.deleteByBookIds(ids);
    for (const id of ids) {
      this.coverColor.evictBook(id);
    }
    this.books.update((current) => current.filter((b) => !idSet.has(b.id)));
    this.tabSync.notify('books');

    if (options?.enableUndo && booksSnapshot.length > 0) {
      const message =
        options.toastMessage ??
        this.i18n.t().catalog.bulk.deletedToast.replace('{count}', String(booksSnapshot.length));
      const opId = this.undoHistory.record({
        label: this.i18n.t().undo.booksDeletedMany.replace('{count}', String(booksSnapshot.length)),
        undo: async () => {
          await this.restoreDeletedBooks(
            booksSnapshot,
            logsSnapshot,
            annotationsSnapshot,
            coverSnapshots
          );
        },
        redo: async () => {
          await this.removeMany(ids, { enableUndo: false });
        },
      });
      this.uiState.showToast(message, {
        actionLabel: this.i18n.t().toast.undoAction,
        onAction: () => {
          if (opId) {
            return this.undoHistory.undoById(opId).then(() => undefined);
          }
          return this.restoreDeletedBooks(
            booksSnapshot,
            logsSnapshot,
            annotationsSnapshot,
            coverSnapshots
          );
        },
        durationMs: 5000,
      });
    }
  }

  private async restoreDeletedBooks(
    books: readonly Book[],
    logs: readonly ReadingLog[],
    annotations: readonly ReadingAnnotation[],
    coverBlobs: ReadonlyMap<string, Blob>
  ): Promise<void> {
    await this.ensureInitialized();
    if (coverBlobs.size > 0 && typeof this.coverBlob.saveCoverBlob === 'function') {
      await Promise.all(
        Array.from(coverBlobs.entries()).map(([bookId, blob]) =>
          this.coverBlob.saveCoverBlob(bookId, blob)
        )
      );
    }
    const persisted = await this.storage.putMany(this.storeName, [...books]);
    if (persisted === false) {
      this.uiState.showToast(this.i18n.t().books.persistenceError);
      return;
    }
    const restoredIds = new Set(books.map((b) => b.id));
    this.books.update((current) => [...books, ...current.filter((b) => !restoredIds.has(b.id))]);
    this.tabSync.notify('books');
    if (logs.length > 0) {
      await this.injector.get(ReadingLogService).restoreMany(logs);
    }
    if (annotations.length > 0) {
      await this.injector.get(ReadingAnnotationsService).restoreMany(annotations);
    }
  }

  async replaceAll(books: Book[], options?: { skipStorageWrite?: boolean }): Promise<void> {
    await this.ensureInitialized();
    if (!options?.skipStorageWrite) {
      const persisted = await this.storage.replaceStore(this.storeName, books);
      if (!persisted) {
        throw new Error('Failed to persist replaced books collection.');
      }
    }
    this.books.set([...books]);
    if (!options?.skipStorageWrite) {
      this.tabSync.notify('books');
    }
  }

  async clearAll(): Promise<void> {
    await this.ensureInitialized();
    await this.storage.clearStore(this.storeName);
    await this.coverBlob.clearAll();
    await this.injector.get(EbookStorageService).clearAll();
    this.books.set([]);
    this.undoHistory.clear();
    this.tabSync.notify('books');
  }

  openCreateModal(prefill?: CreateBookPrefill): void {
    this.uiState.openCreateModal(prefill);
  }

  closeCreateModal(): void {
    this.uiState.closeCreateModal();
  }
}
