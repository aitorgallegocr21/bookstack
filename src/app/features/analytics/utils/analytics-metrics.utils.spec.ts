import {
  buildHeatmapGrid,
  classifyCriticProfile,
  classifyLengthBucket,
  classifyPublicationEra,
  computeDeltaBadge,
  computeHeatmapIntensity,
  computeMedian,
  computeStandardDeviation,
  estimateTbrMonthsToClear,
  normalizeGenreLabel,
} from './analytics-metrics.utils';

describe('analytics-metrics.utils', () => {
  it('computes period-over-period delta badges safely', () => {
    expect(computeDeltaBadge(12, 10)).toEqual({
      current: 12,
      previous: 10,
      deltaPercent: 20,
      direction: 'up',
    });

    expect(computeDeltaBadge(8, 10)).toEqual({
      current: 8,
      previous: 10,
      deltaPercent: -20,
      direction: 'down',
    });

    expect(computeDeltaBadge(5, 0)).toEqual({
      current: 5,
      previous: 0,
      deltaPercent: null,
      direction: 'up',
    });

    expect(computeDeltaBadge(0, 0)).toEqual({
      current: 0,
      previous: 0,
      deltaPercent: 0,
      direction: 'flat',
    });
  });

  it('computes median, standard deviation, and critic profile', () => {
    expect(computeMedian([])).toBe(0);
    expect(computeMedian([7, 9, 8])).toBe(8);
    expect(computeMedian([6, 8, 9, 10])).toBe(8.5);

    expect(computeStandardDeviation([8])).toBe(0);
    expect(computeStandardDeviation([8, 8, 8])).toBe(0);
    expect(computeStandardDeviation([6, 10])).toBe(2);

    expect(classifyCriticProfile(9.0, 2)).toBe('insufficient');
    expect(classifyCriticProfile(8.5, 4)).toBe('generous');
    expect(classifyCriticProfile(7.2, 5)).toBe('balanced');
    expect(classifyCriticProfile(5.8, 3)).toBe('selective');
  });

  it('classifies length buckets and publication eras', () => {
    expect(classifyLengthBucket(0)).toBeNull();
    expect(classifyLengthBucket(-10)).toBeNull();
    expect(classifyLengthBucket(180)).toBe('short');
    expect(classifyLengthBucket(350)).toBe('medium');
    expect(classifyLengthBucket(620)).toBe('long');
    expect(classifyLengthBucket(900)).toBe('epic');

    expect(classifyPublicationEra(1937)).toBe('pre-1950');
    expect(classifyPublicationEra(1954)).toBe('1950s');
    expect(classifyPublicationEra(1984)).toBe('1980s');
    expect(classifyPublicationEra(2015)).toBe('2010s');
    expect(classifyPublicationEra(2024)).toBe('2020s+');
  });

  it('computes quartile heatmap intensity and Monday-aligned grid', () => {
    expect(computeHeatmapIntensity(0, 100)).toBe(0);
    expect(computeHeatmapIntensity(20, 100)).toBe(1);
    expect(computeHeatmapIntensity(45, 100)).toBe(2);
    expect(computeHeatmapIntensity(70, 100)).toBe(3);
    expect(computeHeatmapIntensity(95, 100)).toBe(4);

    const dailyMap = new Map([
      ['2026-01-05', { pages: 40, booksCount: 0, timeMinutes: 30 }],
      ['2026-01-06', { pages: 80, booksCount: 1, timeMinutes: 60 }],
      ['2026-01-08', { pages: 20, booksCount: 0, timeMinutes: 15 }],
    ]);

    const grid = buildHeatmapGrid('2026-01-05', '2026-01-11', dailyMap, () => true);
    expect(grid.weeks).toHaveLength(1);
    expect(grid.weeks[0]).toHaveLength(7);
    expect(grid.activeDays).toBe(3);
    expect(grid.totalDays).toBe(7);
    expect(grid.consistencyPercent).toBe(43);
    expect(grid.periodLongestStreak).toBe(2);
    expect(grid.maxPagesDay).toBe(80);
    expect(grid.cells.find((c) => c.date === '2026-01-06')?.intensityLevel).toBe(4);
    expect(grid.cells.find((c) => c.date === '2026-01-08')?.intensityLevel).toBe(1);
  });

  it('estimates TBR clear time and normalizes genres', () => {
    expect(estimateTbrMonthsToClear(0, 500)).toBe(0);
    expect(estimateTbrMonthsToClear(1200, 0)).toBeNull();
    expect(estimateTbrMonthsToClear(1200, 400)).toBe(3);
    expect(estimateTbrMonthsToClear(1000, 300)).toBe(3.3);

    expect(normalizeGenreLabel('  Sci   Fi  ')).toBe('Sci Fi');
  });
});
