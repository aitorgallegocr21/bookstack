import { describe, expect, it } from 'vitest';
import {
  buildStructuredEbookPath,
  formatSagaVolumePrefix,
  sanitizePathSegment,
} from './ebook-export-tree.utils';

describe('ebook-export-tree.utils', () => {
  describe('sanitizePathSegment', () => {
    it('removes reserved filesystem characters and collapses whitespace', () => {
      expect(sanitizePathSegment('  El archivo: ¿Qué / pasa? * <test> | "ok"  ', 'Fallback')).toBe(
        'El archivo ¿Qué pasa test ok'
      );
    });

    it('preserves accented characters and unicode letters', () => {
      expect(sanitizePathSegment('Canción de hielo y fuego — Edición Ñ', 'Fallback')).toBe(
        'Canción de hielo y fuego — Edición Ñ'
      );
    });

    it('trims trailing dots and spaces for Windows compatibility', () => {
      expect(sanitizePathSegment('Brandon Sanderson...   ', 'Fallback')).toBe('Brandon Sanderson');
    });

    it('falls back when segment is empty, dot, or only illegal characters', () => {
      expect(sanitizePathSegment('   ', 'Unknown Author')).toBe('Unknown Author');
      expect(sanitizePathSegment('..', 'Unknown Author')).toBe('Unknown Author');
      expect(sanitizePathSegment('///:::***', 'Untitled')).toBe('Untitled');
    });

    it('caps overly long segments to 120 characters', () => {
      const veryLong = 'A'.repeat(160);
      expect(sanitizePathSegment(veryLong, 'Fallback').length).toBe(120);
    });
  });

  describe('formatSagaVolumePrefix', () => {
    it('zero-pads single-digit integers and preserves decimals', () => {
      expect(formatSagaVolumePrefix(1)).toBe('01');
      expect(formatSagaVolumePrefix(9)).toBe('09');
      expect(formatSagaVolumePrefix(10)).toBe('10');
      expect(formatSagaVolumePrefix(1.5)).toBe('01.5');
      expect(formatSagaVolumePrefix(12.25)).toBe('12.25');
    });

    it('returns null for missing or non-positive values', () => {
      expect(formatSagaVolumePrefix(undefined)).toBeNull();
      expect(formatSagaVolumePrefix(null)).toBeNull();
      expect(formatSagaVolumePrefix(0)).toBeNull();
      expect(formatSagaVolumePrefix(-2)).toBeNull();
      expect(formatSagaVolumePrefix(Number.NaN)).toBeNull();
    });
  });

  describe('buildStructuredEbookPath', () => {
    it('places saga books with volume under <Author>/<Saga>/01 - <Title>.<ext>', () => {
      const used = new Set<string>();
      const path = buildStructuredEbookPath(
        {
          title: 'El camino de los reyes',
          author: 'Brandon Sanderson',
          series: { id: 's1', name: 'El Archivo de las Tormentas', volumeNumber: 1 },
        },
        'epub',
        used
      );

      expect(path).toBe(
        'Brandon Sanderson/El Archivo de las Tormentas/01 - El camino de los reyes.epub'
      );
    });

    it('places unnumbered saga books under <Author>/<Saga>/<Title>.<ext>', () => {
      const used = new Set<string>();
      const path = buildStructuredEbookPath(
        {
          title: 'Esquirla del Amanecer',
          author: 'Brandon Sanderson',
          series: { id: 's1', name: 'El Archivo de las Tormentas' },
        },
        'epub',
        used
      );

      expect(path).toBe('Brandon Sanderson/El Archivo de las Tormentas/Esquirla del Amanecer.epub');
    });

    it('places standalone books directly under <Author>/<Title>.<ext>', () => {
      const used = new Set<string>();
      const path = buildStructuredEbookPath(
        {
          title: 'La mano izquierda de la oscuridad',
          author: 'Ursula K. Le Guin',
        },
        'azw3',
        used
      );

      expect(path).toBe('Ursula K. Le Guin/La mano izquierda de la oscuridad.azw3');
    });

    it('uses localized fallback for missing author', () => {
      const used = new Set<string>();
      const path = buildStructuredEbookPath(
        {
          title: 'Manuscrito anónimo',
          author: '   ',
        },
        'fb2',
        used,
        { unknownAuthorLabel: 'Sin autor' }
      );

      expect(path).toBe('Sin autor/Manuscrito anónimo.fb2');
    });

    it('deduplicates colliding paths deterministically (case-insensitive)', () => {
      const used = new Set<string>();
      const first = buildStructuredEbookPath(
        { title: 'Elantris', author: 'Brandon Sanderson' },
        'epub',
        used
      );
      const second = buildStructuredEbookPath(
        { title: 'elantris', author: 'brandon sanderson' },
        'epub',
        used
      );
      const third = buildStructuredEbookPath(
        { title: 'Elantris', author: 'Brandon Sanderson' },
        'epub',
        used
      );

      expect(first).toBe('Brandon Sanderson/Elantris.epub');
      expect(second).toBe('brandon sanderson/elantris (2).epub');
      expect(third).toBe('Brandon Sanderson/Elantris (3).epub');
    });
  });
});
