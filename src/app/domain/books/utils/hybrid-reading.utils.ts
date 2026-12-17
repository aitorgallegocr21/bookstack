import { AnnualProgress, Book, ReadingLog } from '@domain/books/models/book.model';

export const MAX_INFERRED_SPAN_DAYS = 366;
const MIN_HYBRID_ACTIVITY_YEAR = 1900;

export interface HybridReadingEntry {
  bookId: string;
  date: string;
  monthKey: string;
  year: number;
  pages: number;
  isInferred: boolean;
  countsAsSession: boolean;
}

export interface ParsedReadingLogEntry {
  log: ReadingLog;
  isoDate: string;
  monthKey: string;
  year: number;
}

export interface HybridDistributionResult {
  parsedLogs: ParsedReadingLogEntry[];
  entries: HybridReadingEntry[];
}

/**
 * Formats a Date into a local YYYY-MM-DD ISO date string.
 */
export function formatLocalDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Extracts a YYYY-MM-DD local ISO date string from a date or ISO timestamp.
 */
export function extractLocalIsoDate(rawDate?: string): string | null {
  if (!rawDate) {
    return null;
  }
  const match = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return formatLocalDateIso(parsed);
  }
  return null;
}

/**
 * Extracts the numeric year from a YYYY-MM-DD ISO date string.
 */
export function extractYearFromIsoDate(isoDate: string): number {
  return Number.parseInt(isoDate.slice(0, 4), 10);
}

function isValidActivityYear(year: number, referenceDate: Date): boolean {
  return (
    Number.isInteger(year) &&
    year >= MIN_HYBRID_ACTIVITY_YEAR &&
    year <= referenceDate.getFullYear() + 1
  );
}

/**
 * Enumerates inclusive calendar dates (YYYY-MM-DD) between startIso and endIso,
 * capped to at most MAX_INFERRED_SPAN_DAYS trailing days.
 */
function buildCappedSpanDates(startIso: string, endIso: string): string[] {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }

  const msPerDay = 86_400_000;
  const totalDays = Math.round((end.getTime() - start.getTime()) / msPerDay) + 1;
  const effectiveStart =
    totalDays > MAX_INFERRED_SPAN_DAYS
      ? new Date(end.getFullYear(), end.getMonth(), end.getDate() - (MAX_INFERRED_SPAN_DAYS - 1))
      : start;

  const dates: string[] = [];
  const cursor = new Date(effectiveStart.getTime());
  while (cursor <= end) {
    dates.push(formatLocalDateIso(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

/**
 * Distributes `totalPages` as integers across `targetDates` without generating 0-page entries.
 * Guarantees the sum of distributed pages equals `totalPages`.
 */
function distributePagesAcrossDates(
  bookId: string,
  totalPages: number,
  targetDates: readonly string[]
): HybridReadingEntry[] {
  if (totalPages <= 0 || targetDates.length === 0) {
    return [];
  }

  const count = targetDates.length;

  if (count > totalPages) {
    const entries: HybridReadingEntry[] = [];
    for (let k = 0; k < totalPages; k++) {
      const idx = Math.floor((k * count) / totalPages);
      const date = targetDates[idx];
      entries.push({
        bookId,
        date,
        monthKey: date.slice(0, 7),
        year: extractYearFromIsoDate(date),
        pages: 1,
        isInferred: true,
        countsAsSession: true,
      });
    }
    return entries;
  }

  const base = Math.floor(totalPages / count);
  const remainder = totalPages % count;
  const entries: HybridReadingEntry[] = [];

  for (let i = 0; i < count; i++) {
    const extra =
      remainder > 0 &&
      Math.floor(((i + 1) * remainder) / count) > Math.floor((i * remainder) / count)
        ? 1
        : 0;
    const pages = base + extra;
    const date = targetDates[i];
    entries.push({
      bookId,
      date,
      monthKey: date.slice(0, 7),
      year: extractYearFromIsoDate(date),
      pages,
      isInferred: true,
      countsAsSession: true,
    });
  }

  return entries;
}

/**
 * Builds the hybrid dataset combining explicit ReadingLogs with proportional inferred
 * daily page distributions for unlogged or partially-logged books.
 */
export function buildHybridReadingEntries(
  books: readonly Book[],
  logs: readonly ReadingLog[],
  referenceDate: Date = new Date()
): HybridDistributionResult {
  const parsedLogs: ParsedReadingLogEntry[] = [];
  const loggedPagesByBook = new Map<string, number>();
  const loggedDatesByBook = new Map<string, Set<string>>();
  const entries: HybridReadingEntry[] = [];

  for (const log of logs) {
    const isoDate = extractLocalIsoDate(log.date);
    if (!isoDate) {
      continue;
    }
    const monthKey = isoDate.slice(0, 7);
    const year = extractYearFromIsoDate(isoDate);
    parsedLogs.push({ log, isoDate, monthKey, year });

    if (log.pagesRead > 0) {
      loggedPagesByBook.set(log.bookId, (loggedPagesByBook.get(log.bookId) ?? 0) + log.pagesRead);
      let dateSet = loggedDatesByBook.get(log.bookId);
      if (!dateSet) {
        dateSet = new Set<string>();
        loggedDatesByBook.set(log.bookId, dateSet);
      }
      dateSet.add(isoDate);

      entries.push({
        bookId: log.bookId,
        date: isoDate,
        monthKey,
        year,
        pages: log.pagesRead,
        isInferred: false,
        countsAsSession: true,
      });
    }
  }

  const refIso = formatLocalDateIso(referenceDate);

  for (const book of books) {
    if (book.status === 'pending' && book.currentPage <= 0) {
      continue;
    }

    const effectivePages =
      book.status === 'completed' && book.currentPage === 0
        ? Math.max(book.totalPages, 0)
        : Math.max(book.currentPage, 0);

    if (effectivePages <= 0) {
      continue;
    }

    const loggedForBook = loggedPagesByBook.get(book.id) ?? 0;
    if (loggedForBook >= effectivePages) {
      continue;
    }

    const remainingPages = effectivePages - loggedForBook;
    const rawEndIso =
      book.status === 'completed'
        ? extractLocalIsoDate(book.endDate || book.updatedAt || book.createdAt)
        : extractLocalIsoDate(book.endDate || book.updatedAt || book.createdAt) ||
          (book.status === 'reading' ? refIso : null);

    if (!rawEndIso || !isValidActivityYear(extractYearFromIsoDate(rawEndIso), referenceDate)) {
      continue;
    }

    const rawStartIso = extractLocalIsoDate(book.startDate);
    const validStartIso =
      rawStartIso && isValidActivityYear(extractYearFromIsoDate(rawStartIso), referenceDate)
        ? rawStartIso
        : rawEndIso;

    const spanStartIso = validStartIso <= rawEndIso ? validStartIso : rawEndIso;
    const spanDates = buildCappedSpanDates(spanStartIso, rawEndIso);

    if (spanDates.length === 0) {
      continue;
    }

    const loggedDates = loggedDatesByBook.get(book.id);
    const unloggedDays = loggedDates ? spanDates.filter((d) => !loggedDates.has(d)) : spanDates;

    if (unloggedDays.length === 0) {
      entries.push({
        bookId: book.id,
        date: rawEndIso,
        monthKey: rawEndIso.slice(0, 7),
        year: extractYearFromIsoDate(rawEndIso),
        pages: remainingPages,
        isInferred: true,
        countsAsSession: false,
      });
      continue;
    }

    entries.push(...distributePagesAcrossDates(book.id, remainingPages, unloggedDays));
  }

  return { parsedLogs, entries };
}

/**
 * Single Source of Truth for current-year completed books and hybrid pages read,
 * shared between the Home Dashboard (`ReadingStatsService`) and `/stats` (`AnalyticsService`).
 */
export function computeAnnualHybridProgress(
  books: readonly Book[],
  logs: readonly ReadingLog[],
  referenceDate: Date = new Date()
): AnnualProgress {
  const currentYear = referenceDate.getFullYear();
  const refIso = formatLocalDateIso(referenceDate);

  let completedBooks = 0;
  for (const book of books) {
    if (book.status === 'discarded') {
      continue;
    }
    if (book.status === 'completed') {
      const completionIso = extractLocalIsoDate(book.endDate || book.updatedAt || book.createdAt);
      if (
        completionIso &&
        extractYearFromIsoDate(completionIso) === currentYear &&
        completionIso <= refIso
      ) {
        completedBooks += 1;
      }
    }
    if (book.readHistory?.length) {
      for (const session of book.readHistory) {
        const sessionIso = extractLocalIsoDate(session.finishDate);
        if (
          sessionIso &&
          extractYearFromIsoDate(sessionIso) === currentYear &&
          sessionIso <= refIso
        ) {
          completedBooks += 1;
        }
      }
    }
  }

  const { entries } = buildHybridReadingEntries(books, logs, referenceDate);
  let pagesRead = 0;
  for (const entry of entries) {
    if (entry.year === currentYear && entry.date <= refIso) {
      pagesRead += entry.pages;
    }
  }

  return {
    year: currentYear,
    completedBooks,
    pagesRead,
  };
}
