import { describe, expect, it } from 'vitest';
import {
  CURATED_GENRE_SUGGESTIONS,
  MAX_GENRE_TAGS_COUNT,
  MAX_GENRE_TAG_LENGTH,
  normalizeGenreKey,
  normalizeGenreList,
  normalizeGenreTag,
  parseRawGenreInput,
} from '@domain/books/utils/tag-normalization.utils';

describe('tag-normalization.utils', () => {
  describe('normalizeGenreTag', () => {
    it('trims whitespace, collapses internal spaces, and strips leading hashes', () => {
      expect(normalizeGenreTag('  ###  Ciencia   Ficción  ')).toBe('Ciencia Ficción');
      expect(normalizeGenreTag('#Fantasy')).toBe('Fantasy');
      expect(normalizeGenreTag('   ')).toBe('');
      expect(normalizeGenreTag('###')).toBe('');
    });

    it('caps tag length at 60 characters', () => {
      const longTag = 'a'.repeat(80);
      const result = normalizeGenreTag(longTag);
      expect(result.length).toBe(MAX_GENRE_TAG_LENGTH);
    });
  });

  describe('normalizeGenreKey', () => {
    it('normalizes diacritics and casing consistently', () => {
      expect(normalizeGenreKey('Ficción')).toBe('ficcion');
      expect(normalizeGenreKey('#FICCION')).toBe('ficcion');
    });
  });

  describe('normalizeGenreList', () => {
    it('deduplicates case-insensitively and diacritic-insensitively while keeping first casing', () => {
      const result = normalizeGenreList([
        '  #Ficción ',
        'ficcion',
        'FICCION',
        'Fantasy',
        '  fantasy  ',
        '',
        '   ',
      ]);

      expect(result).toEqual(['Ficción', 'Fantasy']);
    });

    it('enforces the BookSchema ceiling of 30 tags', () => {
      const input = Array.from({ length: 40 }, (_, index) => `Tag ${index + 1}`);
      const result = normalizeGenreList(input);

      expect(result.length).toBe(MAX_GENRE_TAGS_COUNT);
      expect(result[0]).toBe('Tag 1');
      expect(result[29]).toBe('Tag 30');
    });

    it('returns an empty array for undefined or empty inputs', () => {
      expect(normalizeGenreList()).toEqual([]);
      expect(normalizeGenreList([])).toEqual([]);
    });
  });

  describe('parseRawGenreInput', () => {
    it('splits comma and semicolon separated strings cleanly', () => {
      expect(parseRawGenreInput('Fantasy, #Sci-Fi;   Ficción ; fantasy, ')).toEqual([
        'Fantasy',
        'Sci-Fi',
        'Ficción',
      ]);
      expect(parseRawGenreInput('   ')).toEqual([]);
    });
  });

  describe('CURATED_GENRE_SUGGESTIONS', () => {
    it('provides curated presets for both Spanish and English locales', () => {
      expect(CURATED_GENRE_SUGGESTIONS.es.length).toBeGreaterThanOrEqual(10);
      expect(CURATED_GENRE_SUGGESTIONS.en.length).toBeGreaterThanOrEqual(10);
    });
  });
});
