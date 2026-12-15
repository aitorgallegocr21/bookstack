import '../../../core/zod-config';
import * as z from 'zod';
import { BookCoverRecord } from '../../../core/models/cover-blob.model';
import {
  extractIdbCoverBookId,
  isIdbCoverUrl,
  mimeTypeToCoverExtension,
  readCoverBlobBytes,
} from '../../../core/utils/cover-blob.utils';
import { Book } from '@domain/books/models/book.model';
import {
  EBOOK_MIME_TYPES,
  EbookFileInfo,
  EbookFileRecord,
  EbookFormat,
} from '@domain/books/models/ebook.model';
import {
  BackupEbookManifestEntry,
  BookstackBackupEnvelope,
  ImportConflictMode,
  ImportPreviewSummary,
  StagedZipEbook,
  ZipIntegrityStatus,
} from '../models/data-portability.model';
import { parseBackupJson } from '../schemas/backup.schema';
import { countBookConflicts } from './backup-merge.utils';
import { parseCsvCatalog } from './csv-catalog.utils';
import { buildStructuredEbookPath } from './ebook-export-tree.utils';
import {
  binaryToDataUrl,
  createZipArchive,
  dataUrlToBinary,
  readZipArchive,
  ZipEntryInput,
} from './zip-archive.utils';

export function packZipCovers(books: readonly Book[]): {
  booksForZip: Book[];
  coverEntries: ZipEntryInput[];
} {
  const coverEntries: ZipEntryInput[] = [];
  const booksForZip = books.map((book) => {
    if (!book.coverUrl?.startsWith('data:image/')) return book;
    const binary = dataUrlToBinary(book.coverUrl);
    if (!binary) return book;
    const relativePath = `covers/${book.id}.${binary.extension}`;
    coverEntries.push({ path: relativePath, data: binary.bytes });
    return { ...book, coverUrl: relativePath };
  });
  return { booksForZip, coverEntries };
}

export async function packZipEbooks(
  infos: readonly EbookFileInfo[],
  getFile: (bookId: string) => Promise<EbookFileRecord | null>
): Promise<{ ebookEntries: ZipEntryInput[]; ebookManifest: BackupEbookManifestEntry[] }> {
  const ebookEntries: ZipEntryInput[] = [];
  const ebookManifest: BackupEbookManifestEntry[] = [];

  for (const info of infos) {
    const record = await getFile(info.bookId);
    if (!record?.blob) continue;
    const bytes = new Uint8Array(await record.blob.arrayBuffer());
    const relativePath = `ebooks/${record.bookId}.${record.format}`;
    ebookEntries.push({ path: relativePath, data: bytes });
    ebookManifest.push({
      bookId: record.bookId,
      path: relativePath,
      fileName: record.fileName,
      mimeType: record.mimeType,
      format: record.format,
      sizeBytes: bytes.byteLength,
      uploadedAt: record.uploadedAt,
    });
  }

  return { ebookEntries, ebookManifest };
}

export async function buildStructuredEbookZipEntries(
  infos: readonly EbookFileInfo[],
  books: readonly Book[],
  labels: { unknownAuthorLabel: string; untitledBookLabel: string },
  getFile: (bookId: string) => Promise<EbookFileRecord | null>
): Promise<ZipEntryInput[]> {
  const booksById = new Map(books.map((book) => [book.id, book]));
  const usedPaths = new Set<string>();
  const entries: ZipEntryInput[] = [];

  for (const info of infos) {
    const record = await getFile(info.bookId);
    if (!record?.blob) continue;
    const bytes = new Uint8Array(await record.blob.arrayBuffer());
    const book = booksById.get(info.bookId) ?? {
      title: info.fileName.replace(/\.[^.]+$/, ''),
      author: '',
    };
    const archivePath = buildStructuredEbookPath(book, record.format, usedPaths, labels);
    entries.push({ path: archivePath, data: bytes });
  }

  return entries;
}

export function findZipEntry(
  entries: ReadonlyMap<string, Uint8Array>,
  preferredName: string,
  fallbackExtension: string
): Uint8Array | null {
  const exact = entries.get(preferredName);
  if (exact) return exact;

  const lowerPreferred = preferredName.toLowerCase();
  for (const [path, data] of entries.entries()) {
    const lowerPath = path.toLowerCase();
    if (lowerPath === lowerPreferred || lowerPath.endsWith(`/${lowerPreferred}`)) return data;
  }

  for (const [path, data] of entries.entries()) {
    if (path.toLowerCase().endsWith(fallbackExtension)) return data;
  }

  return null;
}

function findZipEntryByRelativePath(
  entries: ReadonlyMap<string, Uint8Array>,
  relativePath: string
): Uint8Array | null {
  const exact = entries.get(relativePath);
  if (exact) return exact;

  const lowerTarget = relativePath.toLowerCase();
  for (const [path, data] of entries.entries()) {
    const normalizedEntry = path
      .replace(/\\/g, '/')
      .replace(/^\.?\//, '')
      .toLowerCase();
    if (normalizedEntry === lowerTarget || normalizedEntry.endsWith(`/${lowerTarget}`)) return data;
  }
  return null;
}

function resolveCoverMimeType(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.png')) return 'image/png';
  return 'image/jpeg';
}

const MAX_REHYDRATED_COVER_BYTES = 10 * 1024 * 1024;
const ALLOWED_EBOOK_MIME_TYPES = new Set<string>(Object.values(EBOOK_MIME_TYPES));

function isSafeRelativeZipPath(rawPath: string): boolean {
  if (!rawPath || rawPath.includes('\0')) {
    return false;
  }
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\.?\//, '');
  if (!normalized || normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized)) {
    return false;
  }
  return !normalized.split('/').some((segment) => segment === '..');
}

function findCoverEntryByBookId(
  bookId: string,
  entries: ReadonlyMap<string, Uint8Array>
): string | null {
  if (!isSafeRelativeZipPath(bookId)) {
    return null;
  }
  for (const ext of ['webp', 'jpg', 'jpeg', 'png'] as const) {
    const path = `covers/${bookId}.${ext}`;
    const bytes = findZipEntryByRelativePath(entries, path);
    if (bytes && bytes.byteLength <= MAX_REHYDRATED_COVER_BYTES) {
      return binaryToDataUrl(bytes, resolveCoverMimeType(path));
    }
  }
  return null;
}

function rehydrateZipBookRecord(
  raw: unknown,
  entries: ReadonlyMap<string, Uint8Array>
): { record: unknown; rehydrated: boolean } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { record: raw, rehydrated: false };
  }
  const record = raw as Record<string, unknown>;
  const rawCover = typeof record['coverUrl'] === 'string' ? record['coverUrl'].trim() : '';
  const bookId = typeof record['id'] === 'string' ? record['id'].trim() : '';

  if (rawCover && !rawCover.startsWith('data:') && !rawCover.startsWith('https://')) {
    const normalizedPath = rawCover.replace(/\\/g, '/').replace(/^\.?\//, '');
    const coverBytes = isSafeRelativeZipPath(normalizedPath)
      ? findZipEntryByRelativePath(entries, normalizedPath)
      : null;
    if (coverBytes && coverBytes.byteLength <= MAX_REHYDRATED_COVER_BYTES) {
      return {
        record: {
          ...record,
          coverUrl: binaryToDataUrl(coverBytes, resolveCoverMimeType(normalizedPath)),
        },
        rehydrated: true,
      };
    }
    if (bookId) {
      const matched = findCoverEntryByBookId(bookId, entries);
      if (matched) return { record: { ...record, coverUrl: matched }, rehydrated: true };
    }
    const withoutInvalidCover = { ...record };
    delete withoutInvalidCover['coverUrl'];
    return { record: withoutInvalidCover, rehydrated: false };
  }

  if (!rawCover && bookId) {
    const matched = findCoverEntryByBookId(bookId, entries);
    if (matched) return { record: { ...record, coverUrl: matched }, rehydrated: true };
  }
  return { record, rehydrated: false };
}

export function rehydrateZipCovers(
  raw: unknown,
  entries: ReadonlyMap<string, Uint8Array>
): { data: unknown; rehydratedCoversCount: number } {
  let rehydratedCoversCount = 0;
  const rehydrateItem = (item: unknown): unknown => {
    const result = rehydrateZipBookRecord(item, entries);
    if (result.rehydrated) rehydratedCoversCount++;
    return result.record;
  };

  if (Array.isArray(raw)) {
    return { data: raw.map(rehydrateItem), rehydratedCoversCount };
  }

  if (raw !== null && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj['books'])) {
      return {
        data: { ...obj, books: obj['books'].map(rehydrateItem) },
        rehydratedCoversCount,
      };
    }
  }

  return { data: raw, rehydratedCoversCount };
}

export function attachZipCoverToBook(book: Book, entries: ReadonlyMap<string, Uint8Array>): Book {
  if (book.coverUrl?.trim()) return book;
  const matched = findCoverEntryByBookId(book.id, entries);
  return matched ? { ...book, coverUrl: matched } : book;
}

export function extractZipEbooks(
  entries: Map<string, Uint8Array>,
  manifest: readonly BackupEbookManifestEntry[],
  validBooks: readonly Book[]
): StagedZipEbook[] {
  const staged: StagedZipEbook[] = [];
  const seenBookIds = new Set<string>();
  const entryLookup = new Map<string, Uint8Array>();
  for (const [path, bytes] of entries.entries()) entryLookup.set(path.toLowerCase(), bytes);

  for (const item of manifest) {
    if (!isSafeRelativeZipPath(item.path)) {
      throw new Error(`Invalid eBook manifest path "${item.path}": path traversal is forbidden.`);
    }
    const normalizedMime = item.mimeType.trim().toLowerCase();
    if (!ALLOWED_EBOOK_MIME_TYPES.has(normalizedMime)) {
      continue;
    }
    const bytes = entries.get(item.path) ?? entryLookup.get(item.path.toLowerCase());
    if (!bytes || seenBookIds.has(item.bookId)) continue;
    seenBookIds.add(item.bookId);
    staged.push({ ...item, mimeType: normalizedMime, sizeBytes: bytes.byteLength, bytes });
  }

  const booksById = new Map(validBooks.map((book) => [book.id, book]));
  const supportedFormats = new Set<EbookFormat>(['epub', 'mobi', 'azw3', 'fb2', 'cbz']);
  const fallbackTimestamp = new Date().toISOString();

  for (const [path, bytes] of entries.entries()) {
    const match = /^ebooks\/([^/]+)\.(epub|mobi|azw3|fb2|cbz)$/i.exec(path);
    if (!match) continue;
    const bookId = match[1];
    const format = match[2].toLowerCase() as EbookFormat;
    if (seenBookIds.has(bookId) || !supportedFormats.has(format)) continue;
    seenBookIds.add(bookId);
    const book = booksById.get(bookId);
    staged.push({
      bookId,
      fileName: book?.ebook?.fileName ?? `${bookId}.${format}`,
      mimeType: EBOOK_MIME_TYPES[format],
      format,
      sizeBytes: bytes.byteLength,
      uploadedAt: book?.ebook?.uploadedAt ?? fallbackTimestamp,
      bytes,
    });
  }
  return staged;
}

export const ZIP_INTEGRITY_MANIFEST_PATH = 'integrity.json';
const MAX_INTEGRITY_ENTRIES = 10_000;

export interface ZipIntegrityManifest {
  algorithm: 'SHA-256';
  version: 1;
  generatedAt: string;
  entries: Record<string, string>;
}

const ZipIntegrityManifestSchema = z.object({
  algorithm: z.literal('SHA-256'),
  version: z.literal(1),
  generatedAt: z.string().min(1).max(64),
  entries: z
    .record(z.string().min(1).max(512), z.string().regex(/^[a-f0-9]{64}$/i))
    .refine(
      (record) => Object.keys(record).length <= MAX_INTEGRITY_ENTRIES,
      'Too many integrity entries'
    ),
});

export async function computeSha256Hex(data: Uint8Array | string): Promise<string | null> {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle?.digest) {
    return null;
  }
  const rawBytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const copy = new Uint8Array(rawBytes.byteLength);
  copy.set(rawBytes);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function buildZipIntegrityManifest(
  entries: readonly ZipEntryInput[]
): Promise<ZipIntegrityManifest | null> {
  const digestMap: Record<string, string> = {};
  for (const entry of entries) {
    if (entry.path === ZIP_INTEGRITY_MANIFEST_PATH) {
      continue;
    }
    const hex = await computeSha256Hex(entry.data);
    if (!hex) {
      return null;
    }
    digestMap[entry.path] = hex;
  }
  return {
    algorithm: 'SHA-256',
    version: 1,
    generatedAt: new Date().toISOString(),
    entries: digestMap,
  };
}

export async function verifyZipIntegrityManifest(
  entries: ReadonlyMap<string, Uint8Array>
): Promise<{ status: ZipIntegrityStatus; mismatchPaths: string[] }> {
  const manifestBytes = findZipEntryByRelativePath(entries, ZIP_INTEGRITY_MANIFEST_PATH);
  if (!manifestBytes) {
    return { status: 'legacy', mismatchPaths: [] };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(new TextDecoder('utf-8').decode(manifestBytes));
  } catch {
    return { status: 'corrupted', mismatchPaths: [ZIP_INTEGRITY_MANIFEST_PATH] };
  }

  const parsed = ZipIntegrityManifestSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return { status: 'corrupted', mismatchPaths: [ZIP_INTEGRITY_MANIFEST_PATH] };
  }

  const mismatchPaths: string[] = [];
  for (const [entryPath, expectedHex] of Object.entries(parsed.data.entries)) {
    const entryBytes = findZipEntryByRelativePath(entries, entryPath);
    if (!entryBytes) {
      mismatchPaths.push(entryPath);
      continue;
    }
    const actualHex = await computeSha256Hex(entryBytes);
    if (actualHex && actualHex.toLowerCase() !== expectedHex.toLowerCase()) {
      mismatchPaths.push(entryPath);
    }
  }

  return mismatchPaths.length > 0
    ? { status: 'corrupted', mismatchPaths }
    : { status: 'verified', mismatchPaths: [] };
}

export async function analyzeZipBackupArchive(
  fileName: string,
  zipBytes: Uint8Array,
  existingBooks: readonly Book[],
  zipReader: (zipBytes: Uint8Array) => Promise<Map<string, Uint8Array>> = readZipArchive
): Promise<ImportPreviewSummary> {
  const entries = await zipReader(zipBytes);
  const integrity = await verifyZipIntegrityManifest(entries);
  const jsonEntry = findZipEntry(entries, 'backup.json', '.json');

  if (jsonEntry) {
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(new TextDecoder('utf-8').decode(jsonEntry));
    } catch {
      throw new Error('Invalid JSON syntax in backup.json inside ZIP archive.');
    }

    const { data: hydratedJson, rehydratedCoversCount } = rehydrateZipCovers(parsedJson, entries);
    const validation = parseBackupJson(hydratedJson);
    if (!validation.success) throw new Error(validation.error);

    const { duplicateBooksCount, newBooksCount } = countBookConflicts(
      existingBooks,
      validation.data.validBooks
    );
    const stagedEbooks = extractZipEbooks(
      entries,
      validation.data.ebooksManifest ?? [],
      validation.data.validBooks
    );

    return {
      format: 'zip',
      fileName,
      validBooks: validation.data.validBooks,
      validReadingLogs: validation.data.validReadingLogs,
      validAnnotations: validation.data.validAnnotations ?? [],
      validSeriesMetadata: validation.data.validSeriesMetadata,
      readingGoals: validation.data.readingGoals,
      preferences: validation.data.preferences,
      hasPreferences: validation.data.preferences !== null,
      invalidBooksCount: validation.data.invalidBooksCount,
      invalidLogsCount: validation.data.invalidLogsCount,
      invalidAnnotationsCount: validation.data.invalidAnnotationsCount ?? 0,
      invalidSeriesMetadataCount: validation.data.invalidSeriesMetadataCount,
      duplicateBooksCount,
      newBooksCount,
      rehydratedCoversCount,
      ebookFilesCount: stagedEbooks.length,
      ebookTotalBytes: stagedEbooks.reduce((sum, item) => sum + item.bytes.byteLength, 0),
      stagedEbooks,
      integrityStatus: integrity.status,
      integrityMismatchPaths: integrity.mismatchPaths,
    };
  }

  const csvEntry = findZipEntry(entries, 'catalog.csv', '.csv');
  if (csvEntry) {
    const csvResult = parseCsvCatalog(new TextDecoder('utf-8').decode(csvEntry));
    let rehydratedCoversCount = 0;
    const validBooks = csvResult.validBooks.map((book) => {
      const hydrated = attachZipCoverToBook(book, entries);
      if (!book.coverUrl?.trim() && hydrated.coverUrl?.trim()) rehydratedCoversCount++;
      return hydrated;
    });
    const { duplicateBooksCount, newBooksCount } = countBookConflicts(existingBooks, validBooks);

    return {
      format: 'zip',
      fileName,
      validBooks,
      validReadingLogs: [],
      validAnnotations: [],
      validSeriesMetadata: [],
      readingGoals: null,
      preferences: null,
      hasPreferences: false,
      invalidBooksCount: csvResult.invalidBooksCount,
      invalidLogsCount: 0,
      invalidAnnotationsCount: 0,
      invalidSeriesMetadataCount: 0,
      duplicateBooksCount,
      newBooksCount,
      rehydratedCoversCount,
      integrityStatus: integrity.status,
      integrityMismatchPaths: integrity.mismatchPaths,
    };
  }

  throw new Error('ZIP archive does not contain backup.json or catalog.csv.');
}

export async function restoreStagedZipEbooks(
  stagedEbooks: readonly StagedZipEbook[],
  mode: ImportConflictMode,
  idRemap: ReadonlyMap<string, string>,
  storage: {
    clearAll: () => Promise<void>;
    ensureInitialized: () => Promise<void>;
    hasFile: (bookId: string) => boolean;
    saveManyFiles?: (records: EbookFileRecord[]) => Promise<unknown>;
    saveFile: (record: EbookFileRecord) => Promise<unknown>;
    deleteManyFiles?: (bookIds: string[]) => Promise<void>;
    getFile?: (bookId: string) => Promise<EbookFileRecord | null>;
    ebookIndex?: () => Map<string, EbookFileInfo>;
  }
): Promise<number> {
  await storage.ensureInitialized();

  if (stagedEbooks.length === 0) {
    if (mode === 'overwrite') {
      await storage.clearAll();
    }
    return 0;
  }

  const recordsToSave: EbookFileRecord[] = [];
  const targetIds = new Set<string>();

  for (const item of stagedEbooks) {
    const targetBookId = mode === 'merge' ? (idRemap.get(item.bookId) ?? item.bookId) : item.bookId;
    if (mode === 'merge' && storage.hasFile(targetBookId)) {
      continue;
    }

    targetIds.add(targetBookId);
    const bufferCopy = new Uint8Array(item.bytes);
    recordsToSave.push({
      bookId: targetBookId,
      fileName: item.fileName,
      mimeType: item.mimeType,
      format: item.format,
      sizeBytes: item.bytes.byteLength,
      uploadedAt: item.uploadedAt,
      blob: new Blob([bufferCopy], { type: item.mimeType }),
    });
  }

  // Backup colliding existing binaries before overwrite so a quota failure rolls back cleanly
  const previousOverwritten: EbookFileRecord[] = [];
  const obsoleteIds: string[] = [];
  if (mode === 'overwrite' && storage.ebookIndex) {
    for (const existingId of storage.ebookIndex().keys()) {
      if (targetIds.has(existingId)) {
        if (storage.getFile) {
          const existing = await storage.getFile(existingId);
          if (existing) {
            previousOverwritten.push(existing);
          }
        }
      } else {
        obsoleteIds.push(existingId);
      }
    }
  }

  try {
    if (recordsToSave.length > 0) {
      if (storage.saveManyFiles) {
        await storage.saveManyFiles(recordsToSave);
      } else {
        for (const record of recordsToSave) {
          await storage.saveFile(record);
        }
      }
    }
  } catch (error) {
    if (previousOverwritten.length > 0) {
      try {
        if (storage.saveManyFiles) {
          await storage.saveManyFiles(previousOverwritten);
        } else {
          for (const prev of previousOverwritten) {
            await storage.saveFile(prev);
          }
        }
      } catch {
        // Best-effort rollback of overwritten binaries
      }
    }
    throw error;
  }

  if (mode === 'overwrite' && obsoleteIds.length > 0 && storage.deleteManyFiles) {
    await storage.deleteManyFiles(obsoleteIds);
  }

  return recordsToSave.length;
}

export async function packZipCoversAsync(
  books: readonly Book[],
  getCoverBlob?: (bookId: string) => Promise<BookCoverRecord | null>
): Promise<{
  booksForZip: Book[];
  coverEntries: ZipEntryInput[];
}> {
  const coverEntries: ZipEntryInput[] = [];
  const booksForZip: Book[] = [];

  for (const book of books) {
    if (isIdbCoverUrl(book.coverUrl) && getCoverBlob) {
      const targetBookId = extractIdbCoverBookId(book.coverUrl) ?? book.id;
      const record = await getCoverBlob(targetBookId);
      if (record?.blob) {
        const bytes = await readCoverBlobBytes(record.blob);
        const ext = mimeTypeToCoverExtension(record.mimeType);
        const relativePath = `covers/${book.id}.${ext}`;
        coverEntries.push({ path: relativePath, data: bytes });
        booksForZip.push({ ...book, coverUrl: relativePath });
        continue;
      }
      const withoutMissingCover = { ...book };
      delete withoutMissingCover.coverUrl;
      booksForZip.push(withoutMissingCover);
      continue;
    }

    if (!book.coverUrl?.startsWith('data:image/')) {
      booksForZip.push(book);
      continue;
    }

    const binary = dataUrlToBinary(book.coverUrl);
    if (!binary) {
      booksForZip.push(book);
      continue;
    }

    const relativePath = `covers/${book.id}.${binary.extension}`;
    coverEntries.push({ path: relativePath, data: binary.bytes });
    booksForZip.push({ ...book, coverUrl: relativePath });
  }

  return { booksForZip, coverEntries };
}

export async function buildZipBackupArchive(
  envelope: BookstackBackupEnvelope,
  csvCatalog: string,
  ebookStorage?: {
    ensureInitialized: () => Promise<void>;
    infos: () => EbookFileInfo[];
    getFile: (bookId: string) => Promise<EbookFileRecord | null>;
  },
  coverBlobStorage?: {
    getCover: (bookId: string) => Promise<BookCoverRecord | null>;
  },
  zipCreator: (
    entries: readonly ZipEntryInput[]
  ) => Promise<Uint8Array> | Uint8Array = createZipArchive
): Promise<Uint8Array> {
  const { booksForZip, coverEntries } = await packZipCoversAsync(
    envelope.books,
    coverBlobStorage?.getCover
  );
  let ebookEntries: ZipEntryInput[] = [];
  let ebookManifest: BookstackBackupEnvelope['ebooks'] = [];
  if (ebookStorage) {
    await ebookStorage.ensureInitialized();
    const packed = await packZipEbooks(ebookStorage.infos(), ebookStorage.getFile);
    ebookEntries = packed.ebookEntries;
    ebookManifest = packed.ebookManifest;
  }
  const zipEnvelope: BookstackBackupEnvelope = {
    ...envelope,
    books: booksForZip,
    ...(ebookManifest.length > 0 ? { ebooks: ebookManifest } : {}),
  };
  const archiveEntries: ZipEntryInput[] = [
    { path: 'backup.json', data: JSON.stringify(zipEnvelope, null, 2) },
    { path: 'catalog.csv', data: csvCatalog },
    ...coverEntries,
    ...ebookEntries,
  ];
  const integrityManifest = await buildZipIntegrityManifest(archiveEntries);
  if (integrityManifest) {
    archiveEntries.push({
      path: ZIP_INTEGRITY_MANIFEST_PATH,
      data: JSON.stringify(integrityManifest, null, 2),
    });
  }
  return zipCreator(archiveEntries);
}
