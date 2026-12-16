import { describe, expect, it } from 'vitest';
import { BookMetadataCandidate } from '../models/book-metadata.model';
import {
  computeAuthorSimilarityScore,
  computeTitleSimilarityScore,
  fuseEquivalentCandidates,
  isStrictAuthorMatch,
  isStrictTitleMatch,
  mergeCandidates,
  rankBalancedCandidates,
  scoreCandidateCompleteness,
  scoreCandidateRelevance,
} from './metadata-fusion.utils';

function makeCandidate(overrides: Partial<BookMetadataCandidate> = {}): BookMetadataCandidate {
  return {
    id: 'gb:1',
    title: 'El camino de los reyes',
    author: 'Brandon Sanderson',
    source: 'googlebooks',
    ...overrides,
  };
}

describe('metadata-fusion.utils', () => {
  describe('title & author matching intelligence', () => {
    it('strips edition noise, leading articles, and subtitles when matching titles', () => {
      expect(
        isStrictTitleMatch(
          'El nombre del viento (Edición ilustrada)',
          'Nombre del viento: Crónica del Asesino de Reyes [Tapa dura]'
        )
      ).toBe(true);
      expect(isStrictTitleMatch('The Way of Kings', 'Way of Kings (Deluxe Edition)')).toBe(true);
      expect(
        computeTitleSimilarityScore('El camino de los reyes', 'El camino de los reyes')
      ).toBeGreaterThan(
        computeTitleSimilarityScore('El camino de los reyes', 'Palabras radiantes')
      );
    });

    it('matches inverted Last, First names, middle initials, and abbreviated first names', () => {
      expect(isStrictAuthorMatch('Brandon Sanderson', 'Sanderson, Brandon')).toBe(true);
      expect(isStrictAuthorMatch('George R. R. Martin', 'Martin, George')).toBe(true);
      expect(isStrictAuthorMatch('Brandon Sanderson', 'Sanderson, B.')).toBe(true);
      expect(isStrictAuthorMatch('Brandon Sanderson', 'Patrick Rothfuss')).toBe(false);
      expect(
        computeAuthorSimilarityScore('Brandon Sanderson', 'Sanderson, Brandon')
      ).toBeGreaterThan(computeAuthorSimilarityScore('Brandon Sanderson', 'Patrick Rothfuss'));
    });
  });

  describe('completeness, language affinity & synopsis fusion', () => {
    it('awards completeness bonus for synopsis alongside cover, pages, and isbn', () => {
      const withoutSynopsis = makeCandidate({ coverUrl: 'https://example.com/cover.jpg' });
      const withSynopsis = makeCandidate({
        coverUrl: 'https://example.com/cover.jpg',
        synopsis: 'Roshar es un mundo de piedra y tormentas.',
      });

      expect(scoreCandidateCompleteness(withSynopsis)).toBeGreaterThan(
        scoreCandidateCompleteness(withoutSynopsis)
      );
    });

    it('breaks ties in favor of candidates matching the active UI language without hiding richer editions', () => {
      const englishSameScore = makeCandidate({
        id: 'gb:en',
        title: 'Dune',
        author: 'Frank Herbert',
        language: 'en',
        coverUrl: 'https://example.com/en.jpg',
        totalPages: 688,
        source: 'googlebooks',
      });
      const spanishSameScore = makeCandidate({
        id: 'apple:es',
        title: 'Dune',
        author: 'Frank Herbert',
        language: 'es',
        coverUrl: 'https://example.com/es.jpg',
        totalPages: 688,
        source: 'applebooks',
      });

      const rankedEs = rankBalancedCandidates(
        [englishSameScore, spanishSameScore],
        8,
        ['googlebooks', 'applebooks'],
        { title: 'Dune', author: 'Frank Herbert', preferredLanguage: 'es' }
      );
      expect(rankedEs[0].id).toBe('apple:es');
      expect(rankedEs.map((c) => c.id)).toContain('gb:en');

      const rankedEn = rankBalancedCandidates(
        [englishSameScore, spanishSameScore],
        8,
        ['googlebooks', 'applebooks'],
        { title: 'Dune', author: 'Frank Herbert', preferredLanguage: 'en' }
      );
      expect(rankedEn[0].id).toBe('gb:en');
    });

    it('scores exact title and author match higher than unrelated partial matches', () => {
      const exact = makeCandidate({
        id: 'gb:exact',
        title: 'Elantris',
        author: 'Brandon Sanderson',
      });
      const partial = makeCandidate({
        id: 'gb:partial',
        title: 'Elantris: The Art Book',
        author: 'Other Author',
      });

      const ctx = { title: 'Elantris', author: 'Brandon Sanderson', preferredLanguage: 'es' };
      expect(scoreCandidateRelevance(exact, ctx)).toBeGreaterThan(
        scoreCandidateRelevance(partial, ctx)
      );
    });

    it('merges synopsis preferring the active UI language and fuses equivalent candidates', () => {
      const enCandidate = makeCandidate({
        id: 'gb:1',
        isbn: '9780765326355',
        language: 'en',
        synopsis: 'English editorial description.',
        source: 'googlebooks',
      });
      const esCandidate = makeCandidate({
        id: 'apple:2',
        isbn: '9780765326355',
        language: 'es',
        synopsis: 'Sinopsis oficial en español.',
        coverUrl: 'https://example.com/cover.jpg',
        source: 'applebooks',
      });

      const merged = mergeCandidates(enCandidate, esCandidate, 'es');
      expect(merged.synopsis).toBe('Sinopsis oficial en español.');
      expect(merged.language).toBe('es');
      expect(merged.source).toBe('merged');

      const fused = fuseEquivalentCandidates([enCandidate, esCandidate], 'es');
      expect(fused).toHaveLength(1);
      expect(fused[0].synopsis).toBe('Sinopsis oficial en español.');
      expect(fused[0].coverUrl).toBe('https://example.com/cover.jpg');
    });
  });
});
