import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { SeriesMetadata } from '@domain/series/models/series.model';
import {
  analyzeImportFileContent,
  mergeReadingAnnotations,
  mergeSnapshotBooksNonDestructive,
  mergeSnapshotSeriesMetadataNonDestructive,
} from './backup-merge.utils';

function makeAnnotation(overrides: Partial<ReadingAnnotation> = {}): ReadingAnnotation {
  return {
    id: 'ann-1',
    bookId: 'book-1',
    type: 'quote',
    content: 'Default quote content',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('mergeReadingAnnotations', () => {
  it('deduplicates by id keeping the record with the newest updatedAt', () => {
    const existing = [
      makeAnnotation({
        id: 'ann-1',
        bookId: 'book-1',
        content: 'Older local quote',
        updatedAt: '2026-02-01T10:00:00.000Z',
      }),
      makeAnnotation({
        id: 'ann-2',
        bookId: 'book-1',
        content: 'Newer local note',
        type: 'note',
        updatedAt: '2026-04-01T10:00:00.000Z',
      }),
    ];
    const incoming = [
      makeAnnotation({
        id: 'ann-1',
        bookId: 'book-1',
        content: 'Newer incoming quote',
        updatedAt: '2026-03-01T10:00:00.000Z',
      }),
      makeAnnotation({
        id: 'ann-2',
        bookId: 'book-1',
        content: 'Stale incoming note',
        type: 'note',
        updatedAt: '2026-01-15T10:00:00.000Z',
      }),
    ];

    const merged = mergeReadingAnnotations(existing, incoming, new Set(['book-1']), new Map());

    expect(merged).toHaveLength(2);
    expect(merged.find((item) => item.id === 'ann-1')?.content).toBe('Newer incoming quote');
    expect(merged.find((item) => item.id === 'ann-2')?.content).toBe('Newer local note');
  });

  it('remaps bookId for matched duplicate books and filters out orphan annotations', () => {
    const incoming = [
      makeAnnotation({ id: 'ann-remapped', bookId: 'incoming-book-id' }),
      makeAnnotation({ id: 'ann-orphan', bookId: 'non-existent-book' }),
    ];

    const merged = mergeReadingAnnotations(
      [],
      incoming,
      new Set(['preserved-book-id']),
      new Map([['incoming-book-id', 'preserved-book-id']])
    );

    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe('ann-remapped');
    expect(merged[0].bookId).toBe('preserved-book-id');
  });
});

describe('entity share snapshot import & non-destructive merge', () => {
  it('auto-detects pawlum-book-share and deduplicates by ISBN', () => {
    const existingBook: Book = {
      id: 'local-1',
      title: 'Dune (Edición Coleccionista)',
      author: 'Frank Herbert',
      isbn: '9780140449136',
      totalPages: 688,
      currentPage: 300,
      status: 'reading',
      rating: 5,
      notes: 'Keep my private note',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const rawSnapshot = JSON.stringify({
      type: 'pawlum-book-share',
      version: 1,
      exportedAt: '2026-12-19T00:00:00.000Z',
      book: {
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '978-0-14-044913-6',
        publisher: 'Chilton Books',
        publicationYear: 1965,
        totalPages: 688,
        synopsis: 'Shared synopsis.',
      },
    });

    const preview = analyzeImportFileContent('pawlum-book-dune.json', rawSnapshot, [existingBook]);
    expect(preview.detectedSourcePreset).toBe('pawlum-book-share');
    expect(preview.validBooks).toHaveLength(1);
    expect(preview.duplicateBooksCount).toBe(1);
    expect(preview.newBooksCount).toBe(0);

    const merged = mergeSnapshotBooksNonDestructive([existingBook], preview.validBooks);
    expect(merged).toHaveLength(1);
    expect(merged[0].status).toBe('reading');
    expect(merged[0].currentPage).toBe(300);
    expect(merged[0].notes).toBe('Keep my private note');
    expect(merged[0].publisher).toBe('Chilton Books');
    expect(merged[0].synopsis).toBe('Shared synopsis.');
  });

  it('auto-detects pawlum-saga-share and preserves personal series notes', () => {
    const existingSeries: SeriesMetadata = {
      id: 'series-local',
      normalizedKey: 'mistborn',
      name: 'Mistborn',
      notes: 'My private saga notes',
      userStatus: 'active',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const rawSaga = JSON.stringify({
      type: 'pawlum-saga-share',
      version: 1,
      exportedAt: '2026-12-19T00:00:00.000Z',
      saga: {
        name: 'Mistborn',
        authors: ['Brandon Sanderson'],
        expectedVolumes: 7,
        publicationStatus: 'ongoing',
        description: 'Allomancy saga.',
      },
      volumes: [{ title: 'The Final Empire', author: 'Brandon Sanderson', totalPages: 541 }],
    });

    const preview = analyzeImportFileContent('pawlum-saga-mistborn.json', rawSaga, []);
    expect(preview.detectedSourcePreset).toBe('pawlum-saga-share');
    expect(preview.validBooks).toHaveLength(1);
    expect(preview.validSeriesMetadata).toHaveLength(1);

    const mergedSeries = mergeSnapshotSeriesMetadataNonDestructive(
      [existingSeries],
      preview.validSeriesMetadata
    );
    expect(mergedSeries).toHaveLength(1);
    expect(mergedSeries[0].notes).toBe('My private saga notes');
    expect(mergedSeries[0].expectedVolumes).toBe(7);
    expect(mergedSeries[0].description).toBe('Allomancy saga.');
  });
});
