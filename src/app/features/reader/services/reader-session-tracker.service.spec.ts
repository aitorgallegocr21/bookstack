import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { ReadingLog } from '@domain/books/models/book.model';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ReaderSessionTrackerService } from './reader-session-tracker.service';

describe('ReaderSessionTrackerService', () => {
  let service: ReaderSessionTrackerService;
  let storedLogs: ReadingLog[];
  let ebookAutoLogSessionsSignal: ReturnType<typeof signal<boolean>>;
  let trackReadingTimeSignal: ReturnType<typeof signal<boolean>>;
  let readingLogServiceMock: {
    getByBookId: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T14:00:00.000Z'));

    storedLogs = [];
    ebookAutoLogSessionsSignal = signal(true);
    trackReadingTimeSignal = signal(true);

    readingLogServiceMock = {
      getByBookId: vi.fn(async (bookId: string) =>
        storedLogs.filter((log) => log.bookId === bookId)
      ),
      add: vi.fn(async (log: ReadingLog) => {
        storedLogs.push(log);
      }),
      update: vi.fn(async (id: string, updated: ReadingLog) => {
        storedLogs = storedLogs.map((log) => (log.id === id ? updated : log));
      }),
    };

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'visible',
    });

    TestBed.configureTestingModule({
      providers: [
        ReaderSessionTrackerService,
        { provide: ReadingLogService, useValue: readingLogServiceMock },
        {
          provide: AppPreferencesService,
          useValue: {
            ebookAutoLogSessions: ebookAutoLogSessionsSignal,
            trackReadingTime: trackReadingTimeSignal,
          },
        },
      ],
    });

    service = TestBed.inject(ReaderSessionTrackerService);
  });

  afterEach(async () => {
    await service.stopSession();
    vi.useRealTimers();
  });

  it('tracks active seconds and pauses on hidden visibility, then resumes on visible', async () => {
    let visibility: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibility,
    });

    service.startSession('book-1', 10);
    vi.advanceTimersByTime(15_000);
    expect(service.getActiveSeconds()).toBe(15);
    expect(service.isPaused()).toBe(false);

    visibility = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.isPaused()).toBe(true);

    vi.advanceTimersByTime(45_000);
    expect(service.getActiveSeconds()).toBe(15);

    visibility = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.isPaused()).toBe(false);

    vi.advanceTimersByTime(10_000);
    expect(service.getActiveSeconds()).toBe(25);
  });

  it('pauses after 3 minutes of inactivity and resumes on user interaction', () => {
    service.startSession('book-1', 10);

    vi.advanceTimersByTime(180_000);
    expect(service.isPaused()).toBe(true);
    expect(service.getActiveSeconds()).toBe(180);

    vi.advanceTimersByTime(30_000);
    expect(service.getActiveSeconds()).toBe(180);

    service.recordInteraction();
    expect(service.isPaused()).toBe(false);

    vi.advanceTimersByTime(5_000);
    expect(service.getActiveSeconds()).toBe(185);
  });

  it('does not clobber a newly started session when an earlier stopSession resolves late', async () => {
    let resolveFlush!: () => void;
    readingLogServiceMock.getByBookId.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFlush = () => resolve([]);
        })
    );

    service.startSession('book-a', 10);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(25);

    const stopPromise = service.stopSession();
    await Promise.resolve();
    await Promise.resolve();
    service.startSession('book-b', 1);

    resolveFlush();
    await stopPromise;

    expect(service.isTracking()).toBe(true);
  });

  it('logs a ReadingLog with skipBookProgressSync and merges same-day reader sessions', async () => {
    service.startSession('book-1', 20);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(34);

    const firstSummary = await service.stopSession();
    expect(firstSummary).toEqual({ pagesRead: 14, timeSpentMinutes: 2 });
    expect(readingLogServiceMock.add).toHaveBeenCalledTimes(1);
    expect(readingLogServiceMock.add).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'reader-book-1-2026-12-05',
        bookId: 'book-1',
        date: '2026-12-05',
        pagesRead: 14,
        timeSpentMinutes: 2,
      }),
      { skipBookProgressSync: true }
    );

    // Second session on the same day should merge into the existing reader log
    service.startSession('book-1', 34);
    vi.advanceTimersByTime(60_000);
    service.updateCurrentPage(40);

    const secondSummary = await service.stopSession();
    expect(secondSummary).toEqual({ pagesRead: 6, timeSpentMinutes: 1 });
    expect(readingLogServiceMock.update).toHaveBeenCalledWith(
      'reader-book-1-2026-12-05',
      expect.objectContaining({
        pagesRead: 20,
        timeSpentMinutes: 3,
      }),
      { skipBookProgressSync: true }
    );
  });

  it('skips creating ReadingLog entries when ebookAutoLogSessions is false', async () => {
    ebookAutoLogSessionsSignal.set(false);
    service.startSession('book-1', 10);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(25);

    const summary = await service.stopSession();
    expect(summary).toBeNull();
    expect(readingLogServiceMock.add).not.toHaveBeenCalled();
    expect(readingLogServiceMock.update).not.toHaveBeenCalled();
  });

  it('logs pages with 0 timeSpentMinutes when trackReadingTime is disabled', async () => {
    trackReadingTimeSignal.set(false);
    service.startSession('book-1', 10);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(18);

    const summary = await service.stopSession();
    expect(summary).toEqual({ pagesRead: 8, timeSpentMinutes: 0 });
    expect(readingLogServiceMock.add).toHaveBeenCalledWith(
      expect.objectContaining({
        pagesRead: 8,
        timeSpentMinutes: 0,
      }),
      { skipBookProgressSync: true }
    );
  });

  it('flushes active session progress immediately on pagehide', async () => {
    service.startSession('book-1', 10);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(22);

    window.dispatchEvent(new Event('pagehide'));
    await service.flushSession();

    expect(readingLogServiceMock.add).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: 'book-1',
        pagesRead: 12,
        timeSpentMinutes: 2,
      }),
      { skipBookProgressSync: true }
    );
  });

  it('re-anchors baseline page on initial relocation without logging phantom jump pages', async () => {
    service.startSession('book-1', 0);
    service.syncBaselinePage(160);
    vi.advanceTimersByTime(120_000);
    service.updateCurrentPage(172);

    const summary = await service.stopSession();
    expect(summary).toEqual({ pagesRead: 12, timeSpentMinutes: 2 });
    expect(readingLogServiceMock.add).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: 'book-1',
        pagesRead: 12,
      }),
      { skipBookProgressSync: true }
    );
  });
});
