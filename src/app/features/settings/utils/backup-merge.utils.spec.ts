import { describe, expect, it } from 'vitest';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { mergeReadingAnnotations } from './backup-merge.utils';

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
