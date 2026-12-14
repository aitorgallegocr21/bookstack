import { formatShortMonth, getLocaleCollator } from '../../../core/utils/date-formatter';
import { ReadingGoals, ReadingLog } from '@domain/books/models/book.model';
import { normalizeBookRating } from '../../books/utils/book-form.utils';
import {
  AnalyticsGoalProjection,
  AnalyticsHeatmapSummary,
  AnalyticsHighlights,
  AnalyticsKpiDeltas,
  AnalyticsKpiSummary,
  AnalyticsTrendPoint,
  WeekdayKey,
  WeekdayPaceItem,
} from '../models/analytics.model';
import {
  buildHeatmapGrid,
  computeDeltaBadge,
  DailyHeatmapInput,
  formatLocalIsoDate,
} from './analytics-metrics.utils';
import {
  BaseHybridData,
  buildYearMonthKeys,
  computeAverageBookRating,
  extractIsoDate,
  filterBooksForWindow,
  HybridDataset,
  inclusiveDaysBetween,
  isIsoDateInWindow,
  MS_PER_DAY,
  PeriodWindow,
} from './analytics-period.utils';

export function computeKpiSummary(
  dataset: HybridDataset,
  prevWindow: PeriodWindow | null,
  refDate: Date,
  calculateStreakInfo: (
    logs: ReadingLog[],
    refDate: Date
  ) => { currentStreak: number; longestStreak: number }
): AnalyticsKpiSummary {
  const {
    allBooks,
    allLogs,
    allHybridEntries,
    allCompletedBooks,
    periodEntries,
    periodLogs,
    completedBooksInPeriod,
    periodBooks,
    effectiveSpanDays,
  } = dataset;

  const completedBooks = completedBooksInPeriod.length;
  const abandonedBooks = periodBooks.filter((book) => book.status === 'abandoned').length;
  const decidedCount = completedBooks + abandonedBooks;
  const completionRatePercent =
    decidedCount > 0 ? Math.round((completedBooks / decidedCount) * 100) : 0;

  const pagesRead = periodEntries.reduce((sum, entry) => sum + entry.pages, 0);
  const averagePagesPerDay =
    pagesRead > 0 ? Math.round((pagesRead / Math.max(1, effectiveSpanDays)) * 10) / 10 : 0;

  let totalTimeMinutes = 0;
  let timedPages = 0;
  let timedMinutes = 0;
  let totalSessionsCount = 0;

  for (const { log } of periodLogs) {
    const minutes = Math.max(log.timeSpentMinutes ?? 0, 0);
    if (log.pagesRead > 0 || minutes > 0) totalSessionsCount += 1;
    totalTimeMinutes += minutes;
    if (minutes > 0 && log.pagesRead > 0) {
      timedPages += log.pagesRead;
      timedMinutes += minutes;
    }
  }

  for (const entry of periodEntries) {
    if (entry.isInferred && entry.countsAsSession && entry.pages > 0) totalSessionsCount += 1;
  }

  const averageSpeedPagesPerHour =
    timedMinutes > 0 ? Math.round((timedPages / timedMinutes) * 60) : 0;

  const activeDates = new Set<string>();
  for (const entry of periodEntries) {
    if (entry.pages > 0) activeDates.add(entry.date);
  }

  const completedPagesSum = completedBooksInPeriod.reduce(
    (sum, item) => sum + Math.max(item.book.totalPages, 0),
    0
  );
  const averagePagesPerCompletedBook =
    completedBooks > 0 ? Math.round(completedPagesSum / completedBooks) : 0;
  const averageRating = computeAverageBookRating(periodBooks);
  const streakInfo = dataset.streakInfo ?? calculateStreakInfo([...allLogs], refDate);

  let deltas: AnalyticsKpiDeltas | null = null;
  if (prevWindow) {
    const prevBooksWithEntries = new Set<string>();
    const prevActiveDates = new Set<string>();
    let prevPagesRead = 0;

    for (const entry of allHybridEntries) {
      if (!isIsoDateInWindow(entry.date, entry.monthKey, entry.year, prevWindow)) continue;
      prevBooksWithEntries.add(entry.bookId);
      prevPagesRead += entry.pages;
      if (entry.pages > 0) prevActiveDates.add(entry.date);
    }

    let prevCompletedBooks = 0;
    for (const item of allCompletedBooks) {
      if (isIsoDateInWindow(item.completionIso, item.monthKey, item.year, prevWindow)) {
        prevCompletedBooks += 1;
      }
    }

    const prevPeriodBooks = filterBooksForWindow(allBooks, prevBooksWithEntries, prevWindow);
    const prevAvgRating = computeAverageBookRating(prevPeriodBooks);

    deltas = {
      completedBooks: computeDeltaBadge(completedBooks, prevCompletedBooks),
      pagesRead: computeDeltaBadge(pagesRead, prevPagesRead),
      activeDaysCount: computeDeltaBadge(activeDates.size, prevActiveDates.size),
      averageRating: computeDeltaBadge(averageRating, prevAvgRating),
    };
  }

  return {
    completedBooks,
    completionRatePercent,
    pagesRead,
    averagePagesPerDay,
    totalTimeMinutes,
    averageSpeedPagesPerHour,
    activeDaysCount: activeDates.size,
    currentStreak: streakInfo.currentStreak,
    longestStreak: streakInfo.longestStreak,
    averageRating,
    averagePagesPerCompletedBook,
    totalSessionsCount,
    deltas,
  };
}

export function computeTrendPoints(
  window: PeriodWindow,
  years: readonly number[],
  locale: string,
  dataset: HybridDataset
): AnalyticsTrendPoint[] {
  const { periodEntries, periodLogs, completedBooksInPeriod } = dataset;

  if (window.mode === 'all-time' && years.length > 1) {
    const minYear = years[years.length - 1];
    const maxYear = years[0];
    const buckets = new Map<string, AnalyticsTrendPoint>();
    for (let year = minYear; year <= maxYear; year++) {
      const key = String(year);
      buckets.set(key, { key, label: key, pages: 0, books: 0, timeMinutes: 0 });
    }
    for (const entry of periodEntries) {
      const bucket = buckets.get(String(entry.year));
      if (bucket) bucket.pages += entry.pages;
    }
    for (const item of completedBooksInPeriod) {
      const bucket = buckets.get(String(item.year));
      if (bucket) bucket.books += 1;
    }
    for (const entry of periodLogs) {
      const bucket = buckets.get(String(entry.year));
      if (bucket) bucket.timeMinutes += Math.max(entry.log.timeSpentMinutes ?? 0, 0);
    }
    return Array.from(buckets.values());
  }

  const monthKeys =
    window.mode === 'last-12-months'
      ? window.rollingMonths
      : buildYearMonthKeys(
          window.mode === 'all-time' ? (years[0] ?? window.targetYear) : window.targetYear
        );

  const buckets = new Map<string, AnalyticsTrendPoint>();
  for (const monthKey of monthKeys) {
    buckets.set(monthKey, {
      key: monthKey,
      label: formatShortMonth(monthKey, locale),
      pages: 0,
      books: 0,
      timeMinutes: 0,
    });
  }
  for (const entry of periodEntries) {
    const bucket = buckets.get(entry.monthKey);
    if (bucket) bucket.pages += entry.pages;
  }
  for (const item of completedBooksInPeriod) {
    const bucket = buckets.get(item.monthKey);
    if (bucket) bucket.books += 1;
  }
  for (const entry of periodLogs) {
    const bucket = buckets.get(entry.monthKey);
    if (bucket) bucket.timeMinutes += Math.max(entry.log.timeSpentMinutes ?? 0, 0);
  }
  return Array.from(buckets.values());
}

export function computeHeatmapSummary(
  window: PeriodWindow,
  refDate: Date,
  dataset: HybridDataset
): AnalyticsHeatmapSummary {
  const refIso = formatLocalIsoDate(refDate);
  const { periodEntries, periodLogs, completedBooksInPeriod } = dataset;
  const dailyMap = new Map<string, DailyHeatmapInput>();
  const ensureDay = (dateIso: string): DailyHeatmapInput => {
    let item = dailyMap.get(dateIso);
    if (!item) {
      item = { pages: 0, booksCount: 0, timeMinutes: 0 };
      dailyMap.set(dateIso, item);
    }
    return item;
  };

  for (const entry of periodEntries) {
    if (entry.pages > 0) {
      const day = ensureDay(entry.date);
      day.pages += entry.pages;
      if (entry.isInferred) day.hasInferredPages = true;
      else day.hasExplicitPages = true;
    }
  }
  for (const item of completedBooksInPeriod) ensureDay(item.completionIso).booksCount += 1;
  for (const { log, isoDate } of periodLogs) {
    const minutes = Math.max(log.timeSpentMinutes ?? 0, 0);
    if (minutes > 0) ensureDay(isoDate).timeMinutes += minutes;
  }

  if (window.mode === 'current-year' || window.mode === 'specific-year') {
    const year = window.targetYear;
    const isCurrentYear = year === refDate.getFullYear();
    return buildHeatmapGrid(`${year}-01-01`, `${year}-12-31`, dailyMap, (iso) =>
      isCurrentYear ? iso <= refIso : true
    );
  }

  const rollingStart = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() - 364);
  return buildHeatmapGrid(formatLocalIsoDate(rollingStart), refIso, dailyMap, () => true);
}

export function computeGoalProjection(
  goals: ReadingGoals,
  refDate: Date,
  dataset: BaseHybridData
): AnalyticsGoalProjection {
  const { allHybridEntries, allCompletedBooks } = dataset;
  const goalYear = goals.year;
  let currentBooks = 0;
  for (const item of allCompletedBooks) {
    if (item.year === goalYear) currentBooks += 1;
  }
  let currentPages = 0;
  for (const entry of allHybridEntries) {
    if (entry.year === goalYear) currentPages += entry.pages;
  }

  const startOfYear = new Date(goalYear, 0, 1);
  const daysInYear = inclusiveDaysBetween(startOfYear, new Date(goalYear, 11, 31));
  const refYear = refDate.getFullYear();
  const elapsedDays =
    refYear > goalYear
      ? daysInYear
      : refYear < goalYear
        ? 1
        : inclusiveDaysBetween(startOfYear, refDate);

  const expectedBooksAtDate = (goals.targetBooks * elapsedDays) / daysInYear;
  const expectedPagesAtDate = (goals.targetPages * elapsedDays) / daysInYear;
  const remainingDays = Math.max(1, daysInYear - elapsedDays);

  return {
    year: goalYear,
    targetBooks: goals.targetBooks,
    targetPages: goals.targetPages,
    currentBooks,
    currentPages,
    elapsedYearPercent: Math.round((elapsedDays / daysInYear) * 100),
    booksPercent:
      goals.targetBooks > 0
        ? Math.min(100, Math.round((currentBooks / goals.targetBooks) * 100))
        : 0,
    pagesPercent:
      goals.targetPages > 0
        ? Math.min(100, Math.round((currentPages / goals.targetPages) * 100))
        : 0,
    projectedBooks: elapsedDays > 0 ? Math.round((currentBooks / elapsedDays) * daysInYear) : 0,
    projectedPages: elapsedDays > 0 ? Math.round((currentPages / elapsedDays) * daysInYear) : 0,
    booksAheadOrBehind: Math.round((currentBooks - expectedBooksAtDate) * 10) / 10,
    pagesAheadOrBehind: Math.round(currentPages - expectedPagesAtDate),
    requiredPagesPerDay:
      currentPages >= goals.targetPages
        ? 0
        : Math.ceil((goals.targetPages - currentPages) / remainingDays),
    onTrackBooks: currentBooks >= expectedBooksAtDate,
    onTrackPages: currentPages >= expectedPagesAtDate,
  };
}

export function computeHighlights(dataset: HybridDataset): AnalyticsHighlights {
  const { periodEntries, completedBooksInPeriod, periodBooks } = dataset;
  const pagesByDate = new Map<string, number>();
  for (const entry of periodEntries) {
    if (entry.pages > 0)
      pagesByDate.set(entry.date, (pagesByDate.get(entry.date) ?? 0) + entry.pages);
  }

  let bestDay: AnalyticsHighlights['bestDay'] = null;
  for (const [date, pages] of pagesByDate.entries()) {
    if (!bestDay || pages > bestDay.pages || (pages === bestDay.pages && date > bestDay.date)) {
      bestDay = { date, pages };
    }
  }

  const collator = getLocaleCollator();
  let longestBookCompleted: AnalyticsHighlights['longestBookCompleted'] = null;
  let durationDaysSum = 0;
  let durationBooksCount = 0;

  for (const { book } of completedBooksInPeriod) {
    if (
      book.totalPages > 0 &&
      (!longestBookCompleted ||
        book.totalPages > longestBookCompleted.pages ||
        (book.totalPages === longestBookCompleted.pages &&
          collator.compare(book.title, longestBookCompleted.title) < 0))
    ) {
      longestBookCompleted = { title: book.title, author: book.author, pages: book.totalPages };
    }
    const startIso = extractIsoDate(book.startDate);
    const endIso = extractIsoDate(book.endDate);
    if (startIso && endIso) {
      const startMs = new Date(`${startIso}T00:00:00`).getTime();
      const endMs = new Date(`${endIso}T00:00:00`).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        durationDaysSum += Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY));
        durationBooksCount += 1;
      }
    }
  }

  let topRatedBook: AnalyticsHighlights['topRatedBook'] = null;
  let topRatedPageCount = -1;
  for (const book of periodBooks) {
    const rating = normalizeBookRating(book.rating);
    if (rating === undefined || rating <= 0) continue;
    if (
      !topRatedBook ||
      rating > topRatedBook.rating ||
      (rating === topRatedBook.rating &&
        (book.totalPages > topRatedPageCount ||
          (book.totalPages === topRatedPageCount &&
            collator.compare(book.title, topRatedBook.title) < 0)))
    ) {
      topRatedBook = { title: book.title, author: book.author, rating };
      topRatedPageCount = book.totalPages;
    }
  }

  return {
    bestDay,
    longestBookCompleted,
    averageDaysToFinishBook:
      durationBooksCount > 0 ? Math.round((durationDaysSum / durationBooksCount) * 10) / 10 : null,
    topRatedBook,
  };
}

const WEEKDAY_KEYS: readonly WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function computeWeekdayPace(dataset: HybridDataset): WeekdayPaceItem[] {
  const { periodEntries } = dataset;
  const totals = WEEKDAY_KEYS.map(() => ({ pages: 0, sessionsCount: 0 }));

  for (const entry of periodEntries) {
    if (entry.pages <= 0) continue;
    const date = new Date(`${entry.date}T00:00:00`);
    if (Number.isNaN(date.getTime())) continue;
    const jsDay = date.getDay();
    const index = jsDay === 0 ? 6 : jsDay - 1;
    totals[index].pages += entry.pages;
    if (entry.countsAsSession) totals[index].sessionsCount += 1;
  }

  const maxPages = Math.max(...totals.map((item) => item.pages), 0);
  let peakAssigned = false;

  return WEEKDAY_KEYS.map((dayKey, index) => {
    const { pages, sessionsCount } = totals[index];
    const isPeakDay = maxPages > 0 && pages === maxPages && !peakAssigned;
    if (isPeakDay) peakAssigned = true;
    return {
      dayKey,
      pages,
      sessionsCount,
      percentageOfPeak: maxPages > 0 ? Math.round((pages / maxPages) * 100) : 0,
      isPeakDay,
    };
  });
}
