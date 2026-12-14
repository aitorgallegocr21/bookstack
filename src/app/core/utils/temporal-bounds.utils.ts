export const MIN_READING_ACTIVITY_YEAR = 1900;
export const MIN_HISTORICAL_PUBLICATION_YEAR = 1;

export interface ReadingYearBookLike {
  id: string;
  startDate?: string | null;
  endDate?: string | null;
}

export interface ReadingYearLogLike {
  bookId: string;
  date: string;
  pagesRead: number;
}

/**
 * Maximum allowed year for reading activity and publication dates (`currentYear + 1`).
 */
export function getMaxAllowedYear(referenceDate: Date = new Date()): number {
  return referenceDate.getFullYear() + 1;
}

/**
 * Validates whether a year is within standard personal reading activity bounds `[1900..currentYear + 1]`.
 */
export function isValidReadingActivityYear(
  year: number,
  referenceDate: Date = new Date()
): boolean {
  return (
    Number.isInteger(year) &&
    year >= MIN_READING_ACTIVITY_YEAR &&
    year <= getMaxAllowedYear(referenceDate)
  );
}

/**
 * Extracts the 4-digit year from an ISO date prefix (`YYYY-MM-DD...`), or `null` if not parseable.
 */
export function extractYearFromIsoPrefix(rawDate?: string | null): number | null {
  if (!rawDate) {
    return null;
  }
  const match = rawDate.trim().match(/^(\d{4})-/);
  if (!match) {
    return null;
  }
  const year = Number.parseInt(match[1], 10);
  return Number.isFinite(year) ? year : null;
}

/**
 * Builds a single-pass map of `bookId -> Set<readingYear>` from book dates and positive-page reading logs.
 */
export function buildReadingYearsByBookMap(
  books: readonly ReadingYearBookLike[],
  logs: readonly ReadingYearLogLike[],
  referenceDate: Date = new Date()
): Map<string, Set<number>> {
  const yearsByBook = new Map<string, Set<number>>();
  const addYear = (bookId: string, rawDate?: string | null): void => {
    const year = extractYearFromIsoPrefix(rawDate);
    if (year === null || !isValidReadingActivityYear(year, referenceDate)) {
      return;
    }
    let set = yearsByBook.get(bookId);
    if (!set) {
      set = new Set<number>();
      yearsByBook.set(bookId, set);
    }
    set.add(year);
  };

  for (const book of books) {
    addYear(book.id, book.startDate);
    addYear(book.id, book.endDate);
  }

  for (const log of logs) {
    if (log.pagesRead > 0) {
      addYear(log.bookId, log.date);
    }
  }

  return yearsByBook;
}
