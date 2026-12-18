import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { DEFAULT_SAGA_FILTER_STATE, SagaAggregation } from '@domain/series/models/series.model';
import {
  buildTimelineSlots,
  computeMissingVolumes,
  countActiveSagaAdvancedFilters,
  matchesSagaAdvancedFilters,
  matchesSagaAuthor,
  matchesSagaCoverFilter,
  matchesSagaFormat,
  matchesSagaGenres,
  matchesSagaPublicationStatus,
  matchesSagaRating,
  matchesSagaReadingYear,
  matchesSagaVolumeRange,
  normalizeSeriesKey,
  resolveSagaBentoScale,
  sortSagaBooksChronologically,
  sortSagas,
} from '@domain/series/utils/series.utils';

function createBook(overrides: Partial<Book> = {}): Book {
  return {
    id: overrides.id ?? 'book-1',
    title: overrides.title ?? 'Book Title',
    author: overrides.author ?? 'Author Name',
    totalPages: overrides.totalPages ?? 300,
    currentPage: overrides.currentPage ?? 0,
    status: overrides.status ?? 'pending',
    format: overrides.format ?? 'physical',
    createdAt: overrides.createdAt ?? '2026-01-01T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('series.utils', () => {
  describe('normalizeSeriesKey', () => {
    it('trims, collapses whitespace, strips diacritics, and lowercases', () => {
      expect(normalizeSeriesKey('  El  Archivo   de las Tormentas  ')).toBe(
        'el archivo de las tormentas'
      );
      expect(normalizeSeriesKey('Crónica del Asesino de Reyes')).toBe(
        'cronica del asesino de reyes'
      );
      expect(normalizeSeriesKey('EL ARCHIVO DE LAS TORMENTAS')).toBe('el archivo de las tormentas');
    });

    it('returns empty string for nullish or blank inputs', () => {
      expect(normalizeSeriesKey('')).toBe('');
      expect(normalizeSeriesKey('   ')).toBe('');
      expect(normalizeSeriesKey(null)).toBe('');
      expect(normalizeSeriesKey(undefined)).toBe('');
    });
  });

  describe('computeMissingVolumes', () => {
    it('detects internal gaps up to highest owned volume', () => {
      expect(computeMissingVolumes([1, 3, 5])).toEqual([2, 4]);
    });

    it('extends missing volumes up to expectedVolumes when higher than highestOwned', () => {
      expect(computeMissingVolumes([1, 2], 4)).toEqual([3, 4]);
      expect(computeMissingVolumes([], 3)).toEqual([1, 2, 3]);
    });

    it('ignores non-positive or non-integer volume numbers', () => {
      expect(computeMissingVolumes([0, -1, 1.5, 2], 3)).toEqual([1, 3]);
    });

    it('returns empty array when all volumes 1..maxVolume are owned', () => {
      expect(computeMissingVolumes([1, 2, 3], 3)).toEqual([]);
      expect(computeMissingVolumes([])).toEqual([]);
    });
  });

  describe('resolveSagaBentoScale', () => {
    it('maps <=2 to compact, 3..5 to medium, and >=6 to showcase', () => {
      expect(resolveSagaBentoScale(0)).toBe('compact');
      expect(resolveSagaBentoScale(1)).toBe('compact');
      expect(resolveSagaBentoScale(2)).toBe('compact');
      expect(resolveSagaBentoScale(3)).toBe('medium');
      expect(resolveSagaBentoScale(5)).toBe('medium');
      expect(resolveSagaBentoScale(6)).toBe('showcase');
      expect(resolveSagaBentoScale(10)).toBe('showcase');
    });
  });

  describe('sortSagaBooksChronologically', () => {
    it('sorts by volumeNumber, then publicationYear, then createdAt, then title', () => {
      const b1 = createBook({
        id: 'b1',
        title: 'Zeta',
        publicationYear: 2015,
        createdAt: '2026-01-03T00:00:00.000Z',
        series: { id: 's1', name: 'Saga', volumeNumber: 2 },
      });
      const b2 = createBook({
        id: 'b2',
        title: 'Alpha',
        publicationYear: 2010,
        createdAt: '2026-01-02T00:00:00.000Z',
        series: { id: 's1', name: 'Saga', volumeNumber: 1 },
      });
      const b3 = createBook({
        id: 'b3',
        title: 'Unnumbered Older',
        publicationYear: 2005,
        createdAt: '2026-01-05T00:00:00.000Z',
        series: { id: 's1', name: 'Saga' },
      });
      const b4 = createBook({
        id: 'b4',
        title: 'Unnumbered Newer',
        publicationYear: 2005,
        createdAt: '2026-01-01T00:00:00.000Z',
        series: { id: 's1', name: 'Saga' },
      });

      const sorted = sortSagaBooksChronologically([b1, b3, b2, b4]);
      expect(sorted.map((b) => b.id)).toEqual(['b2', 'b1', 'b4', 'b3']);
    });
  });

  describe('buildTimelineSlots', () => {
    it('interleaves owned and missing volumes in order and appends unnumbered books at the end', () => {
      const v1 = createBook({
        id: 'v1',
        title: 'Vol 1',
        series: { id: 's1', name: 'Saga', volumeNumber: 1 },
      });
      const v3 = createBook({
        id: 'v3',
        title: 'Vol 3',
        series: { id: 's1', name: 'Saga', volumeNumber: 3 },
      });
      const novella = createBook({
        id: 'nov',
        title: 'Novella',
        series: { id: 's1', name: 'Saga' },
      });

      const slots = buildTimelineSlots([v1, v3, novella], [2, 4]);
      expect(slots.map((s) => `${s.kind}:${s.volumeNumber ?? 'none'}`)).toEqual([
        'owned:1',
        'missing:2',
        'owned:3',
        'missing:4',
        'owned:none',
      ]);
      expect(slots[0].book?.id).toBe('v1');
      expect(slots[1].book).toBeUndefined();
      expect(slots[4].book?.id).toBe('nov');
    });
  });

  describe('advanced saga filter matchers', () => {
    function createSaga(overrides: Partial<SagaAggregation> = {}): SagaAggregation {
      const books = overrides.books ?? [
        createBook({
          id: 'b1',
          format: 'physical',
          genre: ['Fantasía', 'Aventura'],
          coverUrl: 'https://example.com/1.jpg',
          startDate: '2025-02-10',
        }),
      ];
      return {
        id: 's1',
        normalizedKey: 'saga',
        name: 'Saga',
        authors: overrides.authors ?? ['Brandon Sanderson'],
        books,
        timelineSlots: [],
        ownedCount: books.length,
        totalTargetVolumes: overrides.totalTargetVolumes ?? books.length,
        completedCount: 0,
        readingCount: 0,
        pendingCount: books.length,
        abandonedCount: 0,
        discardedCount: 0,
        isDropped: false,
        missingVolumes: [],
        totalPages: 300,
        readPages: 0,
        progressPercent: 0,
        averageRating: overrides.averageRating,
        totalReadingMinutes: 0,
        nextBookToRead: books[0] ?? null,
        statusCategory: 'pending',
        bentoScale: 'compact',
        lastActivityAt: '2026-01-01T00:00:00.000Z',
        metadata: overrides.metadata,
      };
    }

    it('matches publicationStatus including unset', () => {
      const ongoing = createSaga({
        metadata: {
          id: 's1',
          normalizedKey: 'saga',
          name: 'Saga',
          publicationStatus: 'ongoing',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      });
      const unset = createSaga({ metadata: undefined });

      expect(matchesSagaPublicationStatus(ongoing, 'all')).toBe(true);
      expect(matchesSagaPublicationStatus(ongoing, 'ongoing')).toBe(true);
      expect(matchesSagaPublicationStatus(ongoing, 'completed')).toBe(false);
      expect(matchesSagaPublicationStatus(unset, 'unset')).toBe(true);
      expect(matchesSagaPublicationStatus(ongoing, 'unset')).toBe(false);
    });

    it('matches volumeRange tiers (short <= 3, medium 4-6, epic >= 7)', () => {
      expect(matchesSagaVolumeRange(createSaga({ totalTargetVolumes: 3 }), 'short')).toBe(true);
      expect(matchesSagaVolumeRange(createSaga({ totalTargetVolumes: 4 }), 'short')).toBe(false);
      expect(matchesSagaVolumeRange(createSaga({ totalTargetVolumes: 4 }), 'medium')).toBe(true);
      expect(matchesSagaVolumeRange(createSaga({ totalTargetVolumes: 6 }), 'medium')).toBe(true);
      expect(matchesSagaVolumeRange(createSaga({ totalTargetVolumes: 7 }), 'epic')).toBe(true);
    });

    it('matches ratingFilter thresholds on 0-10 averageRating and unrated', () => {
      expect(matchesSagaRating(createSaga({ averageRating: 6 }), '3')).toBe(true);
      expect(matchesSagaRating(createSaga({ averageRating: 5.9 }), '3')).toBe(false);
      expect(matchesSagaRating(createSaga({ averageRating: 8 }), '4')).toBe(true);
      expect(matchesSagaRating(createSaga({ averageRating: 9 }), '4.5')).toBe(true);
      expect(matchesSagaRating(createSaga({ averageRating: undefined }), 'unrated')).toBe(true);
      expect(matchesSagaRating(createSaga({ averageRating: 8 }), 'unrated')).toBe(false);
    });

    it('matches format, genres (OR), diacritic-insensitive author, readingYear, and covers', () => {
      const saga = createSaga({
        authors: ['José Saramago'],
        books: [
          createBook({
            id: 'b1',
            format: 'Ebook',
            genre: ['Ciencia Ficción'],
            coverUrl: 'https://example.com/1.jpg',
            startDate: '2024-05-01',
          }),
          createBook({
            id: 'b2',
            format: 'physical',
            genre: ['Distopía'],
            coverUrl: '',
            endDate: '2025-07-01',
          }),
        ],
      });

      expect(matchesSagaFormat(saga, 'ebook')).toBe(true);
      expect(matchesSagaFormat(saga, 'audiobook')).toBe(false);
      expect(matchesSagaGenres(saga, ['ciencia ficcion'])).toBe(true);
      expect(matchesSagaGenres(saga, ['Romance'])).toBe(false);
      expect(matchesSagaAuthor(saga, 'jose saramago')).toBe(true);
      expect(matchesSagaAuthor(saga, 'Other Author')).toBe(false);
      expect(matchesSagaReadingYear(saga, 2024)).toBe(true);
      expect(matchesSagaReadingYear(saga, 2025)).toBe(true);
      expect(matchesSagaReadingYear(saga, 2023, new Map([['b2', new Set([2023])]]))).toBe(true);
      expect(matchesSagaReadingYear(saga, 2022)).toBe(false);
      expect(matchesSagaCoverFilter(saga, 'missing-covers')).toBe(true);
      expect(matchesSagaCoverFilter(saga, 'complete-covers')).toBe(false);
    });

    it('counts active advanced filters and matches combined state', () => {
      expect(countActiveSagaAdvancedFilters(DEFAULT_SAGA_FILTER_STATE)).toBe(0);

      const state = {
        ...DEFAULT_SAGA_FILTER_STATE,
        publicationStatus: 'ongoing' as const,
        volumeRange: 'epic' as const,
        ratingFilter: '4' as const,
        format: 'physical',
        genres: ['Fantasía'],
        author: 'Brandon Sanderson',
        readingYear: 2025,
        coverFilter: 'complete-covers' as const,
      };
      expect(countActiveSagaAdvancedFilters(state)).toBe(8);

      const matchingSaga = createSaga({
        totalTargetVolumes: 10,
        averageRating: 8.5,
        metadata: {
          id: 's1',
          normalizedKey: 'saga',
          name: 'Saga',
          publicationStatus: 'ongoing',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      });
      expect(matchesSagaAdvancedFilters(matchingSaga, state)).toBe(true);
    });

    describe('sortSagas', () => {
      const makeSortSaga = (overrides: Partial<SagaAggregation>): SagaAggregation => ({
        ...createSaga(),
        ...overrides,
      });

      const sagaAlpha = makeSortSaga({
        id: 'alpha',
        name: 'Alpha',
        statusCategory: 'reading',
        progressPercent: 50,
        completedCount: 1,
        ownedCount: 2,
        totalTargetVolumes: 4,
        missingVolumes: [3, 4],
        totalPages: 800,
        averageRating: 4.2,
        lastActivityAt: '2026-02-01T10:00:00.000Z',
      });

      const sagaBeta = makeSortSaga({
        id: 'beta',
        name: 'Beta',
        statusCategory: 'completed',
        progressPercent: 100,
        completedCount: 2,
        ownedCount: 2,
        totalTargetVolumes: 2,
        missingVolumes: [],
        totalPages: 450,
        averageRating: 4.9,
        lastActivityAt: '2026-01-15T10:00:00.000Z',
      });

      const sagaGamma = makeSortSaga({
        id: 'gamma',
        name: 'Gamma',
        statusCategory: 'pending',
        progressPercent: 0,
        completedCount: 0,
        ownedCount: 3,
        totalTargetVolumes: 6,
        missingVolumes: [4, 5, 6],
        totalPages: 1500,
        averageRating: undefined,
        lastActivityAt: '2026-03-01T10:00:00.000Z',
      });

      const sagas = [sagaAlpha, sagaBeta, sagaGamma];

      it('sorts deterministically across all 10 SagaSortOption comparators', () => {
        expect(sortSagas(sagas, 'recent').map((s) => s.name)).toEqual(['Gamma', 'Alpha', 'Beta']);
        expect(sortSagas(sagas, 'completed-first').map((s) => s.name)).toEqual([
          'Beta',
          'Alpha',
          'Gamma',
        ]);
        expect(sortSagas(sagas, 'progress-desc').map((s) => s.name)).toEqual([
          'Beta',
          'Alpha',
          'Gamma',
        ]);
        expect(sortSagas(sagas, 'volumes-desc').map((s) => s.name)).toEqual([
          'Gamma',
          'Alpha',
          'Beta',
        ]);
        expect(sortSagas(sagas, 'volumes-asc').map((s) => s.name)).toEqual([
          'Beta',
          'Alpha',
          'Gamma',
        ]);
        expect(sortSagas(sagas, 'missing-desc').map((s) => s.name)).toEqual([
          'Gamma',
          'Alpha',
          'Beta',
        ]);
        expect(sortSagas(sagas, 'pages-desc').map((s) => s.name)).toEqual([
          'Gamma',
          'Alpha',
          'Beta',
        ]);
        expect(sortSagas(sagas, 'rating-desc').map((s) => s.name)).toEqual([
          'Beta',
          'Alpha',
          'Gamma',
        ]);
        expect(sortSagas(sagas, 'title-asc').map((s) => s.name)).toEqual([
          'Alpha',
          'Beta',
          'Gamma',
        ]);
        expect(sortSagas(sagas, 'title-desc').map((s) => s.name)).toEqual([
          'Gamma',
          'Beta',
          'Alpha',
        ]);
      });
    });
  });
});
