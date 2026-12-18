import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyboardShortcutsService } from '@core/services/keyboard-shortcuts.service';
import { UndoHistoryService } from '@core/services/undo-history.service';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import {
  computePhysicalProgressFraction,
  syncEbookProgressFromPhysical,
} from '@domain/books/utils/ebook-sync.utils';
import { ReaderPersistenceService } from '@features/reader/services/reader-persistence.service';

function makeHybridBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'hybrid-book-1',
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'reading',
    totalPages: 400,
    currentPage: 100,
    format: 'Tapa blanda',
    formats: ['Tapa blanda', 'Ebook'],
    ebook: {
      format: 'epub',
      fileName: 'dune.epub',
      sizeBytes: 120_000,
      uploadedAt: '2026-01-01T00:00:00.000Z',
      lastCfi: 'epubcfi(/6/8!/4/2/1:0)',
      progressFraction: 0.25,
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('Bidirectional Physical <-> eBook Sync & Global Undo/Redo Regressions', () => {
  let booksService: BooksService;
  let readingLogService: ReadingLogService;
  let ebookStorage: EbookStorageService;
  let readerPersistence: ReaderPersistenceService;
  let undoHistory: UndoHistoryService;
  let shortcuts: KeyboardShortcutsService;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });

    booksService = TestBed.inject(BooksService);
    readingLogService = TestBed.inject(ReadingLogService);
    ebookStorage = TestBed.inject(EbookStorageService);
    readerPersistence = TestBed.inject(ReaderPersistenceService);
    undoHistory = TestBed.inject(UndoHistoryService);
    shortcuts = TestBed.inject(KeyboardShortcutsService);
    await booksService.clearAll();
    await readingLogService.clearAll();
    await ebookStorage.clearAll();
    undoHistory.clear();
  });

  afterEach(async () => {
    await booksService.clearAll();
    await readingLogService.clearAll();
    await ebookStorage.clearAll();
    undoHistory.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('computes physical progress fraction and clears stale lastCfi on sync', () => {
    expect(computePhysicalProgressFraction(200, 400)).toBe(0.5);
    expect(computePhysicalProgressFraction(500, 400)).toBe(1);
    expect(computePhysicalProgressFraction(10, 0)).toBe(0);

    const synced = syncEbookProgressFromPhysical(
      {
        format: 'epub',
        fileName: 'dune.epub',
        sizeBytes: 100,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        lastCfi: 'epubcfi(/6/4!/4/2)',
        progressFraction: 0.1,
      },
      200,
      400,
      '2026-02-01T10:00:00.000Z'
    );

    expect(synced.lastCfi).toBeUndefined();
    expect(synced.progressFraction).toBe(0.5);
    expect(synced.syncedFromPhysicalAt).toBe('2026-02-01T10:00:00.000Z');
  });

  it('syncs manual ReadingLog additions to ebook.progressFraction and restores exact state on Undo/Redo', async () => {
    const initialBook = makeHybridBook({ currentPage: 100 });
    await booksService.add(initialBook);
    undoHistory.clear();

    const log: ReadingLog = {
      id: 'log-manual-1',
      bookId: initialBook.id,
      date: '2026-05-01',
      pagesRead: 100,
      createdAt: '2026-05-01T12:00:00.000Z',
    };
    await readingLogService.add(log);

    const afterAdd = await booksService.getById(initialBook.id);
    expect(afterAdd?.currentPage).toBe(200);
    expect(afterAdd?.ebook?.progressFraction).toBe(0.5);
    expect(afterAdd?.ebook?.lastCfi).toBeUndefined();
    expect(afterAdd?.ebook?.syncedFromPhysicalAt).toBeTruthy();

    // Undo restores previous currentPage AND previous lastCfi/progressFraction
    const undone = await undoHistory.undo();
    expect(undone).toBe(true);
    const afterUndo = await booksService.getById(initialBook.id);
    expect(afterUndo?.currentPage).toBe(100);
    expect(afterUndo?.ebook?.lastCfi).toBe('epubcfi(/6/8!/4/2/1:0)');
    expect(afterUndo?.ebook?.progressFraction).toBe(0.25);
    expect(readingLogService.readingLogs().length).toBe(0);

    // Redo re-applies the manual reading log and synced ebook fraction
    const redone = await undoHistory.redo();
    expect(redone).toBe(true);
    const afterRedo = await booksService.getById(initialBook.id);
    expect(afterRedo?.currentPage).toBe(200);
    expect(afterRedo?.ebook?.progressFraction).toBe(0.5);
    expect(readingLogService.readingLogs().length).toBe(1);
  });

  it('preserves physical currentPage on initial eBook open when preservePhysicalPage is true', async () => {
    const book = makeHybridBook({
      currentPage: 200,
      ebook: {
        format: 'epub',
        fileName: 'dune.epub',
        sizeBytes: 120_000,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        progressFraction: 0.5,
        syncedFromPhysicalAt: '2026-05-01T12:00:00.000Z',
      },
    });
    await booksService.add(book);

    // Simulate landing at 49% (projected page 196) on initial open
    readerPersistence.scheduleProgressPersist(
      book.id,
      { fraction: 0.49, cfi: 'epubcfi(/6/14!/4/2)' },
      false,
      undefined,
      { preservePhysicalPage: true, clearPhysicalSyncFlag: false }
    );
    await readerPersistence.flushProgress(book);

    const afterOpen = await booksService.getById(book.id);
    expect(afterOpen?.currentPage).toBe(200);
    expect(afterOpen?.ebook?.lastCfi).toBe('epubcfi(/6/14!/4/2)');
    expect(afterOpen?.ebook?.syncedFromPhysicalAt).toBe('2026-05-01T12:00:00.000Z');
  });

  it('restores attached eBook binary when undoing book deletion', async () => {
    const book = makeHybridBook();
    await booksService.add(book);
    const fakeBlob = new Blob(['fake epub bytes'], { type: 'application/epub+zip' });
    await ebookStorage.saveFile({
      bookId: book.id,
      fileName: 'dune.epub',
      format: 'epub',
      mimeType: 'application/epub+zip',
      sizeBytes: fakeBlob.size,
      blob: fakeBlob,
      uploadedAt: '2026-01-01T00:00:00.000Z',
    });

    await booksService.remove(book.id);
    expect(await booksService.getById(book.id)).toBeUndefined();
    expect(await ebookStorage.getFile(book.id)).toBeNull();

    await undoHistory.undo();
    expect(await booksService.getById(book.id)).toBeTruthy();
    const restoredFile = await ebookStorage.getFile(book.id);
    expect(restoredFile?.fileName).toBe('dune.epub');
  });

  it('handles Ctrl+Z and Ctrl+Shift+Z globally while ignoring editable inputs', () => {
    const undoSpy = vi.spyOn(undoHistory, 'undo').mockResolvedValue(true);
    const redoSpy = vi.spyOn(undoHistory, 'redo').mockResolvedValue(true);
    undoHistory.record({ label: 'Test', undo: vi.fn(), redo: vi.fn() });

    const inputEl = document.createElement('input');
    const inputEvent = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true });
    Object.defineProperty(inputEvent, 'target', { value: inputEl });
    shortcuts.handleKeydown(inputEvent);
    expect(undoSpy).not.toHaveBeenCalled();

    const bodyEvent = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true });
    Object.defineProperty(bodyEvent, 'target', { value: document.body });
    shortcuts.handleKeydown(bodyEvent);
    expect(undoSpy).toHaveBeenCalledTimes(1);

    // Simulate an item in redo stack
    undoHistory.redoStack.set([
      { id: 'r1', label: 'Redo me', timestamp: Date.now(), undo: vi.fn(), redo: vi.fn() },
    ]);
    const redoEvent = new KeyboardEvent('keydown', {
      key: 'z',
      ctrlKey: true,
      shiftKey: true,
      cancelable: true,
    });
    Object.defineProperty(redoEvent, 'target', { value: document.body });
    shortcuts.handleKeydown(redoEvent);
    expect(redoSpy).toHaveBeenCalledTimes(1);
  });
});
