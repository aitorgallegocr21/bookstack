import { Book } from '@domain/books/models/book.model';
import { EbookFormat } from '@domain/books/models/ebook.model';

export interface StructuredEbookPathOptions {
  unknownAuthorLabel?: string;
  untitledBookLabel?: string;
}

const MAX_PATH_SEGMENT_LENGTH = 120;
// Reserved Windows/POSIX filename characters and ASCII control chars (0x00-0x1f, 0x7f).
const UNSAFE_FS_CHARS_REGEX = /[<>:"/\\|?*\u0000-\u001f\u007f]+/g;
const TRAILING_DOTS_OR_SPACES_REGEX = /[\s.]+$/;
const COLLAPSE_WHITESPACE_REGEX = /\s+/g;

/**
 * Sanitizes a single path segment (folder or base filename) for cross-OS ZIP extraction.
 * Strips reserved characters, collapses whitespace, trims trailing dots/spaces, and caps length.
 */
export function sanitizePathSegment(
  raw: string | undefined | null,
  fallback: string,
  maxLength = MAX_PATH_SEGMENT_LENGTH
): string {
  const cleaned = (raw ?? '')
    .replace(UNSAFE_FS_CHARS_REGEX, ' ')
    .replace(COLLAPSE_WHITESPACE_REGEX, ' ')
    .trim()
    .replace(TRAILING_DOTS_OR_SPACES_REGEX, '');

  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return fallback;
  }

  const capped = cleaned.slice(0, maxLength).trim().replace(TRAILING_DOTS_OR_SPACES_REGEX, '');
  if (!capped || capped === '.' || capped === '..') {
    return fallback;
  }

  return capped;
}

/**
 * Formats a positive saga volume number with a two-digit zero-padded integer part
 * (e.g., `1` -> `'01'`, `1.5` -> `'01.5'`, `12` -> `'12'`).
 */
export function formatSagaVolumePrefix(volume: number | undefined | null): string | null {
  if (typeof volume !== 'number' || !Number.isFinite(volume) || volume <= 0) {
    return null;
  }

  const normalized = Number(volume.toFixed(4));
  const raw = normalized.toString();
  const [intPart, fracPart] = raw.split('.');
  const paddedInt = intPart.padStart(2, '0');
  return fracPart ? `${paddedInt}.${fracPart}` : paddedInt;
}

/**
 * Builds a deterministic, collision-free archive path for an attached eBook:
 * - Saga book with volume: `<Author>/<Saga>/01 - <Title>.<ext>`
 * - Saga book without volume: `<Author>/<Saga>/<Title>.<ext>`
 * - Standalone book: `<Author>/<Title>.<ext>`
 */
export function buildStructuredEbookPath(
  book: Pick<Book, 'title' | 'author' | 'series'>,
  format: EbookFormat,
  usedPaths: Set<string>,
  options?: StructuredEbookPathOptions
): string {
  const unknownAuthor = options?.unknownAuthorLabel ?? 'Unknown Author';
  const untitledBook = options?.untitledBookLabel ?? 'Untitled';

  const authorSegment = sanitizePathSegment(book.author, unknownAuthor);
  const titleSegment = sanitizePathSegment(book.title, untitledBook);
  const rawSeriesName = book.series?.name?.trim();
  const sagaSegment = rawSeriesName ? sanitizePathSegment(rawSeriesName, '') : '';

  const volumePrefix = sagaSegment ? formatSagaVolumePrefix(book.series?.volumeNumber) : null;
  const baseFileName = volumePrefix ? `${volumePrefix} - ${titleSegment}` : titleSegment;
  const folderPath = sagaSegment ? `${authorSegment}/${sagaSegment}` : authorSegment;

  let candidate = `${folderPath}/${baseFileName}.${format}`;
  let suffix = 2;
  while (usedPaths.has(candidate.toLowerCase())) {
    candidate = `${folderPath}/${baseFileName} (${suffix}).${format}`;
    suffix++;
  }

  usedPaths.add(candidate.toLowerCase());
  return candidate;
}
