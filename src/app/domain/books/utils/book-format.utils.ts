import { BookFormat } from '@domain/books/models/book.model';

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
