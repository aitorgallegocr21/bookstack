import { describe, expect, it } from 'vitest';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { buildHybridReadingEntries, MAX_INFERRED_SPAN_DAYS } from './hybrid-distribution.utils';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'b1',
    title: 'Test Book',
    author: 'Author',
    totalPages: 300,
    currentPage: 300,
    status: 'completed',
    format: 'physical',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-01-10T10:00:00Z',
    ...overrides,
  };
}

function makeLog(overrides: Partial<ReadingLog> = {}): ReadingLog {
  return {
    id: 'l1',
    bookId: 'b1',
    date: '2026-01-02',
    pagesRead: 50,
    createdAt: '2026-01-02T20:00:00Z',
    ...overrides,
  };
}

describe('hybrid-distribution.utils', () => {
  const refDate = new Date('2026-11-15T12:00:00');

  it('uses exact ReadingLogs with no inferred entries for fully logged books', () => {
    const book = makeBook({
      id: 'b1',
      totalPages: 100,
      currentPage: 100,
      startDate: '2026-03-01',
      endDate: '2026-03-05',
    });
    const logs = [
      makeLog({ id: 'l1', bookId: 'b1', date: '2026-03-01', pagesRead: 40 }),
      makeLog({ id: 'l2', bookId: 'b1', date: '2026-03-05', pagesRead: 60 }),
    ];

    const result = buildHybridReadingEntries([book], logs, refDate);
    expect(result.entries).toHaveLength(2);
    expect(result.entries.every((e) => !e.isInferred && e.countsAsSession)).toBe(true);
    expect(result.entries.reduce((sum, e) => sum + e.pages, 0)).toBe(100);
  });

  it('distributes pages uniformly across all span days for unlogged completed books', () => {
    const book = makeBook({
      id: 'b1',
      totalPages: 100,
      currentPage: 0,
      status: 'completed',
      startDate: '2026-04-01',
      endDate: '2026-04-03',
    });

    const result = buildHybridReadingEntries([book], [], refDate);
    expect(result.entries).toHaveLength(3);
    expect(result.entries.map((e) => e.date)).toEqual(['2026-04-01', '2026-04-02', '2026-04-03']);
    expect(result.entries.reduce((sum, e) => sum + e.pages, 0)).toBe(100);
    expect(result.entries.every((e) => e.isInferred && e.countsAsSession && e.pages >= 33)).toBe(
      true
    );
  });

  it('distributes only remaining pages across unlogged days for partially logged books', () => {
    const book = makeBook({
      id: 'b1',
      totalPages: 200,
      currentPage: 200,
      status: 'completed',
      startDate: '2026-05-01',
      endDate: '2026-05-05',
    });
    const logs = [
      makeLog({ id: 'l1', bookId: 'b1', date: '2026-05-01', pagesRead: 50 }),
      makeLog({ id: 'l2', bookId: 'b1', date: '2026-05-03', pagesRead: 50 }),
    ];

    const result = buildHybridReadingEntries([book], logs, refDate);
    const explicit = result.entries.filter((e) => !e.isInferred);
    const inferred = result.entries.filter((e) => e.isInferred);

    expect(explicit).toHaveLength(2);
    expect(inferred).toHaveLength(3);
    expect(inferred.map((e) => e.date)).toEqual(['2026-05-02', '2026-05-04', '2026-05-05']);
    expect(inferred.reduce((sum, e) => sum + e.pages, 0)).toBe(100);
    expect(result.entries.reduce((sum, e) => sum + e.pages, 0)).toBe(200);
    expect(inferred.every((e) => e.countsAsSession)).toBe(true);
  });

  it('does not double-count a session when all span days already have logs', () => {
    const book = makeBook({
      id: 'b1',
      totalPages: 120,
      currentPage: 120,
      startDate: '2026-06-01',
      endDate: '2026-06-02',
    });
    const logs = [
      makeLog({ id: 'l1', bookId: 'b1', date: '2026-06-01', pagesRead: 30 }),
      makeLog({ id: 'l2', bookId: 'b1', date: '2026-06-02', pagesRead: 40 }),
    ];

    const result = buildHybridReadingEntries([book], logs, refDate);
    const inferred = result.entries.filter((e) => e.isInferred);
    expect(inferred).toHaveLength(1);
    expect(inferred[0]).toMatchObject({
      date: '2026-06-02',
      pages: 50,
      isInferred: true,
      countsAsSession: false,
    });
    expect(result.entries.reduce((sum, e) => sum + e.pages, 0)).toBe(120);
  });

  it('assigns 1 page to evenly spaced days without 0-page phantom sessions when span exceeds pages', () => {
    const book = makeBook({
      id: 'b1',
      totalPages: 3,
      currentPage: 3,
      startDate: '2026-07-01',
      endDate: '2026-07-10',
    });

    const result = buildHybridReadingEntries([book], [], refDate);
    expect(result.entries).toHaveLength(3);
    expect(result.entries.every((e) => e.pages === 1 && e.isInferred && e.countsAsSession)).toBe(
      true
    );
  });

  it('ignores pending books with 0 currentPage and caps inferred spans to MAX_INFERRED_SPAN_DAYS', () => {
    const pendingBook = makeBook({
      id: 'pending-1',
      status: 'pending',
      currentPage: 0,
      totalPages: 400,
    });
    const longSpanBook = makeBook({
      id: 'long-1',
      status: 'completed',
      totalPages: 500,
      currentPage: 500,
      startDate: '2023-01-01',
      endDate: '2026-01-10',
    });

    const result = buildHybridReadingEntries([pendingBook, longSpanBook], [], refDate);
    expect(result.entries.filter((e) => e.bookId === 'pending-1')).toHaveLength(0);
    const longEntries = result.entries.filter((e) => e.bookId === 'long-1');
    expect(longEntries).toHaveLength(MAX_INFERRED_SPAN_DAYS);
    expect(longEntries.reduce((sum, e) => sum + e.pages, 0)).toBe(500);
  });
});
