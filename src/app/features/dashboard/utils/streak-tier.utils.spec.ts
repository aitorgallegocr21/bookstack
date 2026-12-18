import { resolveStreakTier, StreakTierId } from './streak-tier.utils';

describe('resolveStreakTier', () => {
  it.each<{ days: number; expectedId: StreakTierId; expectedLevel: number; next: number | null }>([
    { days: 0, expectedId: 'dormant', expectedLevel: 0, next: 1 },
    { days: 1, expectedId: 'spark', expectedLevel: 1, next: 4 },
    { days: 3, expectedId: 'spark', expectedLevel: 1, next: 4 },
    { days: 4, expectedId: 'small-flame', expectedLevel: 2, next: 8 },
    { days: 7, expectedId: 'small-flame', expectedLevel: 2, next: 8 },
    { days: 8, expectedId: 'growing-flame', expectedLevel: 3, next: 15 },
    { days: 14, expectedId: 'growing-flame', expectedLevel: 3, next: 15 },
    { days: 15, expectedId: 'intense-flame', expectedLevel: 4, next: 30 },
    { days: 29, expectedId: 'intense-flame', expectedLevel: 4, next: 30 },
    { days: 30, expectedId: 'bonfire', expectedLevel: 5, next: 60 },
    { days: 59, expectedId: 'bonfire', expectedLevel: 5, next: 60 },
    { days: 60, expectedId: 'radiant-blaze', expectedLevel: 6, next: 100 },
    { days: 99, expectedId: 'radiant-blaze', expectedLevel: 6, next: 100 },
    { days: 100, expectedId: 'eternal-flame', expectedLevel: 7, next: null },
    { days: 365, expectedId: 'eternal-flame', expectedLevel: 7, next: null },
  ])(
    'resolves $days days to $expectedId (level $expectedLevel, next $next)',
    ({ days, expectedId, expectedLevel, next }) => {
      const result = resolveStreakTier(days);
      expect(result.id).toBe(expectedId);
      expect(result.level).toBe(expectedLevel);
      expect(result.nextMilestone).toBe(next);
    }
  );

  it('guards negative, NaN, and Infinity values safely to dormant', () => {
    expect(resolveStreakTier(-5).id).toBe('dormant');
    expect(resolveStreakTier(Number.NaN).id).toBe('dormant');
    expect(resolveStreakTier(Number.POSITIVE_INFINITY).id).toBe('dormant');
    expect(resolveStreakTier(Number.NEGATIVE_INFINITY).id).toBe('dormant');
  });

  it('floors fractional streak numbers consistently', () => {
    expect(resolveStreakTier(3.9).id).toBe('spark');
    expect(resolveStreakTier(7.8).id).toBe('small-flame');
  });
});
