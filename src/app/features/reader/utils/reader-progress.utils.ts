import { Book, BookStatus } from '@domain/books/models/book.model';

/**
 * Projects a normalized eBook reading fraction (0..1) onto the book's physical page count
 * without ever mutating `totalPages`.
 */
export function projectFractionToPage(fraction: number, totalPages: number): number {
  if (!Number.isFinite(totalPages) || totalPages <= 0) {
    return 0;
  }
  if (!Number.isFinite(fraction) || fraction <= 0) {
    return 0;
  }
  const clampedFraction = Math.min(1, fraction);
  if (clampedFraction >= 0.99) {
    return totalPages;
  }
  return Math.min(totalPages, Math.max(0, Math.round(clampedFraction * totalPages)));
}

/**
 * Computes non-negative pages read during an active reader session.
 */
export function computeSessionPagesDelta(startPage: number, endPage: number): number {
  const safeStart = Number.isFinite(startPage) ? Math.max(0, Math.round(startPage)) : 0;
  const safeEnd = Number.isFinite(endPage) ? Math.max(0, Math.round(endPage)) : 0;
  return Math.max(0, safeEnd - safeStart);
}

/**
 * Determines whether an active reading session has enough progress or duration
 * to be recorded as a ReadingLog entry.
 */
export function shouldFlushReadingSession(activeSeconds: number, pagesDelta: number): boolean {
  const safeSeconds = Number.isFinite(activeSeconds) ? Math.max(0, activeSeconds) : 0;
  const safePages = Number.isFinite(pagesDelta) ? Math.max(0, pagesDelta) : 0;
  return safePages >= 1 || safeSeconds >= 60;
}

/**
 * Resolves a fallback initial fraction when no exact CFI is stored yet,
 * using `ebook.progressFraction` or projecting `book.currentPage / book.totalPages`.
 */
export function resolveInitialReaderFraction(
  book: Pick<Book, 'currentPage' | 'totalPages' | 'ebook'>
): number | null {
  if (book.ebook?.lastCfi) {
    return null;
  }

  const storedFraction = book.ebook?.progressFraction;
  if (typeof storedFraction === 'number' && Number.isFinite(storedFraction) && storedFraction > 0) {
    return Math.min(1, storedFraction);
  }

  if (
    Number.isFinite(book.totalPages) &&
    book.totalPages > 0 &&
    Number.isFinite(book.currentPage) &&
    book.currentPage > 0
  ) {
    return Math.min(1, book.currentPage / book.totalPages);
  }

  return null;
}

/**
 * Computes the next book status from reader progress (`pending` -> `reading` -> `completed`).
 */
export function resolveReaderBookStatus(
  currentStatus: BookStatus,
  fraction: number,
  projectedPage: number,
  totalPages: number
): BookStatus {
  const safeFraction = Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : 0;
  if (safeFraction >= 0.99 || (totalPages > 0 && projectedPage >= totalPages)) {
    return 'completed';
  }
  if (currentStatus === 'pending' && (safeFraction > 0 || projectedPage > 0)) {
    return 'reading';
  }
  return currentStatus;
}

/**
 * Builds a deterministic daily reader-session ReadingLog ID for clean same-day merging.
 */
export function formatReaderLogId(bookId: string, isoDate: string): string {
  return `reader-${bookId}-${isoDate}`.slice(0, 128);
}
