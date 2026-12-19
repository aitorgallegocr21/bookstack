import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { SagaAggregation } from '@domain/series/models/series.model';
import {
  buildBookShareSnapshot,
  buildEntityShareSnapshotFilename,
  buildSagaShareSnapshot,
  isEntityShareSnapshotPayload,
  parseEntityShareSnapshot,
} from './entity-share-snapshot.schema';

const SAMPLE_BOOK: Book = {
  id: 'book-1',
  isbn: '978-0-14-044913-6',
  title: 'Dune',
  author: 'Frank Herbert',
  publisher: 'Chilton Books',
  publicationYear: 1965,
  totalPages: 688,
  currentPage: 420,
  status: 'reading',
  rating: 5,
  genre: ['Sci-Fi', 'Classic'],
  shelves: ['Favorites'],
  synopsis: 'Desert planet politics and prophecy.',
  notes: 'PRIVATE NOTE SHOULD NOT LEAK',
  loan: {
    borrower: 'Secret Friend',
    lentDate: '2026-01-10',
    notes: 'Return soon',
  },
  coverUrl: 'idb-cover://book-1',
  ebook: {
    fileName: 'dune.epub',
    format: 'epub',
    sizeBytes: 1024,
    uploadedAt: '2026-01-01T00:00:00.000Z',
    lastCfi: 'epubcfi(/6/4)',
    bookmarks: [
      {
        id: 'bm-1',
        cfi: 'epubcfi(/6/8)',
        label: 'Chapter 1',
        createdAt: '2026-01-02T00:00:00.000Z',
      },
    ],
    pageAnchors: [
      {
        fraction: 0.5,
        physicalPage: 344,
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ],
  },
  readHistory: [{ id: 'rh-1', finishDate: '2025-12-01', rating: 5, notes: 'Private reread' }],
  startDate: '2026-01-02',
  endDate: undefined,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-05T00:00:00.000Z',
};

const SAMPLE_SAGA: SagaAggregation = {
  id: 'saga-dune',
  normalizedKey: 'dune',
  name: 'Dune Chronicles',
  authors: ['Frank Herbert'],
  books: [SAMPLE_BOOK],
  timelineSlots: [],
  metadata: {
    id: 'series-dune',
    normalizedKey: 'dune',
    name: 'Dune Chronicles',
    expectedVolumes: 6,
    publicationStatus: 'completed',
    userStatus: 'active',
    description: 'Epic sci-fi saga set on Arrakis.',
    notes: 'PRIVATE SAGA NOTE',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-05T00:00:00.000Z',
  },
  ownedCount: 1,
  expectedVolumes: 6,
  totalTargetVolumes: 6,
  completedCount: 0,
  readingCount: 1,
  pendingCount: 0,
  abandonedCount: 0,
  discardedCount: 0,
  isDropped: false,
  missingVolumes: [2, 3, 4, 5, 6],
  totalPages: 688,
  readPages: 420,
  progressPercent: 61,
  averageRating: 5,
  totalReadingMinutes: 120,
  nextBookToRead: null,
  statusCategory: 'reading',
  bentoScale: 'medium',
  lastActivityAt: '2026-01-05T00:00:00.000Z',
};

describe('entity-share-snapshot.schema', () => {
  it('builds a book snapshot stripping private fields and local cover URLs', () => {
    const snapshot = buildBookShareSnapshot(SAMPLE_BOOK, '2026-12-19T00:00:00.000Z');
    const serialized = JSON.stringify(snapshot);

    expect(snapshot.type).toBe('pawlum-book-share');
    expect(snapshot.version).toBe(1);
    expect(snapshot.book.title).toBe('Dune');
    expect(snapshot.book.coverUrl).toBeUndefined();
    expect(serialized).not.toContain('PRIVATE NOTE');
    expect(serialized).not.toContain('Secret Friend');
    expect(serialized).not.toContain('epubcfi');
    expect(serialized).not.toContain('Private reread');
    expect(serialized).not.toContain('currentPage');
    expect(serialized).not.toContain('pageAnchors');
    expect(parseEntityShareSnapshot(snapshot).success).toBe(true);
  });

  it('builds a saga snapshot stripping private saga and volume fields', () => {
    const snapshot = buildSagaShareSnapshot(SAMPLE_SAGA, '2026-12-19T00:00:00.000Z');
    const serialized = JSON.stringify(snapshot);

    expect(snapshot.type).toBe('pawlum-saga-share');
    expect(snapshot.saga.name).toBe('Dune Chronicles');
    expect(snapshot.saga.expectedVolumes).toBe(6);
    expect(snapshot.volumes).toHaveLength(1);
    expect(serialized).not.toContain('PRIVATE SAGA NOTE');
    expect(serialized).not.toContain('PRIVATE NOTE');
    expect(serialized).not.toContain('epubcfi');
    expect(parseEntityShareSnapshot(snapshot).success).toBe(true);
  });

  it('rejects malformed payloads and non-http coverUrl', () => {
    expect(isEntityShareSnapshotPayload({ type: 'pawlum-book-share' })).toBe(true);
    expect(isEntityShareSnapshotPayload({ schemaVersion: 1 })).toBe(false);

    const badCover = parseEntityShareSnapshot({
      type: 'pawlum-book-share',
      version: 1,
      exportedAt: '2026-12-19T00:00:00.000Z',
      book: {
        title: 'Dune',
        author: 'Frank Herbert',
        coverUrl: 'idb-cover://book-1',
      },
    });
    expect(badCover.success).toBe(false);

    const wrongVersion = parseEntityShareSnapshot({
      type: 'pawlum-saga-share',
      version: 2,
      exportedAt: '2026-12-19T00:00:00.000Z',
      saga: { name: 'Dune', authors: ['Frank Herbert'] },
      volumes: [],
    });
    expect(wrongVersion.success).toBe(false);
  });

  it('builds slugged snapshot filenames', () => {
    expect(buildEntityShareSnapshotFilename('book', 'El Señor de los Anillos')).toBe(
      'pawlum-book-el-senor-de-los-anillos.json'
    );
    expect(buildEntityShareSnapshotFilename('saga', 'Nacidos de la Bruma')).toBe(
      'pawlum-saga-nacidos-de-la-bruma.json'
    );
  });
});
