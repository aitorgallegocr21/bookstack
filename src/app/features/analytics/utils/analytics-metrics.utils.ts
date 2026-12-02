import {
  AnalyticsDeltaBadge,
  AnalyticsHeatmapCell,
  AnalyticsHeatmapSummary,
  CriticProfile,
  HeatmapIntensityLevel,
  LengthBucketKey,
  PublicationEraKey,
} from '../models/analytics.model';

export interface DailyHeatmapInput {
  pages: number;
  booksCount: number;
  timeMinutes: number;
  hasExplicitPages?: boolean;
  hasInferredPages?: boolean;
}

export const LENGTH_BUCKET_ORDER: readonly LengthBucketKey[] = ['short', 'medium', 'long', 'epic'];

export const PUBLICATION_ERA_ORDER: readonly PublicationEraKey[] = [
  'pre-1950',
  '1950s',
  '1960s',
  '1970s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  '2020s+',
];

/**
 * Computes a period-over-period comparison badge between current and previous values.
 */
export function computeDeltaBadge(current: number, previous: number): AnalyticsDeltaBadge {
  const diff = current - previous;
  const direction: AnalyticsDeltaBadge['direction'] = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

  let deltaPercent: number | null = null;
  if (previous > 0) {
    deltaPercent = Math.round(((current - previous) / previous) * 100);
  } else if (previous === 0 && current === 0) {
    deltaPercent = 0;
  }

  return {
    current,
    previous,
    deltaPercent,
    direction,
  };
}

/**
 * Computes the statistical median of a numeric array (0 for empty arrays).
 */
export function computeMedian(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return Math.round(raw * 10) / 10;
}

/**
 * Computes the population standard deviation of a numeric array (0 for fewer than 2 items).
 */
export function computeStandardDeviation(values: readonly number[], mean?: number): number {
  if (values.length < 2) {
    return 0;
  }
  const avg = mean ?? values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + (val - avg) ** 2, 0) / values.length;
  return Math.round(Math.sqrt(variance) * 100) / 100;
}

/**
 * Classifies a reader's rating tendency based on average rating and sample size.
 */
export function classifyCriticProfile(averageRating: number, ratedCount: number): CriticProfile {
  if (ratedCount < 3) {
    return 'insufficient';
  }
  if (averageRating >= 8) {
    return 'generous';
  }
  if (averageRating >= 6.5) {
    return 'balanced';
  }
  return 'selective';
}

/**
 * Maps a page count into a length tier bucket, or null when pages are non-positive.
 */
export function classifyLengthBucket(totalPages: number): LengthBucketKey | null {
  if (!Number.isFinite(totalPages) || totalPages <= 0) {
    return null;
  }
  if (totalPages < 250) {
    return 'short';
  }
  if (totalPages < 500) {
    return 'medium';
  }
  if (totalPages < 750) {
    return 'long';
  }
  return 'epic';
}

/**
 * Maps a publication year into a decade/era bucket.
 */
export function classifyPublicationEra(year: number): PublicationEraKey {
  if (year < 1950) {
    return 'pre-1950';
  }
  if (year < 1960) {
    return '1950s';
  }
  if (year < 1970) {
    return '1960s';
  }
  if (year < 1980) {
    return '1970s';
  }
  if (year < 1990) {
    return '1980s';
  }
  if (year < 2000) {
    return '1990s';
  }
  if (year < 2010) {
    return '2000s';
  }
  if (year < 2020) {
    return '2010s';
  }
  return '2020s+';
}

/**
 * Assigns a 0..4 quartile heatmap intensity level relative to max daily pages.
 */
export function computeHeatmapIntensity(pages: number, maxPages: number): HeatmapIntensityLevel {
  if (pages <= 0 || maxPages <= 0) {
    return 0;
  }
  const ratio = pages / maxPages;
  if (ratio <= 0.25) {
    return 1;
  }
  if (ratio <= 0.5) {
    return 2;
  }
  if (ratio <= 0.75) {
    return 3;
  }
  return 4;
}

/**
 * Formats a local Date instance as YYYY-MM-DD.
 */
export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generates a Monday-aligned 7-row-per-week calendar heatmap grid and summary stats.
 */
export function buildHeatmapGrid(
  startDateIso: string,
  endDateIso: string,
  dailyMap: ReadonlyMap<string, DailyHeatmapInput>,
  inPeriodCheck: (dateIso: string) => boolean
): AnalyticsHeatmapSummary {
  const start = new Date(`${startDateIso}T00:00:00`);
  const end = new Date(`${endDateIso}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return {
      cells: [],
      weeks: [],
      activeDays: 0,
      totalDays: 0,
      consistencyPercent: 0,
      periodLongestStreak: 0,
      maxPagesDay: 0,
      startDate: startDateIso,
      endDate: endDateIso,
    };
  }

  let maxPagesDay = 0;
  let activeDays = 0;
  let totalDays = 0;
  let currentStreak = 0;
  let periodLongestStreak = 0;

  const cursorCheck = new Date(start.getTime());
  while (cursorCheck <= end) {
    const iso = formatLocalIsoDate(cursorCheck);
    if (inPeriodCheck(iso)) {
      totalDays += 1;
      const entry = dailyMap.get(iso);
      const pages = entry?.pages ?? 0;
      if (pages > 0) {
        activeDays += 1;
        currentStreak += 1;
        if (currentStreak > periodLongestStreak) {
          periodLongestStreak = currentStreak;
        }
        if (pages > maxPagesDay) {
          maxPagesDay = pages;
        }
      } else {
        currentStreak = 0;
      }
    }
    cursorCheck.setDate(cursorCheck.getDate() + 1);
  }

  // Align grid to Monday .. Sunday
  const gridStart = new Date(start.getTime());
  const startDayOffset = gridStart.getDay() === 0 ? 6 : gridStart.getDay() - 1;
  gridStart.setDate(gridStart.getDate() - startDayOffset);

  const gridEnd = new Date(end.getTime());
  const endDayOffset = gridEnd.getDay() === 0 ? 0 : 7 - gridEnd.getDay();
  gridEnd.setDate(gridEnd.getDate() + endDayOffset);

  const cells: AnalyticsHeatmapCell[] = [];
  const weeks: AnalyticsHeatmapCell[][] = [];
  let currentWeek: AnalyticsHeatmapCell[] = [];

  const gridCursor = new Date(gridStart.getTime());
  while (gridCursor <= gridEnd) {
    const iso = formatLocalIsoDate(gridCursor);
    const inPeriod = iso >= startDateIso && iso <= endDateIso && inPeriodCheck(iso);
    const entry = dailyMap.get(iso);
    const pages = inPeriod ? (entry?.pages ?? 0) : 0;
    const booksCount = inPeriod ? (entry?.booksCount ?? 0) : 0;
    const timeMinutes = inPeriod ? (entry?.timeMinutes ?? 0) : 0;
    const hasInferredActivity = inPeriod && Boolean(entry?.hasInferredPages) && pages > 0;
    const isFullyInferred = hasInferredActivity && !entry?.hasExplicitPages;

    const computedIntensity = inPeriod ? computeHeatmapIntensity(pages, maxPagesDay) : 0;
    const isDayActive = inPeriod && (pages > 0 || booksCount > 0 || timeMinutes > 0);
    const intensityLevel: HeatmapIntensityLevel =
      isDayActive && computedIntensity === 0 ? 1 : computedIntensity;

    const cell: AnalyticsHeatmapCell = {
      date: iso,
      pages,
      booksCount,
      timeMinutes,
      intensityLevel,
      inPeriod,
      hasInferredActivity,
      isFullyInferred,
    };

    if (inPeriod) {
      cells.push(cell);
    }

    currentWeek.push(cell);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }

    gridCursor.setDate(gridCursor.getDate() + 1);
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const consistencyPercent = totalDays > 0 ? Math.round((activeDays / totalDays) * 100) : 0;

  return {
    cells,
    weeks,
    activeDays,
    totalDays,
    consistencyPercent,
    periodLongestStreak,
    maxPagesDay,
    startDate: startDateIso,
    endDate: endDateIso,
  };
}

/**
 * Estimates months required to clear pending backlog pages given a monthly pages pace.
 */
export function estimateTbrMonthsToClear(
  pendingPagesTotal: number,
  monthlyPagesPace: number
): number | null {
  if (pendingPagesTotal <= 0) {
    return 0;
  }
  if (monthlyPagesPace <= 0) {
    return null;
  }
  return Math.round((pendingPagesTotal / monthlyPagesPace) * 10) / 10;
}

/**
 * Normalizes a genre or tag string by trimming and collapsing whitespace.
 */
export function normalizeGenreLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}
