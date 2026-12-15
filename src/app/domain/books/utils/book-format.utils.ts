import { Book, BookFormat } from '@domain/books/models/book.model';

/**
 * Normalizes a book format string or object to its trimmed display label, defaulting to `'Físico'`.
 */
export function normalizeBookFormat(format?: BookFormat | string | null): string {
  if (typeof format === 'string') {
    return format.trim() || 'Físico';
  }

  return format?.name?.trim() || 'Físico';
}

const CANONICAL_FORMAT_ALIASES: ReadonlyArray<{
  canonical: 'Físico' | 'Ebook' | 'Audiolibro';
  aliases: readonly string[];
}> = [
  {
    canonical: 'Físico',
    aliases: ['fisico', 'físico', 'physical', 'hardcover', 'paperback', 'tapa blanda', 'tapa dura'],
  },
  {
    canonical: 'Ebook',
    aliases: ['ebook', 'e-book', 'e book', 'digital'],
  },
  {
    canonical: 'Audiolibro',
    aliases: ['audiolibro', 'audiobook', 'audio'],
  },
];

/**
 * Maps known book format aliases (e.g., `E-Book`, `digital`) to their canonical catalog label
 * (`Físico`, `Ebook`, or `Audiolibro`) while preserving unknown custom format labels.
 */
export function canonicalizeBookFormat(format?: BookFormat | string | null): string {
  const normalized = normalizeBookFormat(format);
  const key = normalized.toLowerCase();

  for (const entry of CANONICAL_FORMAT_ALIASES) {
    if (entry.aliases.includes(key)) {
      return entry.canonical;
    }
  }

  return normalized;
}

/**
 * Checks whether a book format matches the active format filter (`'all'` matches everything).
 */
export function matchesFormat(
  bookFormat: BookFormat | string | null | undefined,
  filterFormat: string
): boolean {
  if (!filterFormat || filterFormat === 'all') return true;
  return (
    canonicalizeBookFormat(bookFormat).toLowerCase() ===
    canonicalizeBookFormat(filterFormat).toLowerCase()
  );
}

/**
 * Deduplicates and canonicalizes a list of format values, preserving first-seen order.
 */
export function deduplicateBookFormats(
  formats: readonly (BookFormat | string | null | undefined)[]
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of formats) {
    if (raw === null || raw === undefined) continue;
    const rawText = typeof raw === 'string' ? raw.trim() : raw.name?.trim() || '';
    if (!rawText) continue;

    const canonical = canonicalizeBookFormat(rawText);
    const key = canonical.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(canonical);
    }
  }

  return result;
}

/**
 * Returns the deduplicated, canonicalized list of formats owned for a book,
 * falling back to `[book.format]` when `formats` is absent/empty, and defaulting to `['Físico']`.
 */
export function getBookFormats(book?: Pick<Book, 'format' | 'formats'> | null): string[] {
  if (book?.formats && book.formats.length > 0) {
    const deduped = deduplicateBookFormats(book.formats);
    if (deduped.length > 0) {
      return deduped;
    }
  }

  if (book?.format !== undefined && book.format !== null) {
    const deduped = deduplicateBookFormats([book.format]);
    if (deduped.length > 0) {
      return deduped;
    }
  }

  return ['Físico'];
}

/**
 * Checks whether any owned format of a book matches the active format filter (`'all'` matches everything).
 */
export function matchesBookFormats(
  book: Pick<Book, 'format' | 'formats'> | null | undefined,
  filterFormat: string
): boolean {
  if (!filterFormat || filterFormat === 'all') return true;
  return getBookFormats(book).some((fmt) => matchesFormat(fmt, filterFormat));
}

/**
 * Immutably appends a format to a book without duplicates and keeps `format` synced to the primary format.
 */
export function withAddedBookFormat<
  T extends { format?: BookFormat | string; formats?: (BookFormat | string)[] },
>(book: T, formatToAdd: BookFormat | string): T {
  const existing = getBookFormats(book);
  const nextFormats = deduplicateBookFormats([...existing, formatToAdd]);
  const primary = nextFormats[0] ?? 'Físico';

  return {
    ...book,
    formats: nextFormats,
    format: primary,
  };
}
