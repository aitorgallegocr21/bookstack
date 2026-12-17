import { isIdbCoverUrl } from '../../../core/utils/cover-blob.utils';
import { Book, ReadingGoals, ReadingLog } from '@domain/books/models/book.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { isValidIsbn } from '../../books/utils/isbn.utils';
import { SeriesMetadata } from '@domain/series/models/series.model';
import {
  BackupPreferences,
  BookstackBackupEnvelope,
  EncryptedBackupEnvelope,
  EncryptedBackupPayloadType,
  ImportPreviewSummary,
} from '../models/data-portability.model';
import { EncryptedBackupEnvelopeSchema, parseBackupJson } from '../schemas/backup.schema';
import { BackupCryptoError, decryptBackupPayload } from './backup-crypto.utils';
import { detectImportFormat, parseCsvCatalog } from './csv-catalog.utils';

function normalizeTitleAuthorKey(title: string, author: string): string {
  return `${title.trim().toLowerCase()}|${author.trim().toLowerCase()}`;
}

export function countBookConflicts(
  existingBooks: readonly Book[],
  incomingBooks: readonly Book[]
): { duplicateBooksCount: number; newBooksCount: number } {
  const existingIds = new Set(existingBooks.map((book) => book.id));
  const existingKeys = new Set(
    existingBooks.map((book) => normalizeTitleAuthorKey(book.title, book.author))
  );

  let duplicateBooksCount = 0;
  let newBooksCount = 0;

  for (const book of incomingBooks) {
    const key = normalizeTitleAuthorKey(book.title, book.author);
    if (existingIds.has(book.id) || existingKeys.has(key)) duplicateBooksCount++;
    else newBooksCount++;
  }

  return { duplicateBooksCount, newBooksCount };
}

export function buildMergedCollections(
  existingBooks: readonly Book[],
  existingLogs: readonly ReadingLog[],
  incomingBooks: readonly Book[],
  incomingLogs: readonly ReadingLog[]
): { mergedBooks: Book[]; mergedLogs: ReadingLog[]; idRemap: Map<string, string> } {
  const mergedBooks = [...existingBooks];
  const indexById = new Map<string, number>();
  const indexByTitleAuthor = new Map<string, number>();

  mergedBooks.forEach((book, idx) => {
    indexById.set(book.id, idx);
    indexByTitleAuthor.set(normalizeTitleAuthorKey(book.title, book.author), idx);
  });

  const idRemap = new Map<string, string>();

  for (const incoming of incomingBooks) {
    const titleAuthorKey = normalizeTitleAuthorKey(incoming.title, incoming.author);
    const matchedIdx = indexById.get(incoming.id) ?? indexByTitleAuthor.get(titleAuthorKey);

    if (matchedIdx !== undefined) {
      const existing = mergedBooks[matchedIdx];
      const preservedId = existing.id;
      idRemap.set(incoming.id, preservedId);
      mergedBooks[matchedIdx] = {
        ...existing,
        ...incoming,
        id: preservedId,
        coverUrl: incoming.coverUrl ?? existing.coverUrl,
        ebook: existing.ebook ?? incoming.ebook,
      };
    } else {
      const newIdx = mergedBooks.length;
      mergedBooks.push(incoming);
      indexById.set(incoming.id, newIdx);
      indexByTitleAuthor.set(titleAuthorKey, newIdx);
    }
  }

  const mergedLogs = [...existingLogs];
  const logIndexById = new Map<string, number>();
  mergedLogs.forEach((log, idx) => {
    logIndexById.set(log.id, idx);
  });

  for (const incomingLog of incomingLogs) {
    const remappedLog: ReadingLog = {
      ...incomingLog,
      bookId: idRemap.get(incomingLog.bookId) ?? incomingLog.bookId,
    };

    const existingLogIdx = logIndexById.get(remappedLog.id);
    if (existingLogIdx !== undefined) mergedLogs[existingLogIdx] = remappedLog;
    else {
      logIndexById.set(remappedLog.id, mergedLogs.length);
      mergedLogs.push(remappedLog);
    }
  }

  return { mergedBooks, mergedLogs, idRemap };
}

export function mergeSeriesMetadata(
  existing: readonly SeriesMetadata[],
  incoming: readonly SeriesMetadata[]
): SeriesMetadata[] {
  const merged = [...existing];
  const indexById = new Map<string, number>();
  const indexByKey = new Map<string, number>();

  merged.forEach((item, idx) => {
    indexById.set(item.id, idx);
    indexByKey.set(item.normalizedKey, idx);
  });

  for (const item of incoming) {
    const matchedIdx = indexById.get(item.id) ?? indexByKey.get(item.normalizedKey);
    if (matchedIdx !== undefined) {
      const current = merged[matchedIdx];
      const incomingTime = Date.parse(item.updatedAt);
      const currentTime = Date.parse(current.updatedAt);
      const shouldUseIncoming =
        Number.isNaN(currentTime) || (!Number.isNaN(incomingTime) && incomingTime >= currentTime);

      if (shouldUseIncoming) {
        const updated: SeriesMetadata = { ...current, ...item, id: current.id };
        merged[matchedIdx] = updated;
        indexByKey.set(updated.normalizedKey, matchedIdx);
      }
    } else {
      const nextIdx = merged.length;
      merged.push(item);
      indexById.set(item.id, nextIdx);
      indexByKey.set(item.normalizedKey, nextIdx);
    }
  }

  return merged;
}

/**
 * Reconciles existing and incoming annotations during Merge import:
 * remaps `bookId` for matched books, filters out annotations referencing non-existent books,
 * and deduplicates by `id` keeping the record with the newest `updatedAt`.
 */
export function mergeReadingAnnotations(
  existing: readonly ReadingAnnotation[],
  incoming: readonly ReadingAnnotation[],
  validBookIds: ReadonlySet<string>,
  idRemap: ReadonlyMap<string, string>
): ReadingAnnotation[] {
  const byId = new Map<string, ReadingAnnotation>();

  for (const item of existing) {
    if (validBookIds.has(item.bookId)) {
      byId.set(item.id, item);
    }
  }

  for (const item of incoming) {
    const remappedBookId = idRemap.get(item.bookId) ?? item.bookId;
    if (!validBookIds.has(remappedBookId)) {
      continue;
    }
    const candidate: ReadingAnnotation = {
      ...item,
      bookId: remappedBookId,
    };
    const current = byId.get(candidate.id);
    if (!current) {
      byId.set(candidate.id, candidate);
      continue;
    }
    const incomingTime = Date.parse(candidate.updatedAt);
    const currentTime = Date.parse(current.updatedAt);
    if (Number.isNaN(currentTime) || (!Number.isNaN(incomingTime) && incomingTime >= currentTime)) {
      byId.set(candidate.id, candidate);
    }
  }

  return Array.from(byId.values());
}

export function computePostImportCoverageStats(allBooks: readonly Book[]): {
  missingCoversCount: number;
  missingCoversWithIsbnCount: number;
  incompleteMetadataCount: number;
} {
  const booksWithoutCovers = allBooks.filter((book) => !book.coverUrl?.trim());
  const missingCoversWithIsbnCount = booksWithoutCovers.filter((book) =>
    Boolean(book.isbn && isValidIsbn(book.isbn))
  ).length;
  const incompleteMetadataCount = allBooks.filter((book) => {
    const missingCover = !book.coverUrl?.trim();
    const missingPages = book.totalPages <= 1;
    const missingYear = !book.publicationYear;
    const missingPublisher = !book.publisher?.trim();
    const missingIsbn = !book.isbn || !isValidIsbn(book.isbn);
    return missingCover || missingPages || missingYear || missingPublisher || missingIsbn;
  }).length;

  return {
    missingCoversCount: booksWithoutCovers.length,
    missingCoversWithIsbnCount,
    incompleteMetadataCount,
  };
}

export function analyzeImportFileContent(
  fileName: string,
  rawContent: string,
  existingBooks: readonly Book[]
): ImportPreviewSummary {
  const format = detectImportFormat(fileName, rawContent);

  if (format === 'json') {
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawContent);
    } catch {
      throw new Error('Invalid JSON syntax in backup file.');
    }

    const validation = parseBackupJson(parsedJson);
    if (!validation.success) throw new Error(validation.error);

    const { duplicateBooksCount, newBooksCount } = countBookConflicts(
      existingBooks,
      validation.data.validBooks
    );

    return {
      format: 'json',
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
    };
  }

  const csvResult = parseCsvCatalog(rawContent);
  const { duplicateBooksCount, newBooksCount } = countBookConflicts(
    existingBooks,
    csvResult.validBooks
  );

  return {
    format: 'csv',
    ...(csvResult.detectedSourcePreset
      ? { detectedSourcePreset: csvResult.detectedSourcePreset }
      : {}),
    fileName,
    validBooks: csvResult.validBooks,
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
  };
}

export function buildBookstackBackupEnvelope(input: {
  books: readonly Book[];
  readingLogs: readonly ReadingLog[];
  annotations?: readonly ReadingAnnotation[];
  seriesMetadata: readonly SeriesMetadata[];
  readingGoals: ReadingGoals;
  includeCovers: boolean;
  preferences?: BackupPreferences;
}): BookstackBackupEnvelope {
  const books = input.books.map((book) => {
    const isLocalCover = book.coverUrl?.startsWith('data:image/') || isIdbCoverUrl(book.coverUrl);
    if (input.includeCovers || !isLocalCover) return { ...book };
    const stripped = { ...book };
    delete stripped.coverUrl;
    return stripped;
  });

  return {
    schemaVersion: 1,
    app: 'BookStack',
    exportedAt: new Date().toISOString(),
    books,
    readingLogs: [...input.readingLogs],
    ...(input.annotations !== undefined ? { annotations: [...input.annotations] } : {}),
    seriesMetadata: [...input.seriesMetadata],
    readingGoals: { ...input.readingGoals },
    ...(input.preferences ? { preferences: input.preferences } : {}),
  };
}

export async function decryptEncryptedBackupContent(
  rawContent: string,
  password: string,
  decryptor: (
    envelope: EncryptedBackupEnvelope,
    password: string
  ) => Promise<{
    payloadType: EncryptedBackupPayloadType;
    bytes: Uint8Array;
    text: string | null;
  }> = decryptBackupPayload
) {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawContent);
  } catch {
    throw new BackupCryptoError(
      'UNSUPPORTED_FORMAT',
      'Invalid JSON syntax in encrypted backup file.'
    );
  }

  const validated = EncryptedBackupEnvelopeSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new BackupCryptoError(
      'UNSUPPORTED_FORMAT',
      'Unsupported or malformed encrypted backup envelope.'
    );
  }

  return decryptor(validated.data, password);
}
