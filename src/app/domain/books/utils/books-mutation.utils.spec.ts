import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import {
  buildLoanUpdate,
  buildReadHistoryEntryRemoval,
  buildReadHistoryEntryUpdate,
  buildReadingDeltaUpdate,
  buildRereadBookUpdate,
  buildReturnBookUpdate,
  buildShelfRemovalBatch,
  buildShelfRenameBatch,
  syncUpdatedBookEbookProgress,
} from './books-mutation.utils';

function createBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book-1',
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'reading',
    currentPage: 50,
    totalPages: 200,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('books-mutation.utils', () => {
  it('buildShelfRenameBatch renames and merges shelves cleanly', () => {
    const books = [
      createBook({ id: 'b1', shelves: ['Sci-Fi', 'Favorites'] }),
      createBook({ id: 'b2', shelves: ['Fantasy'] }),
    ];
    const result = buildShelfRenameBatch(books, 'sci-fi', 'Favorites', '2026-05-01T00:00:00.000Z');
    expect(result.beforeBooks).toHaveLength(1);
    expect(result.afterBooks[0].shelves).toEqual(['Favorites']);
    expect(result.afterBooks[0].updatedAt).toBe('2026-05-01T00:00:00.000Z');
  });

  it('buildShelfRemovalBatch strips target shelf without deleting books', () => {
    const books = [
      createBook({ id: 'b1', shelves: ['TBR'] }),
      createBook({ id: 'b2', shelves: ['TBR', 'Classics'] }),
    ];
    const result = buildShelfRemovalBatch(books, 'tbr', '2026-05-01T00:00:00.000Z');
    expect(result.afterBooks).toHaveLength(2);
    expect(result.afterBooks[0].shelves).toBeUndefined();
    expect(result.afterBooks[1].shelves).toEqual(['Classics']);
  });

  it('buildReadingDeltaUpdate advances pages and transitions status to completed', () => {
    const book = createBook({ currentPage: 190, totalPages: 200, status: 'reading' });
    const updated = buildReadingDeltaUpdate(book, 25, '2026-05-01T00:00:00.000Z', '2026-05-01');
    expect(updated?.currentPage).toBe(200);
    expect(updated?.status).toBe('completed');
    expect(updated?.endDate).toBe('2026-05-01');
    expect(buildReadingDeltaUpdate(book, 0)).toBeNull();
  });

  it('buildRereadBookUpdate archives completed session and resets progress', () => {
    const completed = createBook({
      status: 'completed',
      currentPage: 200,
      startDate: '2026-01-10',
      endDate: '2026-02-01',
      rating: 5,
    });
    const updated = buildRereadBookUpdate(
      completed,
      'session-1',
      '2026-05-01T00:00:00.000Z',
      '2026-05-01'
    );
    expect(updated?.status).toBe('reading');
    expect(updated?.currentPage).toBe(0);
    expect(updated?.endDate).toBeUndefined();
    expect(updated?.readHistory?.[0]).toEqual({
      id: 'session-1',
      startDate: '2026-01-10',
      finishDate: '2026-02-01',
      rating: 5,
    });
    expect(buildRereadBookUpdate(createBook({ status: 'reading' }))).toBeNull();
  });

  it('updates and removes read history entries', () => {
    const book = createBook({
      readHistory: [{ id: 'h1', finishDate: '2026-01-20', rating: 4 }],
    });
    const edited = buildReadHistoryEntryUpdate(
      book,
      { id: 'h1', finishDate: '2026-01-22', rating: 5 },
      '2026-05-01T00:00:00.000Z'
    );
    expect(edited?.readHistory?.[0].rating).toBe(5);
    const removed = buildReadHistoryEntryRemoval(book, 'h1', '2026-05-01T00:00:00.000Z');
    expect(removed?.readHistory).toBeUndefined();
    expect(buildReadHistoryEntryRemoval(book, 'missing')).toBeNull();
  });

  it('builds loan and return updates with trimmed bounded fields', () => {
    const book = createBook();
    const lent = buildLoanUpdate(
      book,
      { borrower: '  Ana  ', lentDate: ' 2026-05-01 ', notes: '  Handle with care ' },
      '2026-05-01T00:00:00.000Z'
    );
    expect(lent?.loan).toEqual({
      borrower: 'Ana',
      lentDate: '2026-05-01',
      notes: 'Handle with care',
    });
    expect(buildLoanUpdate(book, { borrower: '   ', lentDate: '2026-05-01' })).toBeNull();
    expect(buildReturnBookUpdate(book)).toBeNull();
    expect(buildReturnBookUpdate(lent as Book)?.loan).toBeUndefined();
  });

  it('syncUpdatedBookEbookProgress skips sync for reader/undo sources', () => {
    const prev = createBook({ currentPage: 10 });
    const next = createBook({
      currentPage: 100,
      ebook: {
        format: 'epub',
        fileName: 'dune.epub',
        sizeBytes: 1024,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        progressFraction: 0.05,
      },
    });
    expect(syncUpdatedBookEbookProgress(prev, next, 'reader')).toBe(next);
    expect(syncUpdatedBookEbookProgress(prev, next, 'undo')).toBe(next);
    const synced = syncUpdatedBookEbookProgress(prev, next, 'manual');
    expect(synced.ebook?.progressFraction).toBe(0.5);
  });
});
