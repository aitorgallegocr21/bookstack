export const MAX_GENRE_TAG_LENGTH = 60;
export const MAX_GENRE_TAGS_COUNT = 30;
export const MAX_SHELF_NAME_LENGTH = 60;
export const MAX_BOOK_SHELVES_COUNT = 20;

export const CURATED_GENRE_SUGGESTIONS: Readonly<Record<'es' | 'en', readonly string[]>> = {
  es: [
    'Ficción',
    'Fantasía',
    'Ciencia ficción',
    'Misterio',
    'Thriller',
    'No ficción',
    'Historia',
    'Biografía',
    'Clásico',
    'Ensayo',
    'Psicología',
    'Poesía',
    'Tecnología',
    'Romance',
    'Terror',
  ],
  en: [
    'Fiction',
    'Fantasy',
    'Science Fiction',
    'Mystery',
    'Thriller',
    'Non-Fiction',
    'History',
    'Biography',
    'Classic',
    'Essay',
    'Psychology',
    'Poetry',
    'Technology',
    'Romance',
    'Horror',
  ],
};

/**
 * Normalizes a single genre/tag string by trimming whitespace,
 * stripping leading `#` symbols, collapsing internal whitespace,
 * and capping at `MAX_GENRE_TAG_LENGTH` (60) characters.
 */
export function normalizeGenreTag(raw: string): string {
  const withoutLeadingHash = raw.trim().replace(/^#+/, '').trim();
  const collapsed = withoutLeadingHash.replace(/\s+/g, ' ').trim();
  if (!collapsed) {
    return '';
  }

  return collapsed.slice(0, MAX_GENRE_TAG_LENGTH).trim();
}

/**
 * Produces a canonical comparison key for case-insensitive and diacritic-insensitive matching.
 */
export function normalizeGenreKey(raw: string): string {
  return normalizeGenreTag(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizeBoundedTagList(
  raw: readonly string[] | undefined,
  maxItems: number,
  maxLength: number
): string[] {
  if (!raw || raw.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const result: string[] = [];

  for (const entry of raw) {
    if (typeof entry !== 'string') {
      continue;
    }

    const normalized = normalizeGenreTag(entry).slice(0, maxLength).trim();
    if (!normalized) {
      continue;
    }

    const key = normalizeGenreKey(normalized);
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(normalized);

    if (result.length >= maxItems) {
      break;
    }
  }

  return result;
}

/**
 * Normalizes a list of genre tags, removing empty values, deduplicating
 * case-insensitively and diacritic-insensitively (preserving first casing),
 * and enforcing the `BookSchema` maximum of 30 tags.
 */
export function normalizeGenreList(raw?: readonly string[]): string[] {
  return normalizeBoundedTagList(raw, MAX_GENRE_TAGS_COUNT, MAX_GENRE_TAG_LENGTH);
}

/**
 * Normalizes a single custom shelf name.
 */
export function normalizeShelfTag(raw: string): string {
  return normalizeGenreTag(raw).slice(0, MAX_SHELF_NAME_LENGTH).trim();
}

/**
 * Produces a canonical comparison key for custom shelf matching.
 */
export function normalizeShelfKey(raw: string): string {
  return normalizeGenreKey(raw);
}

/**
 * Normalizes a list of custom shelf names, deduplicating case/diacritic-insensitively
 * and enforcing the `BookSchema` maximum of 20 shelves per book.
 */
export function normalizeShelfList(raw?: readonly string[]): string[] {
  return normalizeBoundedTagList(raw, MAX_BOOK_SHELVES_COUNT, MAX_SHELF_NAME_LENGTH);
}

/**
 * Splits a raw comma- or semicolon-separated string into normalized, deduplicated genre tags.
 */
export function parseRawGenreInput(raw: string): string[] {
  if (!raw.trim()) {
    return [];
  }

  return normalizeGenreList(raw.split(/[,;]+/));
}
