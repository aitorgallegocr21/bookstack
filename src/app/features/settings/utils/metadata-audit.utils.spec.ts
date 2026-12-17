import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { computeMissingCoverSummary } from './cover-enrichment-merge.utils';
import {
  buildLegacyNotesMigrationUpdates,
  buildMissingFieldAuditItems,
  detectLegacyNotesCandidates,
} from './metadata-audit.utils';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: overrides.id ?? 'b-1',
    title: overrides.title ?? 'Sample Book',
    author: overrides.author ?? 'Sample Author',
    status: overrides.status ?? 'pending',
    currentPage: overrides.currentPage ?? 0,
    totalPages: overrides.totalPages ?? 300,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('metadata-audit.utils', () => {
  describe('buildMissingFieldAuditItems', () => {
    it('computes single-pass missing counts and excludes zero-count fields', () => {
      const books = [
        makeBook({
          id: 'complete',
          coverUrl: 'https://example.com/c.jpg',
          totalPages: 250,
          publicationYear: 2020,
          publisher: 'Editorial',
          isbn: '9780140449136',
          synopsis: 'Existing synopsis',
          genre: ['Fantasy'],
        }),
        makeBook({
          id: 'incomplete',
          coverUrl: '',
          totalPages: 0,
          publicationYear: undefined,
          publisher: '',
          isbn: '',
          synopsis: '   ',
          genre: [],
        }),
      ];

      const summary = computeMissingCoverSummary(books);
      const items = buildMissingFieldAuditItems(summary);

      expect(items).toEqual([
        { field: 'synopsis', count: 1 },
        { field: 'cover', count: 1 },
        { field: 'genre', count: 1 },
        { field: 'isbn', count: 1 },
        { field: 'publisher', count: 1 },
        { field: 'publicationYear', count: 1 },
        { field: 'totalPages', count: 1 },
      ]);
    });

    it('returns an empty array when all library books have complete metadata', () => {
      const summary = computeMissingCoverSummary([
        makeBook({
          coverUrl: 'idb-cover:b-1',
          totalPages: 200,
          publicationYear: 2022,
          publisher: 'Editorial',
          isbn: '9780140449136',
          synopsis: 'Full synopsis',
          genre: ['Sci-Fi'],
        }),
      ]);

      expect(buildMissingFieldAuditItems(summary)).toEqual([]);
    });
  });

  describe('detectLegacyNotesCandidates', () => {
    it('detects only books with non-empty notes and empty synopsis', () => {
      const candidate = makeBook({
        id: 'candidate',
        notes: '  A gripping saga about storms.  ',
        synopsis: undefined,
      });
      const whitespaceSynopsis = makeBook({
        id: 'whitespace-synopsis',
        notes: 'Old blurb',
        synopsis: '   ',
      });
      const alreadyHasSynopsis = makeBook({
        id: 'has-synopsis',
        notes: 'Personal thoughts',
        synopsis: 'Official blurb',
      });
      const emptyNotes = makeBook({
        id: 'empty-notes',
        notes: '   ',
        synopsis: '',
      });

      const result = detectLegacyNotesCandidates([
        candidate,
        whitespaceSynopsis,
        alreadyHasSynopsis,
        emptyNotes,
      ]);

      expect(result.map((b) => b.id)).toEqual(['candidate', 'whitespace-synopsis']);
    });
  });

  describe('buildLegacyNotesMigrationUpdates', () => {
    const books = [
      makeBook({ id: 'b1', notes: '  First blurb  ', synopsis: undefined }),
      makeBook({ id: 'b2', notes: 'Second blurb', synopsis: '' }),
      makeBook({ id: 'b3', notes: 'Already has synopsis', synopsis: 'Keep me' }),
    ];

    it('copies trimmed notes into synopsis while preserving notes in copy mode', () => {
      const updates = buildLegacyNotesMigrationUpdates(
        books,
        new Set(['b1', 'b3']),
        'copy',
        '2026-06-01T10:00:00.000Z'
      );

      expect(updates).toHaveLength(1);
      expect(updates[0]).toMatchObject({
        id: 'b1',
        synopsis: 'First blurb',
        notes: '  First blurb  ',
        updatedAt: '2026-06-01T10:00:00.000Z',
      });
    });

    it('moves trimmed notes into synopsis and clears notes in move mode', () => {
      const updates = buildLegacyNotesMigrationUpdates(
        books,
        new Set(['b1', 'b2']),
        'move',
        '2026-06-01T10:00:00.000Z'
      );

      expect(updates).toHaveLength(2);
      expect(updates[0]).toMatchObject({
        id: 'b1',
        synopsis: 'First blurb',
        notes: undefined,
      });
      expect(updates[1]).toMatchObject({
        id: 'b2',
        synopsis: 'Second blurb',
        notes: undefined,
      });
    });
  });
});
