import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { HybridDataset } from './analytics-period.utils';
import { getAnalyticsDrilldownItems } from './analytics-drilldown.utils';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: overrides.id ?? 'b1',
    title: overrides.title ?? 'Book One',
    author: overrides.author ?? 'Author A',
    status: overrides.status ?? 'reading',
    totalPages: overrides.totalPages ?? 300,
    currentPage: overrides.currentPage ?? 100,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function makeDataset(overrides: Partial<HybridDataset> = {}): HybridDataset {
  return {
    allBooks: [],
    allLogs: [],
    parsedLogs: [],
    allHybridEntries: [],
    allCompletedBooks: [],
    streakInfo: {
      currentStreak: 0,
      longestStreak: 0,
      hasReadToday: false,
      weeklyActivity: [],
    },
    periodEntries: [],
    periodLogs: [],
    completedBooksInPeriod: [],
    periodBooks: [],
    pagesByBookInPeriod: new Map(),
    effectiveSpanDays: 30,
    ...overrides,
  };
}

describe('getAnalyticsDrilldownItems', () => {
  it('computes exact per-book pages, minutes, estimated flag, and saga on a multi-book heatmap date', () => {
    const book1 = makeBook({
      id: 'b1',
      title: 'Explicit Book',
      series: { id: 'saga-1', name: 'Cosmere', volumeNumber: 1 },
    });
    const book2 = makeBook({
      id: 'b2',
      title: 'Estimated Book',
    });
    const book3 = makeBook({
      id: 'b3',
      title: 'Other Day Book',
    });

    const dataset = makeDataset({
      allBooks: [book1, book2, book3],
      periodBooks: [book1, book2, book3],
      periodEntries: [
        {
          bookId: 'b1',
          date: '2026-03-10',
          monthKey: '2026-03',
          year: 2026,
          pages: 25,
          isInferred: false,
          countsAsSession: true,
        },
        {
          bookId: 'b2',
          date: '2026-03-10',
          monthKey: '2026-03',
          year: 2026,
          pages: 60,
          isInferred: true,
          countsAsSession: false,
        },
        {
          bookId: 'b3',
          date: '2026-03-11',
          monthKey: '2026-03',
          year: 2026,
          pages: 40,
          isInferred: false,
          countsAsSession: true,
        },
      ],
      periodLogs: [
        {
          log: {
            id: 'log-1',
            bookId: 'b1',
            date: '2026-03-10',
            pagesRead: 25,
            timeSpentMinutes: 35,
            createdAt: '2026-03-10T20:00:00.000Z',
          },
          isoDate: '2026-03-10',
          monthKey: '2026-03',
          year: 2026,
        },
      ],
    });

    const items = getAnalyticsDrilldownItems(
      { kind: 'date', date: '2026-03-10' },
      dataset,
      new Date(2026, 2, 15)
    );

    expect(items).toHaveLength(2);
    // Sorted descending by pages read on that day
    expect(items[0].book.id).toBe('b2');
    expect(items[0].pagesInContext).toBe(60);
    expect(items[0].isEstimated).toBe(true);
    expect(items[0].minutesInContext).toBeUndefined();

    expect(items[1].book.id).toBe('b1');
    expect(items[1].pagesInContext).toBe(25);
    expect(items[1].minutesInContext).toBe(35);
    expect(items[1].isEstimated).toBeUndefined();
    expect(items[1].sagaId).toBe('saga-1');
    expect(items[1].sagaName).toBe('Cosmere');
  });

  it('enriches genre drill-down items with period pages and saga metadata', () => {
    const book = makeBook({
      id: 'b1',
      genre: ['Fantasy'],
      series: { id: 'saga-2', name: 'Mistborn', volumeNumber: 1 },
    });
    const dataset = makeDataset({
      allBooks: [book],
      periodBooks: [book],
      pagesByBookInPeriod: new Map([['b1', 180]]),
    });

    const items = getAnalyticsDrilldownItems(
      { kind: 'genre', genre: 'Fantasy' },
      dataset,
      new Date(2026, 2, 15)
    );

    expect(items).toHaveLength(1);
    expect(items[0].pagesInContext).toBe(180);
    expect(items[0].sagaId).toBe('saga-2');
    expect(items[0].sagaName).toBe('Mistborn');
  });
});
