import { Injectable, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { formatShortMonth } from '../../../core/utils/date-formatter';
import { Book, BookStatus, ReadingLog } from '../../books/models/book.model';
import { BooksService } from '../../books/services/books.service';
import { ReadingLogService } from '../../books/services/reading-log.service';
import { ReadingStatsService } from '../../books/services/reading-stats.service';
import { normalizeBookFormat, normalizeBookRating } from '../../books/utils/book-form.utils';
import { isValidReadingActivityYear } from '../../books/utils/temporal-bounds.utils';
import { SeriesService } from '../../series/services/series.service';
import { buildHybridReadingEntries } from '../utils/hybrid-distribution.utils';
import {
  AllTimeRecordsSummary,
  AnalyticsDrilldownFilter,
  AnalyticsFormatKey,
  AnalyticsGoalProjection,
  AnalyticsHeatmapSummary,
  AnalyticsHighlights,
  AnalyticsKpiDeltas,
  AnalyticsKpiSummary,
  AnalyticsPeriodMode,
  AnalyticsTrendMetric,
  AnalyticsTrendPoint,
  AuthorRankItem,
  BacklogAndPublishersSummary,
  BookDurationRecord,
  BookPagesRecord,
  BookPublicationRecord,
  BookRatingRecord,
  FormatDistributionItem,
  GenreStatItem,
  LengthAndLongevitySummary,
  LengthBucketKey,
  PublicationEraKey,
  PublicationErasSummary,
  PublisherStatItem,
  RatingDistributionSummary,
  SagaAnalyticsSummary,
  SessionDepthSummary,
  SessionRecord,
  StatusDistributionSummary,
  TopBookRankItem,
  WeekdayKey,
  WeekdayPaceItem,
} from '../models/analytics.model';
import {
  DailyHeatmapInput,
  LENGTH_BUCKET_ORDER,
  PUBLICATION_ERA_ORDER,
  buildHeatmapGrid,
  classifyCriticProfile,
  classifyLengthBucket,
  classifyPublicationEra,
  computeDeltaBadge,
  computeMedian,
  computeStandardDeviation,
  estimateTbrMonthsToClear,
  formatLocalIsoDate,
  normalizeGenreLabel,
} from '../utils/analytics-metrics.utils';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const WEEKDAY_KEYS: readonly WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const FORMAT_KEYS: readonly AnalyticsFormatKey[] = ['physical', 'ebook', 'audiobook'];
const STATUS_ORDER: readonly BookStatus[] = ['completed', 'reading', 'pending', 'abandoned'];

interface PeriodWindow {
  mode: AnalyticsPeriodMode;
  targetYear: number;
  startMonthKey: string | null;
  endMonthKey: string | null;
  startIsoDate: string | null;
  endIsoDate: string | null;
  rollingMonths: string[];
  spanDays: number;
}

interface CompletedBookEntry {
  book: Book;
  completionIso: string;
  monthKey: string;
  year: number;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly readingStatsService = inject(ReadingStatsService);
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly seriesService = inject(SeriesService);
  private readonly i18n = inject(I18nService);

  readonly referenceDate = signal<Date>(new Date());
  readonly periodMode = signal<AnalyticsPeriodMode>('current-year');
  readonly selectedYear = signal<number>(new Date().getFullYear());
  readonly trendMetric = signal<AnalyticsTrendMetric>('pages');

  readonly availableYears = computed<number[]>(() => {
    const refDate = this.referenceDate();
    const years = new Set<number>([refDate.getFullYear()]);

    for (const book of this.booksService.books()) {
      for (const rawDate of [book.startDate, book.endDate, book.createdAt, book.updatedAt]) {
        const isoDate = this.extractIsoDate(rawDate);
        if (isoDate) {
          const year = this.extractYearFromIso(isoDate);
          if (isValidReadingActivityYear(year, refDate)) {
            years.add(year);
          }
        }
      }
    }

    for (const log of this.readingLogService.readingLogs()) {
      const isoDate = this.extractIsoDate(log.date);
      if (isoDate) {
        const year = this.extractYearFromIso(isoDate);
        if (isValidReadingActivityYear(year, refDate)) {
          years.add(year);
        }
      }
    }

    return Array.from(years).sort((a, b) => b - a);
  });

  private readonly periodWindow = computed<PeriodWindow>(() => {
    const mode = this.periodMode();
    const refDate = this.referenceDate();
    const refYear = refDate.getFullYear();

    if (mode === 'current-year') {
      const startOfYear = new Date(refYear, 0, 1);
      const spanDays = this.inclusiveDaysBetween(startOfYear, refDate);
      return {
        mode,
        targetYear: refYear,
        startMonthKey: `${refYear}-01`,
        endMonthKey: `${refYear}-12`,
        startIsoDate: `${refYear}-01-01`,
        endIsoDate: formatLocalIsoDate(refDate),
        rollingMonths: [],
        spanDays,
      };
    }

    if (mode === 'specific-year') {
      const year = this.selectedYear();
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = year === refYear ? refDate : new Date(year, 11, 31);
      const spanDays = year > refYear ? 1 : this.inclusiveDaysBetween(startOfYear, endOfYear);

      return {
        mode,
        targetYear: year,
        startMonthKey: `${year}-01`,
        endMonthKey: `${year}-12`,
        startIsoDate: `${year}-01-01`,
        endIsoDate: `${year}-12-31`,
        rollingMonths: [],
        spanDays,
      };
    }

    if (mode === 'last-12-months') {
      const rollingMonths: string[] = [];
      const startMonthDate = new Date(refYear, refDate.getMonth() - 11, 1);
      for (let offset = 11; offset >= 0; offset--) {
        const cursor = new Date(refYear, refDate.getMonth() - offset, 1);
        rollingMonths.push(this.formatMonthKey(cursor));
      }

      return {
        mode,
        targetYear: refYear,
        startMonthKey: rollingMonths[0],
        endMonthKey: rollingMonths[rollingMonths.length - 1],
        startIsoDate: formatLocalIsoDate(startMonthDate),
        endIsoDate: formatLocalIsoDate(refDate),
        rollingMonths,
        spanDays: this.inclusiveDaysBetween(startMonthDate, refDate),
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
  });

  private readonly previousPeriodWindow = computed<PeriodWindow | null>(() => {
    const mode = this.periodMode();
    if (mode === 'all-time') {
      return null;
    }

    const refDate = this.referenceDate();
    const refYear = refDate.getFullYear();

    if (mode === 'current-year') {
      const prevYear = refYear - 1;
      const startOfPrevYear = new Date(prevYear, 0, 1);
      const lastDayOfMonth = new Date(prevYear, refDate.getMonth() + 1, 0).getDate();
      const clampedDay = Math.min(refDate.getDate(), lastDayOfMonth);
      const prevEquivalentEnd = new Date(prevYear, refDate.getMonth(), clampedDay);
      return {
        mode: 'specific-year',
        targetYear: prevYear,
        startMonthKey: `${prevYear}-01`,
        endMonthKey: this.formatMonthKey(prevEquivalentEnd),
        startIsoDate: `${prevYear}-01-01`,
        endIsoDate: formatLocalIsoDate(prevEquivalentEnd),
        rollingMonths: [],
        spanDays: this.inclusiveDaysBetween(startOfPrevYear, prevEquivalentEnd),
      };
    }

    if (mode === 'specific-year') {
      const prevYear = this.selectedYear() - 1;
      return {
        mode: 'specific-year',
        targetYear: prevYear,
        startMonthKey: `${prevYear}-01`,
        endMonthKey: `${prevYear}-12`,
        startIsoDate: `${prevYear}-01-01`,
        endIsoDate: `${prevYear}-12-31`,
        rollingMonths: [],
        spanDays: this.inclusiveDaysBetween(new Date(prevYear, 0, 1), new Date(prevYear, 11, 31)),
      };
    }

    // last-12-months -> months -23..-12
    const rollingMonths: string[] = [];
    const startMonthDate = new Date(refYear, refDate.getMonth() - 23, 1);
    const endMonthDate = new Date(refYear, refDate.getMonth() - 11, 0);
    for (let offset = 23; offset >= 12; offset--) {
      const cursor = new Date(refYear, refDate.getMonth() - offset, 1);
      rollingMonths.push(this.formatMonthKey(cursor));
    }

    return {
      mode: 'last-12-months',
      targetYear: refYear - 1,
      startMonthKey: rollingMonths[0],
      endMonthKey: rollingMonths[rollingMonths.length - 1],
      startIsoDate: formatLocalIsoDate(startMonthDate),
      endIsoDate: formatLocalIsoDate(endMonthDate),
      rollingMonths,
      spanDays: this.inclusiveDaysBetween(startMonthDate, endMonthDate),
    };
  });

  private readonly hybridDataset = computed(() => {
    const books = this.booksService.books();
    const logs = this.readingLogService.readingLogs();
    const window = this.periodWindow();
    const refDate = this.referenceDate();

    const { parsedLogs, entries: allHybridEntries } = buildHybridReadingEntries(
      books,
      logs,
      refDate
    );

    const inferredLogsForStreaks: ReadingLog[] = allHybridEntries
      .filter((entry) => entry.isInferred && entry.countsAsSession && entry.pages > 0)
      .map((entry, index) => ({
        id: `inferred-${entry.bookId}-${entry.date}-${index}`,
        bookId: entry.bookId,
        date: entry.date,
        pagesRead: entry.pages,
        createdAt: `${entry.date}T12:00:00Z`,
      }));
    const hybridLogsForStreaks =
      inferredLogsForStreaks.length > 0 ? [...logs, ...inferredLogsForStreaks] : logs;

    const allCompletedBooks: CompletedBookEntry[] = [];
    for (const book of books) {
      if (book.status !== 'completed') {
        continue;
      }
      const completionIso = this.extractIsoDate(book.endDate || book.updatedAt || book.createdAt);
      if (!completionIso) {
        continue;
      }
      allCompletedBooks.push({
        book,
        completionIso,
        monthKey: completionIso.slice(0, 7),
        year: this.extractYearFromIso(completionIso),
      });
    }

    const periodEntries = allHybridEntries.filter((entry) =>
      this.isIsoDateInWindow(entry.date, entry.monthKey, entry.year, window)
    );
    const periodLogs = parsedLogs.filter((entry) =>
      this.isIsoDateInWindow(entry.isoDate, entry.monthKey, entry.year, window)
    );

    const pagesByBookInPeriod = new Map<string, number>();
    const booksWithPeriodEntries = new Set<string>();
    for (const entry of periodEntries) {
      booksWithPeriodEntries.add(entry.bookId);
      pagesByBookInPeriod.set(
        entry.bookId,
        (pagesByBookInPeriod.get(entry.bookId) ?? 0) + entry.pages
      );
    }

    const completedBooksInPeriod = allCompletedBooks.filter((item) =>
      this.isIsoDateInWindow(item.completionIso, item.monthKey, item.year, window)
    );

    const periodBooks = this.filterBooksForWindow(books, booksWithPeriodEntries, window);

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
      for (const book of books) {
        const anchor = this.extractIsoDate(book.startDate || book.createdAt || book.updatedAt);
        if (anchor) {
          const anchorYear = this.extractYearFromIso(anchor);
          if (
            isValidReadingActivityYear(anchorYear, refDate) &&
            (!earliestDate || anchor < earliestDate)
          ) {
            earliestDate = anchor;
          }
        }
      }
      if (earliestDate) {
        const earliest = new Date(`${earliestDate}T00:00:00`);
        effectiveSpanDays = this.inclusiveDaysBetween(earliest, refDate);
      }
    }

    return {
      allBooks: books,
      allLogs: hybridLogsForStreaks,
      allHybridEntries,
      allCompletedBooks,
      periodEntries,
      periodLogs,
      completedBooksInPeriod,
      periodBooks,
      pagesByBookInPeriod,
      effectiveSpanDays,
    };
  });

  readonly kpiSummary = computed<AnalyticsKpiSummary>(() => {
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
    } = this.hybridDataset();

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
      if (log.pagesRead > 0 || minutes > 0) {
        totalSessionsCount += 1;
      }
      totalTimeMinutes += minutes;
      if (minutes > 0 && log.pagesRead > 0) {
        timedPages += log.pagesRead;
        timedMinutes += minutes;
      }
    }

    for (const entry of periodEntries) {
      if (entry.isInferred && entry.countsAsSession && entry.pages > 0) {
        totalSessionsCount += 1;
      }
    }

    const averageSpeedPagesPerHour =
      timedMinutes > 0 ? Math.round((timedPages / timedMinutes) * 60) : 0;

    const activeDates = new Set<string>();
    for (const entry of periodEntries) {
      if (entry.pages > 0) {
        activeDates.add(entry.date);
      }
    }

    const completedPagesSum = completedBooksInPeriod.reduce(
      (sum, item) => sum + Math.max(item.book.totalPages, 0),
      0
    );
    const averagePagesPerCompletedBook =
      completedBooks > 0 ? Math.round(completedPagesSum / completedBooks) : 0;

    const averageRating = this.computeAverageRating(periodBooks);
    const streakInfo = this.readingStatsService.calculateStreakInfo(allLogs, this.referenceDate());

    const prevWindow = this.previousPeriodWindow();
    let deltas: AnalyticsKpiDeltas | null = null;
    if (prevWindow) {
      const prevEntries = allHybridEntries.filter((entry) =>
        this.isIsoDateInWindow(entry.date, entry.monthKey, entry.year, prevWindow)
      );
      const prevBooksWithEntries = new Set(prevEntries.map((entry) => entry.bookId));
      const prevPeriodBooks = this.filterBooksForWindow(allBooks, prevBooksWithEntries, prevWindow);
      const prevCompletedBooks = allCompletedBooks.filter((item) =>
        this.isIsoDateInWindow(item.completionIso, item.monthKey, item.year, prevWindow)
      ).length;
      const prevPagesRead = prevEntries.reduce((sum, entry) => sum + entry.pages, 0);
      const prevActiveDates = new Set(
        prevEntries.filter((entry) => entry.pages > 0).map((entry) => entry.date)
      );
      const prevAvgRating = this.computeAverageRating(prevPeriodBooks);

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
  });

  readonly showTimeMetrics = computed<boolean>(
    () => this.appPreferences.trackReadingTime() && this.kpiSummary().totalTimeMinutes > 0
  );

  readonly availableTrendMetrics = computed<AnalyticsTrendMetric[]>(() =>
    this.showTimeMetrics() ? ['pages', 'books', 'time'] : ['pages', 'books']
  );

  readonly effectiveTrendMetric = computed<AnalyticsTrendMetric>(() => {
    const requested = this.trendMetric();
    if (requested === 'time' && !this.showTimeMetrics()) {
      return 'pages';
    }
    return requested;
  });

  readonly trendPoints = computed<AnalyticsTrendPoint[]>(() => {
    const window = this.periodWindow();
    const years = this.availableYears();
    const locale = this.i18n.intlLocale();
    const { periodEntries, periodLogs, completedBooksInPeriod } = this.hybridDataset();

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
        if (bucket) {
          bucket.pages += entry.pages;
        }
      }

      for (const item of completedBooksInPeriod) {
        const bucket = buckets.get(String(item.year));
        if (bucket) {
          bucket.books += 1;
        }
      }

      for (const entry of periodLogs) {
        const bucket = buckets.get(String(entry.year));
        if (bucket) {
          bucket.timeMinutes += Math.max(entry.log.timeSpentMinutes ?? 0, 0);
        }
      }

      return Array.from(buckets.values());
    }

    const monthKeys =
      window.mode === 'last-12-months'
        ? window.rollingMonths
        : this.buildYearMonthKeys(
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
      if (bucket) {
        bucket.pages += entry.pages;
      }
    }

    for (const item of completedBooksInPeriod) {
      const bucket = buckets.get(item.monthKey);
      if (bucket) {
        bucket.books += 1;
      }
    }

    for (const entry of periodLogs) {
      const bucket = buckets.get(entry.monthKey);
      if (bucket) {
        bucket.timeMinutes += Math.max(entry.log.timeSpentMinutes ?? 0, 0);
      }
    }

    return Array.from(buckets.values());
  });

  readonly heatmapData = computed<AnalyticsHeatmapSummary>(() => {
    const window = this.periodWindow();
    const refDate = this.referenceDate();
    const refIso = formatLocalIsoDate(refDate);
    const { periodEntries, periodLogs, completedBooksInPeriod } = this.hybridDataset();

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
        if (entry.isInferred) {
          day.hasInferredPages = true;
        } else {
          day.hasExplicitPages = true;
        }
      }
    }
    for (const item of completedBooksInPeriod) {
      ensureDay(item.completionIso).booksCount += 1;
    }
    for (const { log, isoDate } of periodLogs) {
      const minutes = Math.max(log.timeSpentMinutes ?? 0, 0);
      if (minutes > 0) {
        ensureDay(isoDate).timeMinutes += minutes;
      }
    }

    if (window.mode === 'current-year' || window.mode === 'specific-year') {
      const year = window.targetYear;
      const startIso = `${year}-01-01`;
      const endIso = `${year}-12-31`;
      const isCurrentYear = year === refDate.getFullYear();
      return buildHeatmapGrid(startIso, endIso, dailyMap, (iso) =>
        isCurrentYear ? iso <= refIso : true
      );
    }

    const rollingStart = new Date(
      refDate.getFullYear(),
      refDate.getMonth(),
      refDate.getDate() - 364
    );
    const startIso = formatLocalIsoDate(rollingStart);
    return buildHeatmapGrid(startIso, refIso, dailyMap, () => true);
  });

  readonly goalProjection = computed<AnalyticsGoalProjection>(() => {
    const goals = this.readingStatsService.goals();
    const refDate = this.referenceDate();
    const { allHybridEntries, allCompletedBooks } = this.hybridDataset();
    const goalYear = goals.year;

    const currentBooks = allCompletedBooks.filter((item) => item.year === goalYear).length;
    const currentPages = allHybridEntries
      .filter((entry) => entry.year === goalYear)
      .reduce((sum, entry) => sum + entry.pages, 0);

    const startOfYear = new Date(goalYear, 0, 1);
    const endOfYear = new Date(goalYear, 11, 31);
    const daysInYear = this.inclusiveDaysBetween(startOfYear, endOfYear);

    const refYear = refDate.getFullYear();
    const elapsedDays =
      refYear > goalYear
        ? daysInYear
        : refYear < goalYear
          ? 1
          : this.inclusiveDaysBetween(startOfYear, refDate);

    const elapsedYearPercent = Math.round((elapsedDays / daysInYear) * 100);
    const booksPercent =
      goals.targetBooks > 0
        ? Math.min(100, Math.round((currentBooks / goals.targetBooks) * 100))
        : 0;
    const pagesPercent =
      goals.targetPages > 0
        ? Math.min(100, Math.round((currentPages / goals.targetPages) * 100))
        : 0;

    const projectedBooks =
      elapsedDays > 0 ? Math.round((currentBooks / elapsedDays) * daysInYear) : 0;
    const projectedPages =
      elapsedDays > 0 ? Math.round((currentPages / elapsedDays) * daysInYear) : 0;

    const expectedBooksAtDate = (goals.targetBooks * elapsedDays) / daysInYear;
    const expectedPagesAtDate = (goals.targetPages * elapsedDays) / daysInYear;

    const booksAheadOrBehind = Math.round((currentBooks - expectedBooksAtDate) * 10) / 10;
    const pagesAheadOrBehind = Math.round(currentPages - expectedPagesAtDate);

    const remainingDays = Math.max(1, daysInYear - elapsedDays);
    const requiredPagesPerDay =
      currentPages >= goals.targetPages
        ? 0
        : Math.ceil((goals.targetPages - currentPages) / remainingDays);

    return {
      year: goalYear,
      targetBooks: goals.targetBooks,
      targetPages: goals.targetPages,
      currentBooks,
      currentPages,
      elapsedYearPercent,
      booksPercent,
      pagesPercent,
      projectedBooks,
      projectedPages,
      booksAheadOrBehind,
      pagesAheadOrBehind,
      requiredPagesPerDay,
      onTrackBooks: currentBooks >= expectedBooksAtDate,
      onTrackPages: currentPages >= expectedPagesAtDate,
    };
  });

  readonly genreDistribution = computed<GenreStatItem[]>(() => {
    const { periodBooks, pagesByBookInPeriod } = this.hybridDataset();
    const totalBooks = periodBooks.length;

    const map = new Map<
      string,
      {
        genre: string;
        booksCount: number;
        pagesRead: number;
        ratingSum: number;
        ratedBooksCount: number;
      }
    >();

    for (const book of periodBooks) {
      const genres = book.genre ?? [];
      if (genres.length === 0) {
        continue;
      }
      const seenForBook = new Set<string>();
      const bookPages = pagesByBookInPeriod.get(book.id) ?? 0;
      const rating = normalizeBookRating(book.rating);

      for (const rawGenre of genres) {
        const label = normalizeGenreLabel(rawGenre);
        if (!label) {
          continue;
        }
        const key = label.toLowerCase();
        if (seenForBook.has(key)) {
          continue;
        }
        seenForBook.add(key);

        const existing = map.get(key);
        if (existing) {
          existing.booksCount += 1;
          existing.pagesRead += bookPages;
          if (rating !== undefined && rating > 0) {
            existing.ratingSum += rating;
            existing.ratedBooksCount += 1;
          }
        } else {
          map.set(key, {
            genre: label,
            booksCount: 1,
            pagesRead: bookPages,
            ratingSum: rating !== undefined && rating > 0 ? rating : 0,
            ratedBooksCount: rating !== undefined && rating > 0 ? 1 : 0,
          });
        }
      }
    }

    return Array.from(map.values())
      .map((item) => ({
        genre: item.genre,
        booksCount: item.booksCount,
        pagesRead: item.pagesRead,
        percentage: totalBooks > 0 ? Math.round((item.booksCount / totalBooks) * 100) : 0,
        averageRating:
          item.ratedBooksCount > 0
            ? Math.round((item.ratingSum / item.ratedBooksCount) * 10) / 10
            : 0,
        ratedBooksCount: item.ratedBooksCount,
      }))
      .sort((a, b) => {
        if (b.booksCount !== a.booksCount) {
          return b.booksCount - a.booksCount;
        }
        if (b.pagesRead !== a.pagesRead) {
          return b.pagesRead - a.pagesRead;
        }
        return a.genre.localeCompare(b.genre);
      });
  });

  readonly formatDistribution = computed<FormatDistributionItem[]>(() => {
    const { periodBooks, pagesByBookInPeriod } = this.hybridDataset();
    const totalBooks = periodBooks.length;

    const totals = new Map<AnalyticsFormatKey, { count: number; pages: number }>();
    for (const key of FORMAT_KEYS) {
      totals.set(key, { count: 0, pages: 0 });
    }

    for (const book of periodBooks) {
      const formatKey = this.mapFormatKey(book.format);
      const bucket = totals.get(formatKey)!;
      bucket.count += 1;
      bucket.pages += pagesByBookInPeriod.get(book.id) ?? 0;
    }

    return FORMAT_KEYS.map((formatKey) => {
      const data = totals.get(formatKey)!;
      return {
        formatKey,
        count: data.count,
        percentage: totalBooks > 0 ? Math.round((data.count / totalBooks) * 100) : 0,
        pages: data.pages,
      };
    });
  });

  readonly statusDistribution = computed<StatusDistributionSummary>(() => {
    const { periodBooks } = this.hybridDataset();
    const totalBooks = periodBooks.length;

    const counts = new Map<BookStatus, number>();
    for (const status of STATUS_ORDER) {
      counts.set(status, 0);
    }

    for (const book of periodBooks) {
      counts.set(book.status, (counts.get(book.status) ?? 0) + 1);
    }

    const items = STATUS_ORDER.map((status) => {
      const count = counts.get(status) ?? 0;
      return {
        status,
        count,
        percentage: totalBooks > 0 ? Math.round((count / totalBooks) * 100) : 0,
      };
    });

    const completed = counts.get('completed') ?? 0;
    const abandoned = counts.get('abandoned') ?? 0;
    const decided = completed + abandoned;

    const completionRatePercent = decided > 0 ? Math.round((completed / decided) * 100) : 0;
    const abandonmentRatePercent = decided > 0 ? 100 - completionRatePercent : 0;

    return {
      items,
      completionRatePercent,
      abandonmentRatePercent,
    };
  });

  readonly ratingDistribution = computed<RatingDistributionSummary>(() => {
    const { periodBooks } = this.hybridDataset();
    const ratings: number[] = [];
    let ratingSum = 0;
    let count9To10 = 0;
    let count7To85 = 0;
    let count5To65 = 0;
    let countBelow5 = 0;

    for (const book of periodBooks) {
      const normalized = normalizeBookRating(book.rating);
      if (normalized !== undefined && normalized > 0) {
        ratings.push(normalized);
        ratingSum += normalized;
        if (normalized >= 9) {
          count9To10 += 1;
        } else if (normalized >= 7) {
          count7To85 += 1;
        } else if (normalized >= 5) {
          count5To65 += 1;
        } else {
          countBelow5 += 1;
        }
      }
    }

    const ratedBooksCount = ratings.length;
    const averageRating =
      ratedBooksCount > 0 ? Math.round((ratingSum / ratedBooksCount) * 10) / 10 : 0;
    const medianRating = computeMedian(ratings);
    const standardDeviation = computeStandardDeviation(
      ratings,
      ratedBooksCount > 0 ? ratingSum / ratedBooksCount : 0
    );
    const criticProfile = classifyCriticProfile(averageRating, ratedBooksCount);

    const toBucket = (label: string, min: number, max: number, count: number) => ({
      label,
      min,
      max,
      count,
      percentage: ratedBooksCount > 0 ? Math.round((count / ratedBooksCount) * 100) : 0,
    });

    const buckets = [
      toBucket('9–10', 9, 10, count9To10),
      toBucket('7–8.5', 7, 8.5, count7To85),
      toBucket('5–6.5', 5, 6.5, count5To65),
      toBucket('< 5', 0, 4.5, countBelow5),
    ];

    return {
      averageRating,
      medianRating,
      standardDeviation,
      criticProfile,
      ratedBooksCount,
      buckets,
    };
  });

  readonly authorRankings = computed<AuthorRankItem[]>(() => {
    const { periodBooks, pagesByBookInPeriod } = this.hybridDataset();
    const authorsMap = new Map<
      string,
      {
        author: string;
        booksCount: number;
        completedBooksCount: number;
        pagesRead: number;
        ratingSum: number;
        ratedBooksCount: number;
      }
    >();

    for (const book of periodBooks) {
      const authorName = book.author.trim();
      if (!authorName) {
        continue;
      }
      const existing = authorsMap.get(authorName);
      const bookPages = pagesByBookInPeriod.get(book.id) ?? 0;
      const rating = normalizeBookRating(book.rating);
      const isRated = rating !== undefined && rating > 0;
      const isCompleted = book.status === 'completed' ? 1 : 0;

      if (existing) {
        existing.booksCount += 1;
        existing.completedBooksCount += isCompleted;
        existing.pagesRead += bookPages;
        if (isRated) {
          existing.ratingSum += rating;
          existing.ratedBooksCount += 1;
        }
      } else {
        authorsMap.set(authorName, {
          author: authorName,
          booksCount: 1,
          completedBooksCount: isCompleted,
          pagesRead: bookPages,
          ratingSum: isRated ? rating : 0,
          ratedBooksCount: isRated ? 1 : 0,
        });
      }
    }

    return Array.from(authorsMap.values())
      .map((item) => ({
        author: item.author,
        booksCount: item.booksCount,
        completedBooksCount: item.completedBooksCount,
        pagesRead: item.pagesRead,
        averageRating:
          item.ratedBooksCount > 0
            ? Math.round((item.ratingSum / item.ratedBooksCount) * 10) / 10
            : 0,
        ratedBooksCount: item.ratedBooksCount,
      }))
      .sort((a, b) => {
        if (b.booksCount !== a.booksCount) {
          return b.booksCount - a.booksCount;
        }
        if (b.pagesRead !== a.pagesRead) {
          return b.pagesRead - a.pagesRead;
        }
        return a.author.localeCompare(b.author);
      });
  });

  readonly topAuthors = computed<AuthorRankItem[]>(() => this.authorRankings().slice(0, 5));

  readonly weekdayPace = computed<WeekdayPaceItem[]>(() => {
    const { periodEntries } = this.hybridDataset();
    const totals = WEEKDAY_KEYS.map(() => ({ pages: 0, sessionsCount: 0 }));

    for (const entry of periodEntries) {
      if (entry.pages <= 0) {
        continue;
      }
      const date = new Date(`${entry.date}T00:00:00`);
      if (Number.isNaN(date.getTime())) {
        continue;
      }
      const jsDay = date.getDay();
      const index = jsDay === 0 ? 6 : jsDay - 1;
      totals[index].pages += entry.pages;
      if (entry.countsAsSession) {
        totals[index].sessionsCount += 1;
      }
    }

    const maxPages = Math.max(...totals.map((item) => item.pages), 0);
    let peakAssigned = false;

    return WEEKDAY_KEYS.map((dayKey, index) => {
      const { pages, sessionsCount } = totals[index];
      const isPeakDay = maxPages > 0 && pages === maxPages && !peakAssigned;
      if (isPeakDay) {
        peakAssigned = true;
      }

      return {
        dayKey,
        pages,
        sessionsCount,
        percentageOfPeak: maxPages > 0 ? Math.round((pages / maxPages) * 100) : 0,
        isPeakDay,
      };
    });
  });

  readonly lengthAndLongevity = computed<LengthAndLongevitySummary>(() => {
    const { periodBooks, completedBooksInPeriod } = this.hybridDataset();

    const bucketMap = new Map<
      LengthBucketKey,
      { count: number; ratingSum: number; ratedBooksCount: number }
    >();
    for (const key of LENGTH_BUCKET_ORDER) {
      bucketMap.set(key, { count: 0, ratingSum: 0, ratedBooksCount: 0 });
    }

    let validLengthCount = 0;
    for (const book of periodBooks) {
      const key = classifyLengthBucket(book.totalPages);
      if (!key) {
        continue;
      }
      validLengthCount += 1;
      const bucket = bucketMap.get(key)!;
      bucket.count += 1;
      const rating = normalizeBookRating(book.rating);
      if (rating !== undefined && rating > 0) {
        bucket.ratingSum += rating;
        bucket.ratedBooksCount += 1;
      }
    }

    const lengthBuckets = LENGTH_BUCKET_ORDER.map((key) => {
      const data = bucketMap.get(key)!;
      return {
        key,
        count: data.count,
        percentage: validLengthCount > 0 ? Math.round((data.count / validLengthCount) * 100) : 0,
        averageRating:
          data.ratedBooksCount > 0
            ? Math.round((data.ratingSum / data.ratedBooksCount) * 10) / 10
            : 0,
        ratedBooksCount: data.ratedBooksCount,
      };
    });

    const durations: BookDurationRecord[] = [];
    for (const { book } of completedBooksInPeriod) {
      const startIso = this.extractIsoDate(book.startDate);
      const endIso = this.extractIsoDate(book.endDate);
      if (!startIso || !endIso) {
        continue;
      }
      const startMs = new Date(`${startIso}T00:00:00`).getTime();
      const endMs = new Date(`${endIso}T00:00:00`).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        const days = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY));
        durations.push({
          bookId: book.id,
          title: book.title,
          author: book.author,
          days,
          coverUrl: book.coverUrl,
        });
      }
    }

    const dayValues = durations.map((d) => d.days);
    const sampleSize = durations.length;
    const averageDays =
      sampleSize > 0
        ? Math.round((dayValues.reduce((sum, d) => sum + d, 0) / sampleSize) * 10) / 10
        : null;
    const medianDays = sampleSize > 0 ? computeMedian(dayValues) : null;

    let fastestBook: BookDurationRecord | null = null;
    let slowestBook: BookDurationRecord | null = null;
    for (const record of durations) {
      if (!fastestBook || record.days < fastestBook.days) {
        fastestBook = record;
      }
      if (!slowestBook || record.days > slowestBook.days) {
        slowestBook = record;
      }
    }

    return {
      lengthBuckets,
      longevity: {
        averageDays,
        medianDays,
        fastestBook,
        slowestBook,
        sampleSize,
      },
    };
  });

  readonly publicationEras = computed<PublicationErasSummary>(() => {
    const { periodBooks } = this.hybridDataset();
    const maxAllowedYear = this.referenceDate().getFullYear() + 2;

    const eraCounts = new Map<PublicationEraKey, number>();
    for (const era of PUBLICATION_ERA_ORDER) {
      eraCounts.set(era, 0);
    }

    let sampleSize = 0;
    let yearSum = 0;
    let oldestBook: BookPublicationRecord | null = null;
    let newestBook: BookPublicationRecord | null = null;

    for (const book of periodBooks) {
      const year = book.publicationYear;
      if (year === undefined || !Number.isFinite(year) || year <= 0 || year > maxAllowedYear) {
        continue;
      }
      sampleSize += 1;
      yearSum += year;
      const era = classifyPublicationEra(year);
      eraCounts.set(era, (eraCounts.get(era) ?? 0) + 1);

      const record: BookPublicationRecord = {
        bookId: book.id,
        title: book.title,
        author: book.author,
        publicationYear: year,
        coverUrl: book.coverUrl,
      };
      if (!oldestBook || year < oldestBook.publicationYear) {
        oldestBook = record;
      }
      if (!newestBook || year > newestBook.publicationYear) {
        newestBook = record;
      }
    }

    const eras = PUBLICATION_ERA_ORDER.map((era) => {
      const count = eraCounts.get(era) ?? 0;
      return {
        era,
        count,
        percentage: sampleSize > 0 ? Math.round((count / sampleSize) * 100) : 0,
      };
    });

    return {
      eras,
      oldestBook,
      newestBook,
      averagePublicationYear: sampleSize > 0 ? Math.round(yearSum / sampleSize) : null,
      sampleSize,
    };
  });

  readonly sessionDepth = computed<SessionDepthSummary>(() => {
    const { periodLogs, allBooks } = this.hybridDataset();
    const bookTitles = new Map<string, string>();
    for (const book of allBooks) {
      bookTitles.set(book.id, book.title);
    }

    let weekendPages = 0;
    let weekdayPages = 0;
    let totalSessions = 0;
    let longestSession: SessionRecord | null = null;

    for (const { log, isoDate } of periodLogs) {
      if (log.pagesRead <= 0) {
        continue;
      }
      const date = new Date(`${isoDate}T00:00:00`);
      if (Number.isNaN(date.getTime())) {
        continue;
      }
      totalSessions += 1;
      const day = date.getDay();
      if (day === 0 || day === 6) {
        weekendPages += log.pagesRead;
      } else {
        weekdayPages += log.pagesRead;
      }

      if (
        !longestSession ||
        log.pagesRead > longestSession.pages ||
        (log.pagesRead === longestSession.pages && isoDate.localeCompare(longestSession.date) > 0)
      ) {
        longestSession = {
          date: isoDate,
          pages: log.pagesRead,
          bookId: log.bookId,
          bookTitle: bookTitles.get(log.bookId) ?? '',
        };
      }
    }

    const totalPages = weekendPages + weekdayPages;
    const weekendPagesPercent = totalPages > 0 ? Math.round((weekendPages / totalPages) * 100) : 0;
    const weekdayPagesPercent = totalPages > 0 ? 100 - weekendPagesPercent : 0;
    const averagePagesPerSession =
      totalSessions > 0 ? Math.round((totalPages / totalSessions) * 10) / 10 : 0;

    return {
      weekendPagesPercent,
      weekdayPagesPercent,
      averagePagesPerSession,
      longestSession,
      totalSessions,
    };
  });

  readonly sagaAnalytics = computed<SagaAnalyticsSummary>(() => {
    const sagas = this.seriesService.sagas();
    let completedSagas = 0;
    let activeSagas = 0;
    let volumesRead = 0;
    let volumesRemaining = 0;

    for (const saga of sagas) {
      if (saga.statusCategory === 'completed') {
        completedSagas += 1;
      } else if (saga.statusCategory === 'reading') {
        activeSagas += 1;
      }
      volumesRead += saga.completedCount;
      volumesRemaining += Math.max(0, saga.totalTargetVolumes - saga.completedCount);
    }

    const totalVolumes = volumesRead + volumesRemaining;
    const overallCompletionPercent =
      totalVolumes > 0 ? Math.round((volumesRead / totalVolumes) * 100) : 0;

    const topSagasByPages = [...sagas]
      .sort((a, b) => {
        if (b.readPages !== a.readPages) {
          return b.readPages - a.readPages;
        }
        return a.name.localeCompare(b.name);
      })
      .slice(0, 5)
      .map((saga) => ({
        sagaId: saga.id,
        name: saga.name,
        readPages: saga.readPages,
        totalPages: saga.totalPages,
        progressPercent: saga.progressPercent,
        completedCount: saga.completedCount,
        totalTargetVolumes: saga.totalTargetVolumes,
        statusCategory: saga.statusCategory,
      }));

    return {
      totalSagas: sagas.length,
      completedSagas,
      activeSagas,
      overallCompletionPercent,
      volumesRead,
      volumesRemaining,
      topSagasByPages,
    };
  });

  readonly backlogAndPublishers = computed<BacklogAndPublishersSummary>(() => {
    const { allBooks, allHybridEntries, periodBooks, pagesByBookInPeriod, effectiveSpanDays } =
      this.hybridDataset();
    const refDate = this.referenceDate();

    const pendingBooks = allBooks.filter((book) => book.status === 'pending');
    const pendingBooksCount = pendingBooks.length;
    const pendingPagesTotal = pendingBooks.reduce(
      (sum, book) => sum + Math.max(book.totalPages, 0),
      0
    );

    // Rolling 12-month monthly pace
    const startRolling = new Date(refDate.getFullYear(), refDate.getMonth() - 11, 1);
    const rollingStartMonth = this.formatMonthKey(startRolling);
    const rollingEndMonth = this.formatMonthKey(refDate);
    const rollingPages = allHybridEntries
      .filter((entry) => entry.monthKey >= rollingStartMonth && entry.monthKey <= rollingEndMonth)
      .reduce((sum, entry) => sum + entry.pages, 0);

    let monthlyPagesPace = rollingPages > 0 ? Math.round(rollingPages / 12) : 0;
    if (monthlyPagesPace === 0 && effectiveSpanDays > 0) {
      const periodPages = this.kpiSummary().pagesRead;
      if (periodPages > 0) {
        monthlyPagesPace = Math.round((periodPages / Math.max(1, effectiveSpanDays)) * 30.4375);
      }
    }

    const estimatedMonthsToClear = estimateTbrMonthsToClear(pendingPagesTotal, monthlyPagesPace);

    const publishersMap = new Map<string, PublisherStatItem>();
    for (const book of periodBooks) {
      const publisher = book.publisher?.trim();
      if (!publisher) {
        continue;
      }
      const key = publisher.toLowerCase();
      const pages = pagesByBookInPeriod.get(book.id) ?? 0;
      const existing = publishersMap.get(key);
      if (existing) {
        existing.booksCount += 1;
        existing.pagesRead += pages;
      } else {
        publishersMap.set(key, {
          publisher,
          booksCount: 1,
          pagesRead: pages,
        });
      }
    }

    const topPublishers = Array.from(publishersMap.values())
      .sort((a, b) => {
        if (b.booksCount !== a.booksCount) {
          return b.booksCount - a.booksCount;
        }
        if (b.pagesRead !== a.pagesRead) {
          return b.pagesRead - a.pagesRead;
        }
        return a.publisher.localeCompare(b.publisher);
      })
      .slice(0, 6);

    return {
      backlog: {
        pendingBooksCount,
        pendingPagesTotal,
        monthlyPagesPace,
        estimatedMonthsToClear,
      },
      topPublishers,
    };
  });

  readonly allTimeRecords = computed<AllTimeRecordsSummary>(() => {
    const { allBooks, allLogs, allHybridEntries, allCompletedBooks } = this.hybridDataset();
    const refDate = this.referenceDate();
    const maxAllowedYear = refDate.getFullYear() + 2;

    let longestBook: BookPagesRecord | null = null;
    let shortestCompletedBook: BookPagesRecord | null = null;
    let oldestPublicationBook: BookPublicationRecord | null = null;
    let highestRatedBook: BookRatingRecord | null = null;
    let highestRatedPages = -1;

    for (const book of allBooks) {
      if (book.totalPages > 0) {
        if (!longestBook || book.totalPages > longestBook.pages) {
          longestBook = {
            bookId: book.id,
            title: book.title,
            author: book.author,
            pages: book.totalPages,
            coverUrl: book.coverUrl,
          };
        }
        if (
          book.status === 'completed' &&
          (!shortestCompletedBook || book.totalPages < shortestCompletedBook.pages)
        ) {
          shortestCompletedBook = {
            bookId: book.id,
            title: book.title,
            author: book.author,
            pages: book.totalPages,
            coverUrl: book.coverUrl,
          };
        }
      }

      if (
        book.publicationYear !== undefined &&
        Number.isFinite(book.publicationYear) &&
        book.publicationYear > 0 &&
        book.publicationYear <= maxAllowedYear &&
        (!oldestPublicationBook || book.publicationYear < oldestPublicationBook.publicationYear)
      ) {
        oldestPublicationBook = {
          bookId: book.id,
          title: book.title,
          author: book.author,
          publicationYear: book.publicationYear,
          coverUrl: book.coverUrl,
        };
      }

      const rating = normalizeBookRating(book.rating);
      if (
        rating !== undefined &&
        rating > 0 &&
        (!highestRatedBook ||
          rating > highestRatedBook.rating ||
          (rating === highestRatedBook.rating && book.totalPages > highestRatedPages))
      ) {
        highestRatedBook = {
          bookId: book.id,
          title: book.title,
          author: book.author,
          rating,
          coverUrl: book.coverUrl,
        };
        highestRatedPages = book.totalPages;
      }
    }

    const pagesByDate = new Map<string, number>();
    const pagesByMonth = new Map<string, number>();
    const pagesByYear = new Map<number, number>();

    for (const entry of allHybridEntries) {
      if (entry.pages <= 0) {
        continue;
      }
      pagesByDate.set(entry.date, (pagesByDate.get(entry.date) ?? 0) + entry.pages);
      pagesByMonth.set(entry.monthKey, (pagesByMonth.get(entry.monthKey) ?? 0) + entry.pages);
      pagesByYear.set(entry.year, (pagesByYear.get(entry.year) ?? 0) + entry.pages);
    }

    let bestSingleDay: AllTimeRecordsSummary['bestSingleDay'] = null;
    for (const [date, pages] of pagesByDate.entries()) {
      if (
        !bestSingleDay ||
        pages > bestSingleDay.pages ||
        (pages === bestSingleDay.pages && date.localeCompare(bestSingleDay.date) > 0)
      ) {
        bestSingleDay = { date, pages };
      }
    }

    const booksByMonth = new Map<string, number>();
    const booksByYear = new Map<number, number>();
    for (const item of allCompletedBooks) {
      booksByMonth.set(item.monthKey, (booksByMonth.get(item.monthKey) ?? 0) + 1);
      booksByYear.set(item.year, (booksByYear.get(item.year) ?? 0) + 1);
    }

    let highestVolumeMonth: AllTimeRecordsSummary['highestVolumeMonth'] = null;
    for (const [monthKey, pages] of pagesByMonth.entries()) {
      if (
        !highestVolumeMonth ||
        pages > highestVolumeMonth.pages ||
        (pages === highestVolumeMonth.pages && monthKey > highestVolumeMonth.monthKey)
      ) {
        highestVolumeMonth = {
          monthKey,
          pages,
          booksCount: booksByMonth.get(monthKey) ?? 0,
        };
      }
    }

    let mostProlificYear: AllTimeRecordsSummary['mostProlificYear'] = null;
    const allYears = new Set<number>([...booksByYear.keys(), ...pagesByYear.keys()]);
    for (const year of allYears) {
      if (!isValidReadingActivityYear(year, refDate)) {
        continue;
      }
      const booksCount = booksByYear.get(year) ?? 0;
      const pagesRead = pagesByYear.get(year) ?? 0;
      if (booksCount === 0 && pagesRead === 0) {
        continue;
      }
      if (
        !mostProlificYear ||
        booksCount > mostProlificYear.booksCount ||
        (booksCount === mostProlificYear.booksCount && pagesRead > mostProlificYear.pagesRead)
      ) {
        mostProlificYear = { year, booksCount, pagesRead };
      }
    }

    const longestStreakAllTime = this.readingStatsService.calculateStreakInfo(
      allLogs,
      refDate
    ).longestStreak;

    return {
      longestBook,
      shortestCompletedBook,
      highestVolumeMonth,
      bestSingleDay,
      longestStreakAllTime,
      oldestPublicationBook,
      mostProlificYear,
      highestRatedBook,
    };
  });

  readonly highlights = computed<AnalyticsHighlights>(() => {
    const { periodEntries, completedBooksInPeriod, periodBooks } = this.hybridDataset();

    const pagesByDate = new Map<string, number>();
    for (const entry of periodEntries) {
      if (entry.pages > 0) {
        pagesByDate.set(entry.date, (pagesByDate.get(entry.date) ?? 0) + entry.pages);
      }
    }

    let bestDay: AnalyticsHighlights['bestDay'] = null;
    for (const [date, pages] of pagesByDate.entries()) {
      if (
        !bestDay ||
        pages > bestDay.pages ||
        (pages === bestDay.pages && date.localeCompare(bestDay.date) > 0)
      ) {
        bestDay = { date, pages };
      }
    }

    let longestBookCompleted: AnalyticsHighlights['longestBookCompleted'] = null;
    let durationDaysSum = 0;
    let durationBooksCount = 0;

    for (const { book } of completedBooksInPeriod) {
      if (
        book.totalPages > 0 &&
        (!longestBookCompleted || book.totalPages > longestBookCompleted.pages)
      ) {
        longestBookCompleted = {
          title: book.title,
          author: book.author,
          pages: book.totalPages,
        };
      }

      const startIso = this.extractIsoDate(book.startDate);
      const endIso = this.extractIsoDate(book.endDate);
      if (startIso && endIso) {
        const startMs = new Date(`${startIso}T00:00:00`).getTime();
        const endMs = new Date(`${endIso}T00:00:00`).getTime();
        if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
          const days = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY));
          durationDaysSum += days;
          durationBooksCount += 1;
        }
      }
    }

    const averageDaysToFinishBook =
      durationBooksCount > 0 ? Math.round((durationDaysSum / durationBooksCount) * 10) / 10 : null;

    let topRatedBook: AnalyticsHighlights['topRatedBook'] = null;
    let topRatedPageCount = -1;

    for (const book of periodBooks) {
      const rating = normalizeBookRating(book.rating);
      if (rating === undefined || rating <= 0) {
        continue;
      }

      if (
        !topRatedBook ||
        rating > topRatedBook.rating ||
        (rating === topRatedBook.rating && book.totalPages > topRatedPageCount)
      ) {
        topRatedBook = {
          title: book.title,
          author: book.author,
          rating,
        };
        topRatedPageCount = book.totalPages;
      }
    }

    return {
      bestDay,
      longestBookCompleted,
      averageDaysToFinishBook,
      topRatedBook,
    };
  });

  readonly topLongestBooks = computed<TopBookRankItem[]>(() => {
    const { periodBooks } = this.hybridDataset();
    return periodBooks
      .filter((book) => book.totalPages > 0)
      .map((book) => this.toTopBookRankItem(book))
      .sort(
        (a, b) =>
          b.totalPages - a.totalPages ||
          (b.rating ?? 0) - (a.rating ?? 0) ||
          a.title.localeCompare(b.title)
      );
  });

  readonly topRatedBooks = computed<TopBookRankItem[]>(() => {
    const { periodBooks } = this.hybridDataset();
    return periodBooks
      .map((book) => this.toTopBookRankItem(book))
      .filter((item) => item.rating !== null && item.rating > 0)
      .sort(
        (a, b) =>
          (b.rating ?? 0) - (a.rating ?? 0) ||
          b.totalPages - a.totalPages ||
          a.title.localeCompare(b.title)
      );
  });

  private toTopBookRankItem(book: Book): TopBookRankItem {
    const normalizedRating = normalizeBookRating(book.rating);
    return {
      bookId: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      status: book.status,
      totalPages: book.totalPages,
      rating: normalizedRating !== undefined && normalizedRating > 0 ? normalizedRating : null,
    };
  }

  getDrilldownBooks(filter: AnalyticsDrilldownFilter): Book[] {
    const { periodBooks, allBooks, periodEntries, completedBooksInPeriod } = this.hybridDataset();

    switch (filter.kind) {
      case 'genre': {
        const target = normalizeGenreLabel(filter.genre).toLowerCase();
        return periodBooks.filter((book) =>
          (book.genre ?? []).some((g) => normalizeGenreLabel(g).toLowerCase() === target)
        );
      }
      case 'author': {
        const target = filter.author.trim().toLowerCase();
        return periodBooks.filter((book) => book.author.trim().toLowerCase() === target);
      }
      case 'format':
        return periodBooks.filter((book) => this.mapFormatKey(book.format) === filter.formatKey);
      case 'status':
        return periodBooks.filter((book) => book.status === filter.status);
      case 'rating-bucket':
        return periodBooks.filter((book) => {
          const rating = normalizeBookRating(book.rating);
          return rating !== undefined && rating > 0 && rating >= filter.min && rating <= filter.max;
        });
      case 'length-bucket':
        return periodBooks.filter(
          (book) => classifyLengthBucket(book.totalPages) === filter.bucket
        );
      case 'era': {
        const maxAllowedYear = this.referenceDate().getFullYear() + 2;
        return periodBooks.filter(
          (book) =>
            book.publicationYear !== undefined &&
            Number.isFinite(book.publicationYear) &&
            book.publicationYear > 0 &&
            book.publicationYear <= maxAllowedYear &&
            classifyPublicationEra(book.publicationYear) === filter.era
        );
      }
      case 'date': {
        const bookIds = new Set<string>();
        for (const entry of periodEntries) {
          if (entry.date === filter.date && entry.pages > 0) {
            bookIds.add(entry.bookId);
          }
        }
        for (const item of completedBooksInPeriod) {
          if (item.completionIso === filter.date) {
            bookIds.add(item.book.id);
          }
        }
        return allBooks.filter((book) => bookIds.has(book.id));
      }
      case 'publisher': {
        const target = filter.publisher.trim().toLowerCase();
        return periodBooks.filter(
          (book) => (book.publisher?.trim().toLowerCase() ?? '') === target
        );
      }
    }
  }

  setReferenceDate(date: Date): void {
    const nextDate = new Date(date.getTime());
    this.referenceDate.set(nextDate);
    if (this.periodMode() === 'current-year') {
      this.selectedYear.set(nextDate.getFullYear());
    }
  }

  setPeriodMode(mode: AnalyticsPeriodMode): void {
    this.periodMode.set(mode);
    if (mode === 'current-year') {
      this.selectedYear.set(this.referenceDate().getFullYear());
    }
  }

  selectYear(year: number): void {
    this.selectedYear.set(year);
    this.periodMode.set('specific-year');
  }

  setTrendMetric(metric: AnalyticsTrendMetric): void {
    this.trendMetric.set(metric);
  }

  private computeAverageRating(books: readonly Book[]): number {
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

  private filterBooksForWindow(
    books: readonly Book[],
    booksWithEntries: ReadonlySet<string>,
    window: PeriodWindow
  ): Book[] {
    if (window.mode === 'all-time') {
      return [...books];
    }
    return books.filter((book) => {
      if (booksWithEntries.has(book.id)) {
        return true;
      }
      const anchorIso = this.extractIsoDate(this.getBookAnchorDate(book));
      if (!anchorIso) {
        return false;
      }
      return this.isIsoDateInWindow(
        anchorIso,
        anchorIso.slice(0, 7),
        this.extractYearFromIso(anchorIso),
        window
      );
    });
  }

  private isIsoDateInWindow(
    isoDate: string,
    monthKey: string,
    year: number,
    window: PeriodWindow
  ): boolean {
    if (window.mode === 'all-time') {
      return true;
    }
    if (window.startIsoDate && window.endIsoDate) {
      if (window.mode === 'current-year' || window.mode === 'specific-year') {
        return year === window.targetYear && isoDate <= window.endIsoDate;
      }
      return isoDate >= window.startIsoDate && isoDate <= window.endIsoDate;
    }
    if (window.mode === 'current-year' || window.mode === 'specific-year') {
      return year === window.targetYear;
    }
    if (!window.startMonthKey || !window.endMonthKey) {
      return false;
    }
    return monthKey >= window.startMonthKey && monthKey <= window.endMonthKey;
  }

  private getBookAnchorDate(book: Book): string | undefined {
    if (book.status === 'completed' || book.status === 'abandoned') {
      return book.endDate || book.updatedAt || book.createdAt;
    }
    return book.updatedAt || book.startDate || book.createdAt;
  }

  private mapFormatKey(format: Book['format']): AnalyticsFormatKey {
    const normalized = normalizeBookFormat(format).toLowerCase();
    if (normalized === 'ebook' || normalized === 'e-book' || normalized === 'digital') {
      return 'ebook';
    }
    if (normalized === 'audiolibro' || normalized === 'audiobook') {
      return 'audiobook';
    }
    return 'physical';
  }

  private buildYearMonthKeys(year: number): string[] {
    return Array.from({ length: 12 }, (_, idx) => `${year}-${String(idx + 1).padStart(2, '0')}`);
  }

  private formatMonthKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  private inclusiveDaysBetween(start: Date, end: Date): number {
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const diff = Math.round((endDay.getTime() - startDay.getTime()) / MS_PER_DAY) + 1;
    return Math.max(1, diff);
  }

  private extractIsoDate(rawDate?: string): string | null {
    if (!rawDate) {
      return null;
    }
    const match = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) {
      return match[1];
    }
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      return formatLocalIsoDate(parsed);
    }
    return null;
  }

  private extractYearFromIso(isoDate: string): number {
    return parseInt(isoDate.slice(0, 4), 10);
  }
}
