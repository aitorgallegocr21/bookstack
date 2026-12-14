import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ReaderPersistenceService } from './reader-persistence.service';
import { ReaderSessionTrackerService } from './reader-session-tracker.service';

const makeDigitalBook = (overrides: Partial<Book> = {}): Book => ({
  id: 'book-1',
  title: 'Dune',
  author: 'Frank Herbert',
  totalPages: 400,
  currentPage: 0,
  status: 'pending',
  format: 'digital',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ebook: {
    format: 'epub',
    fileName: 'dune.epub',
    sizeBytes: 1024,
    uploadedAt: '2026-01-01T00:00:00.000Z',
    progressFraction: 0,
    bookmarks: [],
  },
  ...overrides,
});

describe('ReaderPersistenceService', () => {
  const getByIdMock = vi.fn();
  const updateMock = vi.fn();
  const getFileMock = vi.fn();
  const saveFileMock = vi.fn();
  const stopSessionMock = vi.fn();

  function setup(): ReaderPersistenceService {
    TestBed.configureTestingModule({
      providers: [
        ReaderPersistenceService,
        {
          provide: BooksService,
          useValue: {
            getById: getByIdMock,
            update: updateMock,
          },
        },
        {
          provide: EbookStorageService,
          useValue: {
            getFile: getFileMock,
            saveFile: saveFileMock,
          },
        },
        {
          provide: ReadingLogService,
          useValue: {
            readingLogs: () => [
              {
                id: '1',
                bookId: 'book-1',
                date: '2026-01-01',
                pagesRead: 30,
                timeSpentMinutes: 60,
              },
            ],
          },
        },
        {
          provide: ReaderSessionTrackerService,
          useValue: {
            isTracking: () => false,
            startSession: vi.fn(),
            updateCurrentPage: vi.fn(),
            recordInteraction: vi.fn(),
            stopSession: stopSessionMock,
          },
        },
      ],
    });
    return TestBed.inject(ReaderPersistenceService);
  }

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    updateMock.mockResolvedValue(undefined);
    saveFileMock.mockResolvedValue(undefined);
    stopSessionMock.mockResolvedValue(null);
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('debounces progress persistence and transitions pending -> reading on flush', async () => {
    const service = setup();
    const book = makeDigitalBook({ status: 'pending', currentPage: 0 });
    getByIdMock.mockResolvedValue(book);

    const onUpdated = vi.fn();
    service.scheduleProgressPersist(
      'book-1',
      { fraction: 0.25, cfi: 'epubcfi(/6/4)' },
      true,
      onUpdated
    );
    expect(service.hasPendingProgress()).toBe(true);
    expect(updateMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(800);

    expect(service.hasPendingProgress()).toBe(false);
    expect(updateMock).toHaveBeenCalledTimes(1);
    const saved = updateMock.mock.calls[0][1] as Book;
    expect(saved.currentPage).toBe(100);
    expect(saved.status).toBe('reading');
    expect(saved.ebook?.lastCfi).toBe('epubcfi(/6/4)');
    expect(onUpdated).toHaveBeenCalledWith(saved);
  });

  it('flushes pending progress immediately on pagehide', async () => {
    const service = setup();
    const book = makeDigitalBook({ status: 'reading' });
    getByIdMock.mockResolvedValue(book);

    service.scheduleProgressPersist('book-1', { fraction: 0.5, cfi: 'epubcfi(/6/8)' }, true);
    window.dispatchEvent(new Event('pagehide'));
    await Promise.resolve();
    await Promise.resolve();

    expect(updateMock).toHaveBeenCalledTimes(1);
    expect((updateMock.mock.calls[0][1] as Book).currentPage).toBe(200);
  });

  it('toggles and deletes bookmarks on the latest book record', async () => {
    const service = setup();
    const book = makeDigitalBook();
    getByIdMock.mockResolvedValue(book);

    const added = await service.toggleBookmark(book, {
      fraction: 0.3,
      cfi: 'epubcfi(/6/6)',
    });
    expect(added?.ebook?.bookmarks?.length).toBe(1);
    const bookmarkId = added!.ebook!.bookmarks![0].id;

    getByIdMock.mockResolvedValue(added);
    const deleted = await service.deleteBookmark(added, bookmarkId);
    expect(deleted?.ebook?.bookmarks?.length).toBe(0);
    expect(updateMock).toHaveBeenCalledTimes(2);
  });

  it('returns typed load errors for missing book, missing file, and storage exceptions', async () => {
    const service = setup();

    const emptyId = await service.loadBookAndFile('');
    expect(emptyId.ok).toBe(false);
    if (!emptyId.ok) expect(emptyId.error.code).toBe('BOOK_NOT_FOUND');

    getByIdMock.mockResolvedValue(makeDigitalBook());
    getFileMock.mockResolvedValue(undefined);
    const missingFile = await service.loadBookAndFile('book-1');
    expect(missingFile.ok).toBe(false);
    if (!missingFile.ok) expect(missingFile.error.code).toBe('FILE_MISSING');

    getByIdMock.mockRejectedValue(new Error('IDB boom'));
    const failed = await service.loadBookAndFile('book-1');
    expect(failed.ok).toBe(false);
    if (!failed.ok) {
      expect(failed.error.code).toBe('RENDER_FAILED');
      expect(failed.error.message).toBe('IDB boom');
    }
  });

  it('computes average pages per hour and formats session toasts', () => {
    const service = setup();
    expect(service.computeAveragePagesPerHour()).toBe(30);
    expect(service.formatSessionToast({ pagesRead: 12, timeSpentMinutes: 15 })).toContain('12');
    expect(service.formatSessionToast({ pagesRead: 8, timeSpentMinutes: 0 })).toContain('8');
    expect(service.formatSessionToast({ pagesRead: 0, timeSpentMinutes: 10 })).toContain('10');
  });
});
