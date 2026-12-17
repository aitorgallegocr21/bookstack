import { Book, BookStatus } from '@domain/books/models/book.model';
import { BookSchema } from '@domain/books/schemas/book.schema';
import { deduplicateBookFormats, getBookFormats } from '@domain/books/utils/book-format.utils';
import { parseRawGenreInput } from '@domain/books/utils/tag-normalization.utils';
import { normalizeImportedBookCandidate } from '../schemas/backup.schema';

export const UTF8_BOM = '\uFEFF';
const FORMULA_PREFIX_CHARS = new Set(['=', '+', '-', '@', '\t', '\r']);

export const CSV_COLUMNS = [
  'id',
  'title',
  'author',
  'status',
  'totalPages',
  'currentPage',
  'format',
  'rating',
  'startDate',
  'endDate',
  'seriesName',
  'seriesOrder',
  'isbn',
  'publisher',
  'publicationYear',
  'genre',
  'synopsis',
  'notes',
  'discardReason',
  'createdAt',
  'updatedAt',
] as const;

type CsvColumnName = (typeof CSV_COLUMNS)[number];

function generateBookUuid(): string {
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

function extractCsvField(book: Book, column: CsvColumnName): string {
  switch (column) {
    case 'id':
      return book.id;
    case 'title':
      return book.title;
    case 'author':
      return book.author;
    case 'status':
      return book.status;
    case 'totalPages':
      return String(book.totalPages);
    case 'currentPage':
      return String(book.currentPage);
    case 'format':
      return getBookFormats(book).join(' | ');
    case 'rating':
      return book.rating !== undefined ? String(book.rating) : '';
    case 'startDate':
      return book.startDate ?? '';
    case 'endDate':
      return book.endDate ?? '';
    case 'seriesName':
      return book.series?.name ?? book.seriesInfo?.seriesName ?? '';
    case 'seriesOrder': {
      const order = book.series?.volumeNumber ?? book.seriesInfo?.orderInSeries;
      return order !== undefined ? String(order) : '';
    }
    case 'isbn':
      return book.isbn ?? '';
    case 'publisher':
      return book.publisher ?? '';
    case 'publicationYear':
      return book.publicationYear !== undefined ? String(book.publicationYear) : '';
    case 'genre':
      return book.genre && book.genre.length > 0 ? book.genre.join('; ') : '';
    case 'synopsis':
      return book.synopsis ?? '';
    case 'notes':
      return book.notes ?? '';
    case 'discardReason':
      return book.discardReason ?? '';
    case 'createdAt':
      return book.createdAt;
    case 'updatedAt':
      return book.updatedAt;
  }
}

export function sanitizeCsvFormula(value: string): string {
  if (value.length === 0) return value;
  const firstChar = value.charAt(0);
  const trimmedFirstChar = value.trimStart().charAt(0);
  if (FORMULA_PREFIX_CHARS.has(firstChar) || FORMULA_PREFIX_CHARS.has(trimmedFirstChar)) {
    return `'${value}`;
  }
  return value;
}

export function stripCsvFormulaGuard(value: string): string {
  if (value.length >= 2 && value.startsWith("'")) {
    const nextChar = value.charAt(1);
    const nextTrimmedChar = value.slice(1).trimStart().charAt(0);
    if (FORMULA_PREFIX_CHARS.has(nextChar) || FORMULA_PREFIX_CHARS.has(nextTrimmedChar)) {
      return value.slice(1);
    }
  }
  return value;
}

function serializeCsvCell(rawValue: string): string {
  const sanitized = sanitizeCsvFormula(rawValue);
  if (
    sanitized.includes(',') ||
    sanitized.includes('"') ||
    sanitized.includes('\n') ||
    sanitized.includes('\r')
  ) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function parseRfc4180Rows(input: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const nextChar = input[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(stripCsvFormulaGuard(currentField));
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(stripCsvFormulaGuard(currentField));
    rows.push(currentRow);
  }

  return rows;
}

function mapCsvRowToBookCandidate(
  row: readonly string[],
  headerIndex: ReadonlyMap<string, number>
): Record<string, unknown> {
  const getCell = (column: CsvColumnName): string => {
    const idx = headerIndex.get(column.toLowerCase());
    return idx !== undefined ? (row[idx] ?? '').trim() : '';
  };
  const getAliasCell = (column: string): string => {
    const idx = headerIndex.get(column.toLowerCase());
    return idx !== undefined ? (row[idx] ?? '').trim() : '';
  };

  const nowIso = new Date().toISOString();
  const id = getCell('id') || generateBookUuid();
  const title = getCell('title');
  const author = getCell('author');
  const status = (getCell('status') || 'pending') as BookStatus;
  const currentPageRaw = getCell('currentPage');
  const parsedCurrentPage = currentPageRaw ? Number.parseInt(currentPageRaw, 10) : 0;
  const currentPage =
    Number.isFinite(parsedCurrentPage) && parsedCurrentPage >= 0 ? parsedCurrentPage : 0;
  const totalPagesRaw = getCell('totalPages');
  const parsedTotalPages = totalPagesRaw ? Number.parseInt(totalPagesRaw, 10) : Number.NaN;
  const totalPages =
    Number.isFinite(parsedTotalPages) && parsedTotalPages >= 1
      ? parsedTotalPages
      : Math.max(1, currentPage);

  const ratingRaw = getCell('rating');
  const rating = ratingRaw ? Number.parseFloat(ratingRaw) : undefined;
  const seriesName = getCell('seriesName');
  const seriesOrderRaw = getCell('seriesOrder');
  const seriesOrder = seriesOrderRaw ? Number.parseInt(seriesOrderRaw, 10) : undefined;
  const formatRaw = getCell('format') || getAliasCell('formats') || undefined;
  const parsedFormats = formatRaw ? deduplicateBookFormats(formatRaw.split(/[|;,]/)) : [];
  const startDate = getCell('startDate') || undefined;
  const endDate = getCell('endDate') || undefined;
  const isbn = getCell('isbn') || undefined;
  const publisher = getCell('publisher') || undefined;
  const publicationYearRaw = getCell('publicationYear');
  const publicationYear = publicationYearRaw ? Number.parseInt(publicationYearRaw, 10) : undefined;
  const genreRaw = getCell('genre') || getAliasCell('genres') || getAliasCell('tags');
  const genre = genreRaw ? parseRawGenreInput(genreRaw) : undefined;
  const synopsis = getCell('synopsis') || getAliasCell('description') || undefined;
  const notes = getCell('notes') || undefined;
  const discardReason = getCell('discardReason') || undefined;
  const createdAt = getCell('createdAt') || nowIso;
  const updatedAt = getCell('updatedAt') || nowIso;

  const candidate: Record<string, unknown> = {
    id,
    title,
    author,
    status,
    totalPages,
    currentPage,
    createdAt,
    updatedAt,
  };

  if (parsedFormats.length > 0) {
    candidate['formats'] = parsedFormats;
    candidate['format'] = parsedFormats[0];
  }
  if (rating !== undefined && !Number.isNaN(rating)) candidate['rating'] = rating;
  if (startDate) candidate['startDate'] = startDate;
  if (endDate) candidate['endDate'] = endDate;
  if (isbn) candidate['isbn'] = isbn;
  if (publisher) candidate['publisher'] = publisher;
  if (publicationYear !== undefined && !Number.isNaN(publicationYear)) {
    candidate['publicationYear'] = publicationYear;
  }
  if (genre && genre.length > 0) candidate['genre'] = genre;
  if (synopsis) candidate['synopsis'] = synopsis;
  if (notes) candidate['notes'] = notes;
  if (discardReason) candidate['discardReason'] = discardReason;
  if (seriesName) {
    candidate['series'] = {
      id: slugifySeries(seriesName) || generateBookUuid(),
      name: seriesName,
      ...(seriesOrder !== undefined && !Number.isNaN(seriesOrder)
        ? { volumeNumber: seriesOrder }
        : {}),
    };
  }

  return candidate;
}

export function serializeBooksToCsv(books: readonly Book[]): string {
  const headerRow = CSV_COLUMNS.join(',');
  const dataRows = books.map((book) =>
    CSV_COLUMNS.map((column) => serializeCsvCell(extractCsvField(book, column))).join(',')
  );
  return `${UTF8_BOM}${[headerRow, ...dataRows].join('\r\n')}`;
}

export function parseCsvCatalog(rawCsv: string): { validBooks: Book[]; invalidBooksCount: number } {
  const cleaned = rawCsv.startsWith(UTF8_BOM) ? rawCsv.slice(1) : rawCsv;
  const rows = parseRfc4180Rows(cleaned);
  if (rows.length < 2) return { validBooks: [], invalidBooksCount: 0 };

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  const headerIndex = new Map<string, number>();
  headers.forEach((header, idx) => {
    if (header.length > 0) headerIndex.set(header, idx);
  });

  if (!headerIndex.has('title') || !headerIndex.has('author')) {
    return { validBooks: [], invalidBooksCount: 0 };
  }

  const validBooks: Book[] = [];
  let invalidBooksCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.every((cell) => cell.trim() === '')) continue;

    const candidate = mapCsvRowToBookCandidate(row, headerIndex);
    const parsed = BookSchema.safeParse(normalizeImportedBookCandidate(candidate));
    if (parsed.success) validBooks.push(parsed.data);
    else invalidBooksCount++;
  }

  return { validBooks, invalidBooksCount };
}

export function detectImportFormat(fileName: string, rawContent: string): 'json' | 'csv' {
  const lowerName = fileName.trim().toLowerCase();
  if (lowerName.endsWith('.json')) return 'json';
  if (lowerName.endsWith('.csv')) return 'csv';
  if (lowerName.includes('.')) {
    throw new Error('Unsupported backup file extension. Use .json or .csv.');
  }
  return rawContent.trimStart().startsWith('{') ? 'json' : 'csv';
}
