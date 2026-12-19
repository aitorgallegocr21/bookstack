import { describe, expect, it } from 'vitest';
import type { Book } from '@domain/books/models/book.model';
import {
  buildBulkGenreUpdates,
  buildBulkSagaUpdates,
  buildBulkShelfUpdates,
  buildBulkStatusUpdates,
} from './books-bulk.utils';

const NOW = '2026-06-01T12:00:00.000Z';

const BOOKS: Book[] = [
  {
    id: '1',
    title: 'A',
    author: 'Auth',
    totalPages: 200,
    currentPage: 50,
    status: 'reading',
    genre: ['Fantasy'],
    shelves: ['Favorites'],
    series: { id: 'old', name: 'Old', volumeNumber: 2 },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: '2',
    title: 'B',
    author: 'Auth',
    totalPages: 100,
    currentPage: 10,
    status: 'reading',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

describe('books-bulk.utils', () => {
  it('updates status and advances currentPage when marked completed', () => {
    const res = buildBulkStatusUpdates(BOOKS, new Set(['1']), 'completed', NOW);
    expect(res).toHaveLength(1);
    expect(res[0].status).toBe('completed');
    expect(res[0].currentPage).toBe(200);
  });

  it('adds genre case-insensitively without duplicates', () => {
    const res = buildBulkGenreUpdates(BOOKS, new Set(['1', '2']), 'fantasy', NOW);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('2');
    expect(res[0].genre).toEqual(['fantasy']);
  });

  it('adds shelf respecting duplicates and max limit', () => {
    const res = buildBulkShelfUpdates(BOOKS, new Set(['1', '2']), 'Favorites', NOW, 20);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('2');
    expect(res[0].shelves).toEqual(['Favorites']);
  });

  it('assigns and clears series preserving volume number', () => {
    const assigned = buildBulkSagaUpdates(
      BOOKS,
      new Set(['1']),
      'Stormlight Archive',
      [{ id: 'sa', name: 'Stormlight Archive' }],
      NOW
    );
    expect(assigned[0].series).toEqual({
      id: 'sa',
      name: 'Stormlight Archive',
      volumeNumber: 2,
    });

    const cleared = buildBulkSagaUpdates(BOOKS, new Set(['1']), null, [], NOW);
    expect(cleared[0].series).toBeUndefined();
    expect(cleared[0].seriesInfo).toBeUndefined();
  });
});
