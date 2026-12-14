import { describe, expect, it } from 'vitest';
import { buildReadingYearsByBookMap } from './temporal-bounds.utils';

describe('core temporal-bounds.utils', () => {
  it('buildReadingYearsByBookMap collects valid years from book dates and positive-page logs only', () => {
    const refDate = new Date('2026-06-15T12:00:00Z');
    const result = buildReadingYearsByBookMap(
      [
        { id: 'b1', startDate: '2024-03-01', endDate: '2025-01-10' },
        { id: 'b2', startDate: '2925-01-01', endDate: null },
      ],
      [
        { bookId: 'b1', date: '2026-02-10', pagesRead: 25 },
        { bookId: 'b2', date: '2025-05-01', pagesRead: 0 },
        { bookId: 'b2', date: '2023-11-20', pagesRead: 12 },
      ],
      refDate
    );

    expect(Array.from(result.get('b1') ?? []).sort()).toEqual([2024, 2025, 2026]);
    expect(Array.from(result.get('b2') ?? []).sort()).toEqual([2023]);
  });
});
