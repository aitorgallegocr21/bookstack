import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { SeriesMetadata } from '@domain/series/models/series.model';
import { buildSagaAggregations } from '@domain/series/utils/series-aggregation.utils';
import { matchesSagaStatusFilter } from '@domain/series/utils/series.utils';

function createBook(overrides: Partial<Book> = {}): Book {
  return {
    id: overrides.id ?? 'book-1',
    title: overrides.title ?? 'Book Title',
    author: overrides.author ?? 'Author Name',
    totalPages: overrides.totalPages ?? 300,
    currentPage: overrides.currentPage ?? 0,
    status: overrides.status ?? 'pending',
    format: overrides.format ?? 'physical',
    createdAt: overrides.createdAt ?? '2026-01-01T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function createMetadata(overrides: Partial<SeriesMetadata> = {}): SeriesMetadata {
  return {
    id: overrides.id ?? 'series-1',
    normalizedKey: overrides.normalizedKey ?? 'stormlight',
    name: overrides.name ?? 'Stormlight',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('series-aggregation.utils', () => {
  it('sets statusCategory to dropped, suppresses nextBookToRead, and excludes from has-gaps when userStatus is dropped', () => {
    const books: Book[] = [
      createBook({
        id: 'b1',
        status: 'completed',
        currentPage: 400,
        totalPages: 400,
        rating: 8,
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 1 },
      }),
      createBook({
        id: 'b2',
        status: 'abandoned',
        currentPage: 120,
        totalPages: 500,
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 2 },
      }),
      createBook({
        id: 'b3',
        status: 'discarded',
        currentPage: 0,
        totalPages: 450,
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 4 },
      }),
    ];

    const metadata = [createMetadata({ userStatus: 'dropped', expectedVolumes: 5 })];
    const [saga] = buildSagaAggregations(books, metadata, []);

    expect(saga.isDropped).toBe(true);
    expect(saga.statusCategory).toBe('dropped');
    expect(saga.nextBookToRead).toBeNull();
    expect(saga.completedCount).toBe(1);
    expect(saga.abandonedCount).toBe(1);
    expect(saga.discardedCount).toBe(1);
    expect(saga.readPages).toBe(520);
    expect(saga.averageRating).toBe(8);

    expect(matchesSagaStatusFilter(saga, 'dropped')).toBe(true);
    expect(matchesSagaStatusFilter(saga, 'has-gaps')).toBe(false);
    expect(matchesSagaStatusFilter(saga, 'reading')).toBe(false);
    expect(matchesSagaStatusFilter(saga, 'pending')).toBe(false);
  });

  it('skips individual discarded volumes when computing nextBookToRead on active sagas', () => {
    const books: Book[] = [
      createBook({
        id: 'b1',
        status: 'completed',
        currentPage: 300,
        totalPages: 300,
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 1 },
      }),
      createBook({
        id: 'b2',
        title: 'Skipped Spin-off',
        status: 'discarded',
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 2 },
      }),
      createBook({
        id: 'b3',
        title: 'Next Real Volume',
        status: 'pending',
        series: { id: 'series-1', name: 'Stormlight', volumeNumber: 3 },
      }),
    ];

    const [saga] = buildSagaAggregations(books, [createMetadata({ userStatus: 'active' })], []);

    expect(saga.isDropped).toBe(false);
    expect(saga.discardedCount).toBe(1);
    expect(saga.nextBookToRead?.id).toBe('b3');
  });
});
