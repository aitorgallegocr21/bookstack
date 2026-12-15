import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { computeFormatDistribution } from './analytics-distributions.utils';
import { getAnalyticsDrilldownBooks } from './analytics-records.utils';
import { HybridDataset } from './analytics-period.utils';

function makeBook(overrides: Partial<Book>): Book {
  return {
    id: overrides.id ?? 'b-1',
    title: overrides.title ?? 'Book',
    author: overrides.author ?? 'Author',
    totalPages: overrides.totalPages ?? 300,
    currentPage: overrides.currentPage ?? 300,
    status: overrides.status ?? 'completed',
    format: overrides.format ?? 'Físico',
    formats: overrides.formats,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('analytics multi-format distribution & drilldown', () => {
  it('counts each owned format on multi-format books and returns them in format drill-down', () => {
    const multiBook = makeBook({
      id: 'b-multi',
      format: 'Físico',
      formats: ['Físico', 'Ebook'],
    });
    const audioBook = makeBook({
      id: 'b-audio',
      format: 'Audiolibro',
    });

    const dataset: HybridDataset = {
      allBooks: [multiBook, audioBook],
      allLogs: [],
      parsedLogs: [],
      allHybridEntries: [],
      allCompletedBooks: [],
      streakInfo: {
        currentStreak: 0,
        longestStreak: 0,
        hasReadToday: false,
        weeklyActivity: [],
      },
      periodBooks: [multiBook, audioBook],
      periodLogs: [],
      periodEntries: [],
      completedBooksInPeriod: [],
      pagesByBookInPeriod: new Map([
        ['b-multi', 300],
        ['b-audio', 150],
      ]),
      effectiveSpanDays: 30,
    };

    const dist = computeFormatDistribution(dataset);
    const physical = dist.find((d) => d.formatKey === 'physical');
    const ebook = dist.find((d) => d.formatKey === 'ebook');
    const audiobook = dist.find((d) => d.formatKey === 'audiobook');

    expect(physical?.count).toBe(1);
    expect(ebook?.count).toBe(1);
    expect(audiobook?.count).toBe(1);

    const refDate = new Date('2026-06-15T12:00:00.000Z');
    const ebookRecords = getAnalyticsDrilldownBooks(
      { kind: 'format', formatKey: 'ebook' },
      dataset,
      refDate
    );
    const physicalRecords = getAnalyticsDrilldownBooks(
      { kind: 'format', formatKey: 'physical' },
      dataset,
      refDate
    );
    expect(ebookRecords.map((b) => b.id)).toEqual(['b-multi']);
    expect(physicalRecords.map((b) => b.id)).toEqual(['b-multi']);
  });
});
