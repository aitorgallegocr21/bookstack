import { Book, ReadingLog, StreakInfo } from '@domain/books/models/book.model';
import { getBookFormats, normalizeBookFormat } from '@domain/books/utils/book-format.utils';
import { normalizeBookRating } from '../../books/utils/book-form.utils';
import { isValidReadingActivityYear } from '../../books/utils/temporal-bounds.utils';
import { AnalyticsFormatKey, AnalyticsPeriodMode } from '../models/analytics.model';
import { formatLocalIsoDate } from './analytics-metrics.utils';
import {
  buildHybridReadingEntries,
  HybridReadingEntry,
  ParsedReadingLogEntry,
} from './hybrid-distribution.utils';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface PeriodWindow {
  mode: AnalyticsPeriodMode;
  targetYear: number;
  startMonthKey: string | null;
  endMonthKey: string | null;
  startIsoDate: string | null;
  endIsoDate: string | null;
  rollingMonths: string[];
  spanDays: number;
}

export interface CompletedBookEntry {
  book: Book;
  completionIso: string;
  monthKey: string;
  year: number;
}

export interface BaseHybridData {
  allBooks: readonly Book[];
  allLogs: readonly ReadingLog[];
  parsedLogs: readonly ParsedReadingLogEntry[];
  allHybridEntries: readonly HybridReadingEntry[];
  allCompletedBooks: readonly CompletedBookEntry[];
  streakInfo: StreakInfo;
}

export interface HybridDataset extends BaseHybridData {
  periodEntries: readonly HybridReadingEntry[];
  periodLogs: readonly ParsedReadingLogEntry[];
  completedBooksInPeriod: readonly CompletedBookEntry[];
  periodBooks: Book[];
  pagesByBookInPeriod: Map<string, number>;
  effectiveSpanDays: number;
}

export function extractIsoDate(rawDate?: string): string | null {
  if (!rawDate) return null;
  const match = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(rawDate);
  return !Number.isNaN(parsed.getTime()) ? formatLocalIsoDate(parsed) : null;
}

export function extractYearFromIso(isoDate: string): number {
  return parseInt(isoDate.slice(0, 4), 10);
}

export function formatMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function buildYearMonthKeys(year: number): string[] {
  return Array.from({ length: 12 }, (_, idx) => `${year}-${String(idx + 1).padStart(2, '0')}`);
}

export function inclusiveDaysBetween(start: Date, end: Date): number {
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const diff = Math.round((endDay.getTime() - startDay.getTime()) / MS_PER_DAY) + 1;
  return Math.max(1, diff);
}

export function mapAnalyticsFormatKey(format: Book['format']): AnalyticsFormatKey {
  const normalized = normalizeBookFormat(format).toLowerCase();
  if (normalized === 'ebook' || normalized === 'e-book' || normalized === 'digital') return 'ebook';
  if (normalized === 'audiolibro' || normalized === 'audiobook') return 'audiobook';
  return 'physical';
}

export function mapAnalyticsFormatKeys(
  book: Pick<Book, 'format' | 'formats'>
): AnalyticsFormatKey[] {
  const keys = new Set<AnalyticsFormatKey>();
  for (const fmt of getBookFormats(book)) {
    keys.add(mapAnalyticsFormatKey(fmt));
  }
  return Array.from(keys);
}

export function computeAverageBookRating(books: readonly Book[]): number {
  let sum = 0;
  let count = 0;
  for (const book of books) {
    const rating = normalizeBookRating(book.rating);
    if (rating !== undefined && rating > 0) {
      sum += rating;
      count += 1;
    }
  }
  return count > 0 ? Math.round((sum / count) * 10) / 10 : 0;
}

export function collectAvailableYears(
  books: readonly Book[],
  logs: readonly ReadingLog[],
  refDate: Date
): number[] {
  const years = new Set<number>([refDate.getFullYear()]);
  for (const book of books) {
    for (const rawDate of [book.startDate, book.endDate, book.createdAt, book.updatedAt]) {
      const isoDate = extractIsoDate(rawDate);
      if (isoDate) {
        const year = extractYearFromIso(isoDate);
        if (isValidReadingActivityYear(year, refDate)) years.add(year);
      }
    }
    if (book.readHistory?.length) {
      for (const session of book.readHistory) {
        for (const rawDate of [session.startDate, session.finishDate]) {
          const isoDate = extractIsoDate(rawDate);
          if (isoDate) {
            const year = extractYearFromIso(isoDate);
            if (isValidReadingActivityYear(year, refDate)) years.add(year);
          }
        }
      }
    }
  }
  for (const log of logs) {
    const isoDate = extractIsoDate(log.date);
    if (isoDate) {
      const year = extractYearFromIso(isoDate);
      if (isValidReadingActivityYear(year, refDate)) years.add(year);
    }
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function computePeriodWindow(
  mode: AnalyticsPeriodMode,
  selectedYear: number,
  refDate: Date
): PeriodWindow {
  const refYear = refDate.getFullYear();

  if (mode === 'current-year') {
    return {
      mode,
      targetYear: refYear,
      startMonthKey: `${refYear}-01`,
      endMonthKey: `${refYear}-12`,
      startIsoDate: `${refYear}-01-01`,
      endIsoDate: formatLocalIsoDate(refDate),
      rollingMonths: [],
      spanDays: inclusiveDaysBetween(new Date(refYear, 0, 1), refDate),
    };
  }

  if (mode === 'specific-year') {
    const endOfYear = selectedYear === refYear ? refDate : new Date(selectedYear, 11, 31);
    return {
      mode,
      targetYear: selectedYear,
      startMonthKey: `${selectedYear}-01`,
      endMonthKey: `${selectedYear}-12`,
      startIsoDate: `${selectedYear}-01-01`,
      endIsoDate: `${selectedYear}-12-31`,
      rollingMonths: [],
      spanDays:
        selectedYear > refYear ? 1 : inclusiveDaysBetween(new Date(selectedYear, 0, 1), endOfYear),
    };
  }

  if (mode === 'last-12-months') {
    const rollingMonths: string[] = [];
    const startMonthDate = new Date(refYear, refDate.getMonth() - 11, 1);
    for (let offset = 11; offset >= 0; offset--) {
      rollingMonths.push(formatMonthKey(new Date(refYear, refDate.getMonth() - offset, 1)));
    }
    return {
      mode,
      targetYear: refYear,
      startMonthKey: rollingMonths[0],
      endMonthKey: rollingMonths[rollingMonths.length - 1],
      startIsoDate: formatLocalIsoDate(startMonthDate),
      endIsoDate: formatLocalIsoDate(refDate),
      rollingMonths,
      spanDays: inclusiveDaysBetween(startMonthDate, refDate),
    };
  }

  return {
    mode: 'all-time',
    targetYear: refYear,
    startMonthKey: null,
    endMonthKey: null,
    startIsoDate: null,
    endIsoDate: null,
    rollingMonths: [],
    spanDays: 1,
  };
}

export function computePreviousPeriodWindow(
  mode: AnalyticsPeriodMode,
  selectedYear: number,
  refDate: Date
): PeriodWindow | null {
  if (mode === 'all-time') return null;
  const refYear = refDate.getFullYear();

  if (mode === 'current-year') {
    const prevYear = refYear - 1;
    const lastDayOfMonth = new Date(prevYear, refDate.getMonth() + 1, 0).getDate();
    const prevEquivalentEnd = new Date(
      prevYear,
      refDate.getMonth(),
      Math.min(refDate.getDate(), lastDayOfMonth)
    );
    return {
      mode: 'specific-year',
      targetYear: prevYear,
      startMonthKey: `${prevYear}-01`,
      endMonthKey: formatMonthKey(prevEquivalentEnd),
      startIsoDate: `${prevYear}-01-01`,
      endIsoDate: formatLocalIsoDate(prevEquivalentEnd),
      rollingMonths: [],
      spanDays: inclusiveDaysBetween(new Date(prevYear, 0, 1), prevEquivalentEnd),
    };
  }

  if (mode === 'specific-year') {
    const prevYear = selectedYear - 1;
    return {
      mode: 'specific-year',
      targetYear: prevYear,
      startMonthKey: `${prevYear}-01`,
      endMonthKey: `${prevYear}-12`,
      startIsoDate: `${prevYear}-01-01`,
      endIsoDate: `${prevYear}-12-31`,
      rollingMonths: [],
      spanDays: inclusiveDaysBetween(new Date(prevYear, 0, 1), new Date(prevYear, 11, 31)),
    };
  }

  const rollingMonths: string[] = [];
  const startMonthDate = new Date(refYear, refDate.getMonth() - 23, 1);
  const endMonthDate = new Date(refYear, refDate.getMonth() - 11, 0);
  for (let offset = 23; offset >= 12; offset--) {
    rollingMonths.push(formatMonthKey(new Date(refYear, refDate.getMonth() - offset, 1)));
  }

  return {
    mode: 'last-12-months',
    targetYear: refYear - 1,
    startMonthKey: rollingMonths[0],
    endMonthKey: rollingMonths[rollingMonths.length - 1],
    startIsoDate: formatLocalIsoDate(startMonthDate),
    endIsoDate: formatLocalIsoDate(endMonthDate),
    rollingMonths,
    spanDays: inclusiveDaysBetween(startMonthDate, endMonthDate),
  };
}

export function isIsoDateInWindow(
  isoDate: string,
  monthKey: string,
  year: number,
  window: PeriodWindow
): boolean {
  if (window.mode === 'all-time') return true;
  if (window.startIsoDate && window.endIsoDate) {
    if (window.mode === 'current-year' || window.mode === 'specific-year') {
      return year === window.targetYear && isoDate <= window.endIsoDate;
    }
    return isoDate >= window.startIsoDate && isoDate <= window.endIsoDate;
  }
  if (window.mode === 'current-year' || window.mode === 'specific-year') {
    return year === window.targetYear;
  }
  if (!window.startMonthKey || !window.endMonthKey) return false;
  return monthKey >= window.startMonthKey && monthKey <= window.endMonthKey;
}

function getBookAnchorDate(book: Book): string | undefined {
  if (book.status === 'completed' || book.status === 'abandoned') {
    return book.endDate || book.updatedAt || book.createdAt;
  }
  return book.updatedAt || book.startDate || book.createdAt;
}

export function filterBooksForWindow(
  books: readonly Book[],
  booksWithEntries: ReadonlySet<string>,
  window: PeriodWindow
): Book[] {
  if (window.mode === 'all-time') return books.filter((book) => book.status !== 'discarded');
  return books.filter((book) => {
    if (book.status === 'discarded') return false;
    if (booksWithEntries.has(book.id)) return true;
    if (
      book.readHistory?.some((session) => {
        const sessionIso = extractIsoDate(session.finishDate);
        return sessionIso
          ? isIsoDateInWindow(
              sessionIso,
              sessionIso.slice(0, 7),
              extractYearFromIso(sessionIso),
              window
            )
          : false;
      })
    ) {
      return true;
    }
    const anchorIso = extractIsoDate(getBookAnchorDate(book));
    if (!anchorIso) return false;
    return isIsoDateInWindow(
      anchorIso,
      anchorIso.slice(0, 7),
      extractYearFromIso(anchorIso),
      window
    );
  });
}

const EMPTY_STREAK_INFO: StreakInfo = {
  currentStreak: 0,
  longestStreak: 0,
  hasReadToday: false,
  weeklyActivity: [],
};

export function buildBaseHybridData(
  books: readonly Book[],
  logs: readonly ReadingLog[],
  refDate: Date,
  calculateStreakInfo: (logs: ReadingLog[], refDate: Date) => StreakInfo = () => EMPTY_STREAK_INFO
): BaseHybridData {
  const { parsedLogs, entries: allHybridEntries } = buildHybridReadingEntries(books, logs, refDate);
  const inferredLogsForStreaks: ReadingLog[] = [];
  for (let i = 0; i < allHybridEntries.length; i++) {
    const entry = allHybridEntries[i];
    if (entry.isInferred && entry.countsAsSession && entry.pages > 0) {
      inferredLogsForStreaks.push({
        id: `inferred-${entry.bookId}-${entry.date}-${i}`,
        bookId: entry.bookId,
        date: entry.date,
        pagesRead: entry.pages,
        createdAt: `${entry.date}T12:00:00Z`,
      });
    }
  }
  const hybridLogsForStreaks =
    inferredLogsForStreaks.length > 0 ? [...logs, ...inferredLogsForStreaks] : [...logs];

  const allCompletedBooks: CompletedBookEntry[] = [];
  for (const book of books) {
    if (book.status === 'discarded') continue;
    if (book.status === 'completed') {
      const completionIso = extractIsoDate(book.endDate || book.updatedAt || book.createdAt);
      if (completionIso) {
        allCompletedBooks.push({
          book,
          completionIso,
          monthKey: completionIso.slice(0, 7),
          year: extractYearFromIso(completionIso),
        });
      }
    }
    if (book.readHistory?.length) {
      for (const session of book.readHistory) {
        const sessionIso = extractIsoDate(session.finishDate);
        if (!sessionIso) continue;
        allCompletedBooks.push({
          book,
          completionIso: sessionIso,
          monthKey: sessionIso.slice(0, 7),
          year: extractYearFromIso(sessionIso),
        });
      }
    }
  }

  return {
    allBooks: books,
    allLogs: hybridLogsForStreaks,
    parsedLogs,
    allHybridEntries,
    allCompletedBooks,
    streakInfo: calculateStreakInfo(hybridLogsForStreaks, refDate),
  };
}

export function buildPeriodDataset(
  base: BaseHybridData,
  window: PeriodWindow,
  refDate: Date
): HybridDataset {
  const { allBooks, parsedLogs, allHybridEntries, allCompletedBooks } = base;

  const periodEntries: HybridReadingEntry[] = [];
  const pagesByBookInPeriod = new Map<string, number>();
  const booksWithPeriodEntries = new Set<string>();
  for (const entry of allHybridEntries) {
    if (!isIsoDateInWindow(entry.date, entry.monthKey, entry.year, window)) continue;
    periodEntries.push(entry);
    booksWithPeriodEntries.add(entry.bookId);
    pagesByBookInPeriod.set(
      entry.bookId,
      (pagesByBookInPeriod.get(entry.bookId) ?? 0) + entry.pages
    );
  }

  const periodLogs: ParsedReadingLogEntry[] = [];
  for (const entry of parsedLogs) {
    if (isIsoDateInWindow(entry.isoDate, entry.monthKey, entry.year, window)) {
      periodLogs.push(entry);
    }
  }

  const completedBooksInPeriod: CompletedBookEntry[] = [];
  for (const item of allCompletedBooks) {
    if (isIsoDateInWindow(item.completionIso, item.monthKey, item.year, window)) {
      completedBooksInPeriod.push(item);
    }
  }

  const periodBooks = filterBooksForWindow(allBooks, booksWithPeriodEntries, window);

  let effectiveSpanDays = window.spanDays;
  if (window.mode === 'all-time') {
    let earliestDate = '';
    for (const entry of allHybridEntries) {
      if (
        isValidReadingActivityYear(entry.year, refDate) &&
        (!earliestDate || entry.date < earliestDate)
      ) {
        earliestDate = entry.date;
      }
    }
    for (const book of allBooks) {
      if (book.status === 'discarded') continue;
      const anchor = extractIsoDate(book.startDate || book.createdAt || book.updatedAt);
      if (anchor) {
        const anchorYear = extractYearFromIso(anchor);
        if (
          isValidReadingActivityYear(anchorYear, refDate) &&
          (!earliestDate || anchor < earliestDate)
        ) {
          earliestDate = anchor;
        }
      }
    }
    if (earliestDate) {
      effectiveSpanDays = inclusiveDaysBetween(new Date(`${earliestDate}T00:00:00`), refDate);
    }
  }

  return {
    ...base,
    periodEntries,
    periodLogs,
    completedBooksInPeriod,
    periodBooks,
    pagesByBookInPeriod,
    effectiveSpanDays,
  };
}

export function buildHybridDataset(
  books: readonly Book[],
  logs: readonly ReadingLog[],
  window: PeriodWindow,
  refDate: Date,
  calculateStreakInfo?: (logs: ReadingLog[], refDate: Date) => StreakInfo
): HybridDataset {
  const base = buildBaseHybridData(books, logs, refDate, calculateStreakInfo);
  return buildPeriodDataset(base, window, refDate);
}
