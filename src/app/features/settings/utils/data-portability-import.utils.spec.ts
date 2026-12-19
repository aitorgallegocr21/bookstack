import { describe, expect, it } from 'vitest';
import { Book, DEFAULT_READING_GOALS } from '@domain/books/models/book.model';
import { ImportPreviewSummary } from '../models/data-portability.model';
import {
  assertBackupSizeWithinLimit,
  buildImportExecutionResult,
  resolveImportedCollections,
} from './data-portability-import.utils';
import { DataSnapshot } from './data-portability-stores.utils';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book-1',
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'reading',
    currentPage: 100,
    totalPages: 500,
    format: 'paperback',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function makeSnapshot(books: Book[] = []): DataSnapshot {
  return {
    books,
    readingLogs: [],
    annotations: [],
    seriesMetadata: [],
    readingGoals: { ...DEFAULT_READING_GOALS },
    preferences: {},
  };
}

function makePreview(overrides: Partial<ImportPreviewSummary> = {}): ImportPreviewSummary {
  return {
    format: 'json',
    fileName: 'backup.json',
    validBooks: [],
    validReadingLogs: [],
    validAnnotations: [],
    validSeriesMetadata: [],
    readingGoals: null,
    preferences: null,
    hasPreferences: false,
    invalidBooksCount: 0,
    invalidLogsCount: 0,
    invalidAnnotationsCount: 0,
    invalidSeriesMetadataCount: 0,
    duplicateBooksCount: 0,
    newBooksCount: 0,
    ...overrides,
  };
}

describe('data-portability-import.utils', () => {
  it('throws when backup size exceeds limit', () => {
    expect(() => assertBackupSizeWithinLimit(101, 100, 'Backup file')).toThrow(
      'Backup file exceeds maximum allowed size (100 bytes).'
    );
    expect(() => assertBackupSizeWithinLimit(100, 100, 'Backup file')).not.toThrow();
  });

  it('strips dangling ebook metadata on overwrite when file is not staged', () => {
    const bookWithEbook = makeBook({
      id: 'b-1',
      ebook: {
        fileName: 'dune.epub',
        format: 'epub',
        sizeBytes: 1234,
        uploadedAt: '2026-01-01T00:00:00.000Z',
      },
    });
    const resolved = resolveImportedCollections(
      makePreview({ validBooks: [bookWithEbook] }),
      makeSnapshot(),
      'overwrite'
    );
    expect(resolved.effectiveMode).toBe('overwrite');
    expect(resolved.nextBooks[0].ebook).toBeUndefined();
  });

  it('forces non-destructive merge mode for entity share snapshots', () => {
    const existing = makeBook({ id: 'existing-1', title: 'Existing Book' });
    const incoming = makeBook({ id: 'snap-1', title: 'Shared Book' });
    const resolved = resolveImportedCollections(
      makePreview({
        validBooks: [incoming],
        detectedSourcePreset: 'pawlum-book-share',
      }),
      makeSnapshot([existing]),
      'overwrite'
    );
    expect(resolved.effectiveMode).toBe('merge');
    expect(resolved.nextBooks.map((b) => b.id)).toEqual(['existing-1', 'snap-1']);
  });

  it('builds import execution summary with skipped record totals', () => {
    const book = makeBook();
    const result = buildImportExecutionResult(
      makePreview({
        validBooks: [book],
        invalidBooksCount: 1,
        invalidLogsCount: 2,
        invalidAnnotationsCount: 3,
        invalidSeriesMetadataCount: 4,
      }),
      'merge',
      [book],
      { goalsRestored: true, preferencesRestored: false, ebooksImported: 2 }
    );
    expect(result.mode).toBe('merge');
    expect(result.booksImported).toBe(1);
    expect(result.skippedRecords).toBe(10);
    expect(result.goalsRestored).toBe(true);
    expect(result.preferencesRestored).toBe(false);
    expect(result.ebooksImported).toBe(2);
  });
});
