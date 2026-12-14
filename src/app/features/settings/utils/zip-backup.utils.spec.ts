import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { BookstackBackupEnvelope } from '../models/data-portability.model';
import { createZipArchive, readZipArchive } from './zip-archive.utils';
import {
  analyzeZipBackupArchive,
  buildZipBackupArchive,
  ZIP_INTEGRITY_MANIFEST_PATH,
} from './zip-backup.utils';

function makeBook(id = 'book-1'): Book {
  const now = '2026-01-01T00:00:00.000Z';
  return {
    id,
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'completed',
    totalPages: 412,
    currentPage: 412,
    rating: 5,
    createdAt: now,
    updatedAt: now,
  };
}

function makeEnvelope(books: Book[] = [makeBook()]): BookstackBackupEnvelope {
  return {
    schemaVersion: 1,
    app: 'BookStack',
    exportedAt: '2026-01-01T00:00:00.000Z',
    books,
    readingLogs: [],
    seriesMetadata: [],
    readingGoals: null,
  };
}

describe('zip-backup SHA-256 integrity manifest', () => {
  it('embeds integrity.json during export and marks unmodified archive as verified on preview', async () => {
    const zipBytes = await buildZipBackupArchive(makeEnvelope(), 'id,title\nbook-1,Dune\n');
    const entries = await readZipArchive(zipBytes);

    expect(entries.has(ZIP_INTEGRITY_MANIFEST_PATH)).toBe(true);

    const preview = await analyzeZipBackupArchive('backup.zip', zipBytes, []);
    expect(preview.integrityStatus).toBe('verified');
    expect(preview.integrityMismatchPaths).toEqual([]);
    expect(preview.validBooks).toHaveLength(1);
  });

  it('preserves backward compatibility for legacy .ZIP archives without integrity.json', async () => {
    const legacyZip = await createZipArchive([
      { path: 'backup.json', data: JSON.stringify(makeEnvelope(), null, 2) },
      { path: 'catalog.csv', data: 'id,title\nbook-1,Dune\n' },
    ]);

    const preview = await analyzeZipBackupArchive('legacy-backup.zip', legacyZip, []);
    expect(preview.integrityStatus).toBe('legacy');
    expect(preview.integrityMismatchPaths).toEqual([]);
    expect(preview.validBooks).toHaveLength(1);
  });

  it('flags tampered entries when backup.json or binary entries diverge from integrity.json', async () => {
    const zipBytes = await buildZipBackupArchive(makeEnvelope(), 'id,title\nbook-1,Dune\n');
    const entries = await readZipArchive(zipBytes);
    const tamperedEnvelope = makeEnvelope([
      {
        ...makeBook('book-1'),
        title: 'Tampered Title',
      },
    ]);

    const tamperedZip = await createZipArchive([
      { path: 'backup.json', data: JSON.stringify(tamperedEnvelope, null, 2) },
      { path: 'catalog.csv', data: entries.get('catalog.csv')! },
      { path: ZIP_INTEGRITY_MANIFEST_PATH, data: entries.get(ZIP_INTEGRITY_MANIFEST_PATH)! },
    ]);

    const preview = await analyzeZipBackupArchive('tampered.zip', tamperedZip, []);
    expect(preview.integrityStatus).toBe('corrupted');
    expect(preview.integrityMismatchPaths).toContain('backup.json');
  });
});
