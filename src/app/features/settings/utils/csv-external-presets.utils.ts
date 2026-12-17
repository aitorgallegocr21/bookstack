import { Book, BookStatus } from '@domain/books/models/book.model';
import { deduplicateBookFormats, getBookFormats } from '@domain/books/utils/book-format.utils';
import {
  normalizeShelfList,
  parseRawGenreInput,
} from '@domain/books/utils/tag-normalization.utils';
import { ExternalCsvPresetId } from '../models/data-portability.model';
import { serializeCsvCell, UTF8_BOM } from './csv-primitives.utils';

export const GOODREADS_CSV_COLUMNS = [
  'Book Id',
  'Title',
  'Author',
  'Additional Authors',
  'ISBN',
  'ISBN13',
  'My Rating',
  'Publisher',
  'Binding',
  'Number of Pages',
  'Year Published',
  'Date Read',
  'Date Added',
  'Bookshelves',
  'Exclusive Shelf',
  'My Review',
  'Private Notes',
  'Read Count',
] as const;

type GoodreadsColumnName = (typeof GOODREADS_CSV_COLUMNS)[number];

const GOODREADS_EXCLUSIVE_SHELF_SET = new Set([
  'read',
  'currently-reading',
  'to-read',
  'did-not-finish',
  'dnf',
]);

function generateFallbackId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `book-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function slugifySeries(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getCell(
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>,
  column: string
): string {
  const idx = headerIndex.get(column.toLowerCase());
  return idx !== undefined ? (row[idx] ?? '').trim() : '';
}

/**
 * Strips Goodreads Excel formula wrappers such as `="9780441172719"` or `=""`.
 */
export function stripExcelIsbnWrapper(raw: string): string {
  let cleaned = raw.trim();
  if (!cleaned) return '';

  const excelMatch = /^="(.*)"$/.exec(cleaned);
  if (excelMatch) {
    cleaned = excelMatch[1].trim();
  } else if (cleaned.startsWith('=')) {
    cleaned = cleaned.slice(1).trim();
  }

  return cleaned.replace(/^"+|"+$/g, '').trim();
}

function normalizeExternalDate(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const slashMatch = /^(\d{4})\/(\d{1,2})\/(\d{1,2})/.exec(trimmed);
  if (slashMatch) {
    const [, year, month, day] = slashMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  const isoDateMatch = /^(\d{4}-\d{2}-\d{2})/.exec(trimmed);
  if (isoDateMatch) {
    return isoDateMatch[1];
  }

  return undefined;
}

function parsePositiveInt(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function parseExternalRating(raw: string, maxSourceScale: 5 | 10): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number.parseFloat(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined;

  if (maxSourceScale === 5 || parsed <= 5) {
    return Math.min(10, Math.round(parsed * 2 * 10) / 10);
  }
  return Math.min(10, Math.round(parsed * 10) / 10);
}

function mapExternalFormat(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const tokens = trimmed.split(/[|;,/]/).map((token) => token.trim().toLowerCase());
  const mapped: string[] = [];

  for (const token of tokens) {
    if (!token) continue;
    if (
      token.includes('kindle') ||
      token.includes('ebook') ||
      token.includes('e-book') ||
      token.includes('digital') ||
      token.includes('epub') ||
      token.includes('mobi') ||
      token.includes('azw') ||
      token.includes('kfx') ||
      token.includes('pdf') ||
      token.includes('nook')
    ) {
      mapped.push('Ebook');
    } else if (
      token.includes('audio') ||
      token.includes('audible') ||
      token.includes('mp3') ||
      token.includes('m4b')
    ) {
      mapped.push('Audiolibro');
    } else if (
      token.includes('paperback') ||
      token.includes('hardcover') ||
      token.includes('hardback') ||
      token.includes('mass market') ||
      token.includes('print') ||
      token.includes('physical') ||
      token.includes('físico') ||
      token.includes('fisico') ||
      token.includes('tapa')
    ) {
      mapped.push('Físico');
    }
  }

  return deduplicateBookFormats(mapped);
}

function mapExternalStatus(raw: string): BookStatus {
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'read' || normalized === 'completed') return 'completed';
  if (normalized === 'currently-reading' || normalized === 'reading') return 'reading';
  if (normalized === 'did-not-finish' || normalized === 'dnf' || normalized === 'abandoned') {
    return 'abandoned';
  }
  if (normalized === 'discarded') return 'discarded';
  return 'pending';
}

function stripBasicHtml(raw: string): string {
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractCalibreIsbn(isbnCell: string, identifiersCell: string): string | undefined {
  const direct = stripExcelIsbnWrapper(isbnCell);
  if (direct) return direct;

  if (!identifiersCell) return undefined;
  const match = /(?:^|,)\s*isbn:([^,\s]+)/i.exec(identifiersCell);
  return match ? match[1].trim() : undefined;
}

/**
 * Detects whether a CSV header map matches Goodreads, The StoryGraph, or Calibre exports.
 */
export function detectExternalCsvPreset(
  headerIndex: ReadonlyMap<string, number>
): ExternalCsvPresetId | undefined {
  const hasTitle = headerIndex.has('title');
  if (!hasTitle) return undefined;

  const hasSingleOrPluralAuthor = headerIndex.has('author') || headerIndex.has('authors');
  if (!hasSingleOrPluralAuthor) return undefined;

  if (
    headerIndex.has('exclusive shelf') &&
    (headerIndex.has('my rating') || headerIndex.has('book id') || headerIndex.has('isbn13'))
  ) {
    return 'goodreads';
  }

  if (
    headerIndex.has('read status') &&
    (headerIndex.has('star rating') || headerIndex.has('isbn/uid') || headerIndex.has('moods'))
  ) {
    return 'storygraph';
  }

  if (headerIndex.has('author_sort') || headerIndex.has('uuid') || headerIndex.has('title_sort')) {
    return 'calibre';
  }

  return undefined;
}

function mapGoodreadsRow(
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const title = getCell(row, headerIndex, 'title');
  const primaryAuthor = getCell(row, headerIndex, 'author');
  const additionalAuthors = getCell(row, headerIndex, 'additional authors');
  const author =
    primaryAuthor && additionalAuthors
      ? `${primaryAuthor}, ${additionalAuthors}`
      : primaryAuthor || additionalAuthors;

  const status = mapExternalStatus(getCell(row, headerIndex, 'exclusive shelf'));
  const totalPages = parsePositiveInt(getCell(row, headerIndex, 'number of pages')) ?? 1;
  const currentPage = status === 'completed' ? totalPages : 0;
  const rating = parseExternalRating(getCell(row, headerIndex, 'my rating'), 5);

  const isbn13 = stripExcelIsbnWrapper(getCell(row, headerIndex, 'isbn13'));
  const isbn10 = stripExcelIsbnWrapper(getCell(row, headerIndex, 'isbn'));
  const isbn = isbn13 || isbn10 || undefined;

  const publisher = getCell(row, headerIndex, 'publisher') || undefined;
  const publicationYear =
    parsePositiveInt(getCell(row, headerIndex, 'year published')) ??
    parsePositiveInt(getCell(row, headerIndex, 'original publication year'));

  const endDate = normalizeExternalDate(getCell(row, headerIndex, 'date read'));
  const addedDate = normalizeExternalDate(getCell(row, headerIndex, 'date added'));
  const createdAt = addedDate ? `${addedDate}T00:00:00.000Z` : nowIso;

  const rawShelves = getCell(row, headerIndex, 'bookshelves');
  const genre = rawShelves
    ? parseRawGenreInput(rawShelves).filter(
        (tag) => !GOODREADS_EXCLUSIVE_SHELF_SET.has(tag.toLowerCase())
      )
    : [];

  const formats = mapExternalFormat(getCell(row, headerIndex, 'binding'));
  const review = getCell(row, headerIndex, 'my review');
  const privateNotes = getCell(row, headerIndex, 'private notes');
  const notes = [review, privateNotes].filter((part) => part.length > 0).join('\n\n') || undefined;

  const candidate: Record<string, unknown> = {
    id: generateFallbackId(),
    title,
    author,
    status,
    totalPages,
    currentPage,
    createdAt,
    updatedAt: nowIso,
  };

  if (formats.length > 0) {
    candidate['formats'] = formats;
    candidate['format'] = formats[0];
  }
  if (rating !== undefined) candidate['rating'] = rating;
  if (isbn) candidate['isbn'] = isbn;
  if (publisher) candidate['publisher'] = publisher;
  if (publicationYear !== undefined) candidate['publicationYear'] = publicationYear;
  if (endDate) candidate['endDate'] = endDate;
  if (genre.length > 0) {
    candidate['genre'] = genre;
    const shelves = normalizeShelfList(genre);
    if (shelves.length > 0) candidate['shelves'] = shelves;
  }
  if (notes) candidate['notes'] = notes;

  return candidate;
}

function mapStoryGraphRow(
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const title = getCell(row, headerIndex, 'title');
  const author = getCell(row, headerIndex, 'authors') || getCell(row, headerIndex, 'author');
  const status = mapExternalStatus(getCell(row, headerIndex, 'read status'));
  const totalPages = parsePositiveInt(getCell(row, headerIndex, 'number of pages')) ?? 1;
  const currentPage = status === 'completed' ? totalPages : 0;
  const rating = parseExternalRating(getCell(row, headerIndex, 'star rating'), 5);

  const isbn = stripExcelIsbnWrapper(getCell(row, headerIndex, 'isbn/uid')) || undefined;
  const formats = mapExternalFormat(getCell(row, headerIndex, 'format'));

  const lastDateRaw =
    getCell(row, headerIndex, 'last date read') ||
    getCell(row, headerIndex, 'dates read').split('-').pop() ||
    '';
  const endDate = normalizeExternalDate(lastDateRaw);
  const addedDate = normalizeExternalDate(getCell(row, headerIndex, 'date added'));
  const createdAt = addedDate ? `${addedDate}T00:00:00.000Z` : nowIso;

  const tagsRaw = [getCell(row, headerIndex, 'tags'), getCell(row, headerIndex, 'moods')]
    .filter((part) => part.length > 0)
    .join(', ');
  const genre = tagsRaw ? parseRawGenreInput(tagsRaw) : [];
  const notes = getCell(row, headerIndex, 'review') || undefined;

  const candidate: Record<string, unknown> = {
    id: generateFallbackId(),
    title,
    author,
    status,
    totalPages,
    currentPage,
    createdAt,
    updatedAt: nowIso,
  };

  if (formats.length > 0) {
    candidate['formats'] = formats;
    candidate['format'] = formats[0];
  }
  if (rating !== undefined) candidate['rating'] = rating;
  if (isbn) candidate['isbn'] = isbn;
  if (endDate) candidate['endDate'] = endDate;
  if (genre.length > 0) {
    candidate['genre'] = genre;
    const shelves = normalizeShelfList(genre);
    if (shelves.length > 0) candidate['shelves'] = shelves;
  }
  if (notes) candidate['notes'] = notes;

  return candidate;
}

function mapCalibreRow(
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const title = getCell(row, headerIndex, 'title');
  const rawAuthors = getCell(row, headerIndex, 'authors') || getCell(row, headerIndex, 'author');
  const author = rawAuthors.replace(/\s*&\s*/g, ', ');

  const totalPages =
    parsePositiveInt(getCell(row, headerIndex, '#pages')) ??
    parsePositiveInt(getCell(row, headerIndex, 'pages')) ??
    1;
  const rating = parseExternalRating(getCell(row, headerIndex, 'rating'), 10);
  const isbn = extractCalibreIsbn(
    getCell(row, headerIndex, 'isbn'),
    getCell(row, headerIndex, 'identifiers')
  );
  const publisher = getCell(row, headerIndex, 'publisher') || undefined;

  const pubDate = normalizeExternalDate(getCell(row, headerIndex, 'pubdate'));
  const publicationYear = pubDate ? parsePositiveInt(pubDate.slice(0, 4)) : undefined;

  const timestampDate = normalizeExternalDate(getCell(row, headerIndex, 'timestamp'));
  const createdAt = timestampDate ? `${timestampDate}T00:00:00.000Z` : nowIso;

  const formats = mapExternalFormat(getCell(row, headerIndex, 'formats'));
  const tagsRaw = getCell(row, headerIndex, 'tags');
  const genre = tagsRaw ? parseRawGenreInput(tagsRaw) : [];

  const rawComments = getCell(row, headerIndex, 'comments');
  const synopsis = rawComments ? stripBasicHtml(rawComments) || undefined : undefined;

  const seriesName = getCell(row, headerIndex, 'series');
  const seriesIndexRaw = getCell(row, headerIndex, 'series_index');
  const seriesOrder = seriesIndexRaw ? Number.parseFloat(seriesIndexRaw) : undefined;

  const candidate: Record<string, unknown> = {
    id: generateFallbackId(),
    title,
    author,
    status: 'pending' as BookStatus,
    totalPages,
    currentPage: 0,
    createdAt,
    updatedAt: nowIso,
  };

  if (formats.length > 0) {
    candidate['formats'] = formats;
    candidate['format'] = formats[0];
  }
  if (rating !== undefined) candidate['rating'] = rating;
  if (isbn) candidate['isbn'] = isbn;
  if (publisher) candidate['publisher'] = publisher;
  if (publicationYear !== undefined) candidate['publicationYear'] = publicationYear;
  if (genre.length > 0) {
    candidate['genre'] = genre;
    const shelves = normalizeShelfList(genre);
    if (shelves.length > 0) candidate['shelves'] = shelves;
  }
  if (synopsis) candidate['synopsis'] = synopsis;
  if (seriesName) {
    candidate['series'] = {
      id: slugifySeries(seriesName) || generateFallbackId(),
      name: seriesName,
      ...(seriesOrder !== undefined && Number.isFinite(seriesOrder) && seriesOrder >= 0
        ? { volumeNumber: seriesOrder }
        : {}),
    };
  }

  return candidate;
}

/**
 * Maps a CSV row using the detected external platform preset.
 */
export function mapExternalCsvRowToBookCandidate(
  preset: ExternalCsvPresetId,
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>
): Record<string, unknown> {
  switch (preset) {
    case 'goodreads':
      return mapGoodreadsRow(row, headerIndex);
    case 'storygraph':
      return mapStoryGraphRow(row, headerIndex);
    case 'calibre':
      return mapCalibreRow(row, headerIndex);
  }
}

function mapStatusToGoodreadsShelf(status: BookStatus): string {
  switch (status) {
    case 'completed':
      return 'read';
    case 'reading':
      return 'currently-reading';
    case 'pending':
    case 'abandoned':
    case 'discarded':
      return 'to-read';
  }
}

function mapFormatToGoodreadsBinding(book: Book): string {
  const firstFormat = getBookFormats(book)[0]?.toLowerCase() ?? '';
  if (!firstFormat) return '';
  if (firstFormat.includes('ebook')) return 'Kindle Edition';
  if (firstFormat.includes('audio')) return 'Audiobook';
  if (firstFormat.includes('físico') || firstFormat.includes('fisico')) return 'Paperback';
  return getBookFormats(book)[0] ?? '';
}

function extractGoodreadsField(book: Book, column: GoodreadsColumnName): string {
  const cleanIsbn = (book.isbn ?? '').replace(/[^0-9Xx]/g, '');

  switch (column) {
    case 'Book Id':
      return '';
    case 'Title':
      return book.title;
    case 'Author':
      return book.author;
    case 'Additional Authors':
      return '';
    case 'ISBN':
      return cleanIsbn.length === 10 ? cleanIsbn : '';
    case 'ISBN13':
      return cleanIsbn.length === 13 ? cleanIsbn : '';
    case 'My Rating':
      return book.rating !== undefined && book.rating > 0
        ? String(Math.min(5, Math.max(1, Math.round(book.rating / 2))))
        : '0';
    case 'Publisher':
      return book.publisher ?? '';
    case 'Binding':
      return mapFormatToGoodreadsBinding(book);
    case 'Number of Pages':
      return String(book.totalPages);
    case 'Year Published':
      return book.publicationYear !== undefined ? String(book.publicationYear) : '';
    case 'Date Read':
      return book.endDate ? book.endDate.slice(0, 10).replace(/-/g, '/') : '';
    case 'Date Added':
      return book.createdAt.slice(0, 10).replace(/-/g, '/');
    case 'Bookshelves': {
      const merged: string[] = [];
      const seen = new Set<string>();
      for (const tag of [...(book.shelves ?? []), ...(book.genre ?? [])]) {
        const key = tag.trim().toLowerCase();
        if (key && !seen.has(key)) {
          seen.add(key);
          merged.push(tag);
        }
      }
      if (
        (book.status === 'abandoned' || book.status === 'discarded') &&
        !seen.has('did-not-finish')
      ) {
        merged.push('did-not-finish');
      }
      return merged.join(', ');
    }
    case 'Exclusive Shelf':
      return mapStatusToGoodreadsShelf(book.status);
    case 'My Review':
      return book.notes ?? '';
    case 'Private Notes':
      return book.discardReason ?? '';
    case 'Read Count':
      return String((book.readHistory?.length ?? 0) + (book.status === 'completed' ? 1 : 0));
  }
}

/**
 * Exports BookStack books into a Goodreads-compatible CSV string with UTF-8 BOM
 * and strict CSV formula-injection neutralization.
 */
export function exportBooksToGoodreadsCsv(books: readonly Book[]): string {
  const headerRow = GOODREADS_CSV_COLUMNS.join(',');
  const dataRows = books.map((book) =>
    GOODREADS_CSV_COLUMNS.map((column) =>
      serializeCsvCell(extractGoodreadsField(book, column))
    ).join(',')
  );
  return `${UTF8_BOM}${[headerRow, ...dataRows].join('\r\n')}`;
}
