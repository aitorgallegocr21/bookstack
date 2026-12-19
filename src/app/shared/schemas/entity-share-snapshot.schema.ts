import * as z from 'zod';
import {
  BOOK_RATING_MAX,
  BOOK_RATING_MIN,
  Book,
  BookFormat,
  BookSeries,
} from '@domain/books/models/book.model';
import {
  SagaAggregation,
  SeriesMetadata,
  SeriesPublicationStatus,
} from '@domain/series/models/series.model';

const ShareableFormatObjectSchema = z.object({
  id: z.string().min(1).max(120),
  name: z.string().min(1).max(120),
});

const ShareableFormatSchema = z.union([z.string().min(1).max(120), ShareableFormatObjectSchema]);

const ShareableSeriesSchema = z.object({
  id: z.string().min(1).max(160),
  name: z.string().min(1).max(240),
  volumeNumber: z.number().finite().min(0).max(10_000).optional(),
});

export const ShareableBookMetadataSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().min(1).max(240),
  isbn: z.string().trim().min(1).max(40).optional(),
  publisher: z.string().trim().min(1).max(200).optional(),
  publicationYear: z.number().int().min(1000).max(2100).optional(),
  totalPages: z.number().int().min(0).max(100_000).optional(),
  totalWords: z.number().int().min(0).max(50_000_000).optional(),
  totalCharacters: z.number().int().min(0).max(300_000_000).optional(),
  totalChapters: z.number().int().min(0).max(10_000).optional(),
  format: ShareableFormatSchema.optional(),
  formats: z.array(ShareableFormatSchema).max(20).optional(),
  series: ShareableSeriesSchema.optional(),
  genre: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  synopsis: z.string().trim().min(1).max(8_000).optional(),
  rating: z.number().finite().min(BOOK_RATING_MIN).max(BOOK_RATING_MAX).optional(),
  coverUrl: z
    .string()
    .trim()
    .min(1)
    .max(2_048)
    .refine((url) => /^https?:\/\//i.test(url), 'Snapshot coverUrl must be a public http(s) URL.')
    .optional(),
});

export const PawlumBookShareSnapshotSchema = z.object({
  type: z.literal('pawlum-book-share'),
  version: z.literal(1),
  exportedAt: z.string().min(1).max(64),
  book: ShareableBookMetadataSchema,
});

export const PawlumSagaShareSnapshotSchema = z.object({
  type: z.literal('pawlum-saga-share'),
  version: z.literal(1),
  exportedAt: z.string().min(1).max(64),
  saga: z.object({
    name: z.string().trim().min(1).max(240),
    authors: z.array(z.string().trim().min(1).max(240)).max(50),
    expectedVolumes: z.number().int().min(1).max(1_000).optional(),
    publicationStatus: z.enum(['ongoing', 'completed', 'hiatus']).optional(),
    description: z.string().trim().min(1).max(5_000).optional(),
  }),
  volumes: z.array(ShareableBookMetadataSchema).max(500),
});

export type ShareableBookMetadata = z.infer<typeof ShareableBookMetadataSchema>;
export type PawlumBookShareSnapshot = z.infer<typeof PawlumBookShareSnapshotSchema>;
export type PawlumSagaShareSnapshot = z.infer<typeof PawlumSagaShareSnapshotSchema>;
export type EntityShareSnapshot = PawlumBookShareSnapshot | PawlumSagaShareSnapshot;

export type EntityShareSnapshotParseResult =
  { success: true; data: EntityShareSnapshot } | { success: false; error: string };

/**
 * Strips local-only URLs (`idb-cover://`, `data:`, `blob:`) so snapshots stay portable and lightweight.
 */
function sanitizeShareableCoverUrl(coverUrl?: string): string | undefined {
  const trimmed = coverUrl?.trim();
  if (!trimmed) {
    return undefined;
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : undefined;
}

function sanitizeShareableFormat(format?: BookFormat | string): BookFormat | string | undefined {
  if (!format) {
    return undefined;
  }
  if (typeof format === 'string') {
    const trimmed = format.trim();
    return trimmed ? trimmed : undefined;
  }
  const id = format.id.trim();
  const name = format.name.trim();
  if (!id || !name) {
    return undefined;
  }
  return { id, name };
}

function sanitizeShareableSeries(
  series?: BookSeries
): { id: string; name: string; volumeNumber?: number } | undefined {
  if (!series) {
    return undefined;
  }
  const id = series.id.trim();
  const name = series.name.trim();
  if (!id || !name) {
    return undefined;
  }
  return {
    id,
    name,
    ...(typeof series.volumeNumber === 'number' && Number.isFinite(series.volumeNumber)
      ? { volumeNumber: series.volumeNumber }
      : {}),
  };
}

/**
 * Converts a full domain Book into strictly shareable bibliographic metadata.
 * Private fields (`notes`, `readingLogs`, `loan`, `readingAnnotations`, `ebook`, `readHistory`,
 * personal `status`, `currentPage`, `shelves`, `startDate`, `endDate`) are intentionally omitted.
 */
export function extractShareableBookMetadata(book: Book): ShareableBookMetadata {
  const format = sanitizeShareableFormat(book.format);
  const formats = book.formats
    ?.map((entry) => sanitizeShareableFormat(entry))
    .filter((entry): entry is BookFormat | string => entry !== undefined);
  const series = sanitizeShareableSeries(book.series);
  const genres = book.genre?.map((g) => g.trim()).filter((g) => g.length > 0);
  const coverUrl = sanitizeShareableCoverUrl(book.coverUrl);

  return {
    title: book.title.trim(),
    author: book.author.trim(),
    ...(book.isbn?.trim() ? { isbn: book.isbn.trim() } : {}),
    ...(book.publisher?.trim() ? { publisher: book.publisher.trim() } : {}),
    ...(typeof book.publicationYear === 'number' &&
    Number.isInteger(book.publicationYear) &&
    book.publicationYear >= 1000 &&
    book.publicationYear <= 2100
      ? { publicationYear: book.publicationYear }
      : {}),
    ...(typeof book.totalPages === 'number' &&
    Number.isFinite(book.totalPages) &&
    book.totalPages >= 0
      ? { totalPages: Math.round(book.totalPages) }
      : {}),
    ...(typeof book.totalWords === 'number' &&
    Number.isFinite(book.totalWords) &&
    book.totalWords >= 0
      ? { totalWords: Math.round(book.totalWords) }
      : {}),
    ...(typeof book.totalCharacters === 'number' &&
    Number.isFinite(book.totalCharacters) &&
    book.totalCharacters >= 0
      ? { totalCharacters: Math.round(book.totalCharacters) }
      : {}),
    ...(typeof book.totalChapters === 'number' &&
    Number.isFinite(book.totalChapters) &&
    book.totalChapters >= 0
      ? { totalChapters: Math.round(book.totalChapters) }
      : {}),
    ...(format ? { format } : {}),
    ...(formats && formats.length > 0 ? { formats } : {}),
    ...(series ? { series } : {}),
    ...(genres && genres.length > 0 ? { genre: genres } : {}),
    ...(book.synopsis?.trim() ? { synopsis: book.synopsis.trim() } : {}),
    ...(typeof book.rating === 'number' &&
    Number.isFinite(book.rating) &&
    book.rating >= BOOK_RATING_MIN &&
    book.rating <= BOOK_RATING_MAX
      ? { rating: book.rating }
      : {}),
    ...(coverUrl ? { coverUrl } : {}),
  };
}

export function buildBookShareSnapshot(
  book: Book,
  exportedAt: string = new Date().toISOString()
): PawlumBookShareSnapshot {
  return {
    type: 'pawlum-book-share',
    version: 1,
    exportedAt,
    book: extractShareableBookMetadata(book),
  };
}

export function buildSagaShareSnapshot(
  saga: SagaAggregation,
  exportedAt: string = new Date().toISOString()
): PawlumSagaShareSnapshot {
  const pubStatus: SeriesPublicationStatus | undefined = saga.metadata?.publicationStatus;
  const description = saga.metadata?.description?.trim();
  const expectedVolumes =
    typeof saga.metadata?.expectedVolumes === 'number' && saga.metadata.expectedVolumes >= 1
      ? Math.round(saga.metadata.expectedVolumes)
      : undefined;

  return {
    type: 'pawlum-saga-share',
    version: 1,
    exportedAt,
    saga: {
      name: saga.name.trim(),
      authors: saga.authors.map((a) => a.trim()).filter((a) => a.length > 0),
      ...(expectedVolumes !== undefined ? { expectedVolumes } : {}),
      ...(pubStatus ? { publicationStatus: pubStatus } : {}),
      ...(description ? { description } : {}),
    },
    volumes: saga.books.map((book) => extractShareableBookMetadata(book)),
  };
}

export function normalizeSnapshotSlug(value: string): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return normalized || 'item';
}

export function buildEntityShareSnapshotFilename(kind: 'book' | 'saga', title: string): string {
  return `pawlum-${kind}-${normalizeSnapshotSlug(title)}.json`;
}

export function isEntityShareSnapshotPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') {
    return false;
  }
  const candidate = payload as { type?: unknown };
  return candidate.type === 'pawlum-book-share' || candidate.type === 'pawlum-saga-share';
}

export function parseEntityShareSnapshot(payload: unknown): EntityShareSnapshotParseResult {
  if (!payload || typeof payload !== 'object') {
    return { success: false, error: 'Snapshot payload must be a JSON object.' };
  }
  const candidate = payload as { type?: unknown };
  if (candidate.type === 'pawlum-book-share') {
    const result = PawlumBookShareSnapshotSchema.safeParse(payload);
    if (!result.success) {
      return {
        success: false,
        error: result.error.issues[0]?.message ?? 'Invalid book share snapshot schema.',
      };
    }
    return { success: true, data: result.data };
  }
  if (candidate.type === 'pawlum-saga-share') {
    const result = PawlumSagaShareSnapshotSchema.safeParse(payload);
    if (!result.success) {
      return {
        success: false,
        error: result.error.issues[0]?.message ?? 'Invalid saga share snapshot schema.',
      };
    }
    return { success: true, data: result.data };
  }
  return { success: false, error: 'Unsupported share snapshot type.' };
}

export function convertShareableMetadataToBook(
  meta: ShareableBookMetadata,
  id: string,
  nowIso: string = new Date().toISOString()
): Book {
  return {
    id,
    title: meta.title,
    author: meta.author,
    ...(meta.isbn ? { isbn: meta.isbn } : {}),
    ...(meta.publisher ? { publisher: meta.publisher } : {}),
    ...(meta.publicationYear !== undefined ? { publicationYear: meta.publicationYear } : {}),
    totalPages: meta.totalPages ?? 0,
    currentPage: 0,
    ...(meta.totalWords !== undefined ? { totalWords: meta.totalWords } : {}),
    ...(meta.totalCharacters !== undefined ? { totalCharacters: meta.totalCharacters } : {}),
    ...(meta.totalChapters !== undefined ? { totalChapters: meta.totalChapters } : {}),
    status: 'pending',
    ...(meta.format ? { format: meta.format } : {}),
    ...(meta.formats ? { formats: meta.formats } : {}),
    ...(meta.series ? { series: meta.series } : {}),
    ...(meta.coverUrl ? { coverUrl: meta.coverUrl } : {}),
    ...(meta.rating !== undefined ? { rating: meta.rating } : {}),
    ...(meta.genre ? { genre: meta.genre } : {}),
    ...(meta.synopsis ? { synopsis: meta.synopsis } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function convertSagaSnapshotToSeriesMetadata(
  saga: PawlumSagaShareSnapshot['saga'],
  nowIso: string = new Date().toISOString()
): SeriesMetadata {
  const normalizedKey = saga.name.trim().toLowerCase();
  return {
    id: `series-${normalizeSnapshotSlug(saga.name)}`,
    normalizedKey,
    name: saga.name,
    ...(saga.expectedVolumes !== undefined ? { expectedVolumes: saga.expectedVolumes } : {}),
    ...(saga.publicationStatus ? { publicationStatus: saga.publicationStatus } : {}),
    ...(saga.description ? { description: saga.description } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}
