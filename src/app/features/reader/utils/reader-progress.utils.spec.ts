import { describe, expect, it } from 'vitest';
import {
  computeSessionPagesDelta,
  formatReaderLogId,
  projectFractionToPage,
  resolveInitialReaderFraction,
  resolveReaderBookStatus,
  shouldFlushReadingSession,
} from './reader-progress.utils';

describe('reader-progress.utils', () => {
  describe('projectFractionToPage', () => {
    it('projects 0% and 100% cleanly onto physical totalPages', () => {
      expect(projectFractionToPage(0, 480)).toBe(0);
      expect(projectFractionToPage(1, 480)).toBe(480);
    });

    it('rounds fractional progress onto physical page count and clamps out-of-range values', () => {
      expect(projectFractionToPage(0.5, 480)).toBe(240);
      expect(projectFractionToPage(0.253, 480)).toBe(121);
      expect(projectFractionToPage(-0.2, 480)).toBe(0);
      expect(projectFractionToPage(1.5, 480)).toBe(480);
    });

    it('returns 0 when totalPages is zero or invalid', () => {
      expect(projectFractionToPage(0.5, 0)).toBe(0);
      expect(projectFractionToPage(0.5, Number.NaN)).toBe(0);
    });

    it('snaps to totalPages at the >= 0.99 completion threshold', () => {
      expect(projectFractionToPage(0.99, 320)).toBe(320);
      expect(projectFractionToPage(0.5, 320)).toBe(160);
    });
  });

  describe('computeSessionPagesDelta', () => {
    it('computes forward page delta and returns 0 when paging backward', () => {
      expect(computeSessionPagesDelta(10, 24)).toBe(14);
      expect(computeSessionPagesDelta(24, 10)).toBe(0);
      expect(computeSessionPagesDelta(10, 10)).toBe(0);
    });
  });

  describe('shouldFlushReadingSession', () => {
    it('requires at least 1 projected page or 60 active seconds', () => {
      expect(shouldFlushReadingSession(0, 0)).toBe(false);
      expect(shouldFlushReadingSession(59, 0)).toBe(false);
      expect(shouldFlushReadingSession(60, 0)).toBe(true);
      expect(shouldFlushReadingSession(10, 1)).toBe(true);
    });
  });

  describe('resolveInitialReaderFraction', () => {
    it('returns null when exact CFI is already present', () => {
      expect(
        resolveInitialReaderFraction({
          currentPage: 120,
          totalPages: 480,
          ebook: {
            fileName: 'book.epub',
            format: 'epub',
            sizeBytes: 1024,
            uploadedAt: '2026-01-01T00:00:00.000Z',
            lastCfi: 'epubcfi(/6/4!/4/2/1:0)',
            progressFraction: 0.5,
          },
        })
      ).toBeNull();
    });

    it('falls back to ebook.progressFraction and then currentPage/totalPages', () => {
      expect(
        resolveInitialReaderFraction({
          currentPage: 120,
          totalPages: 480,
          ebook: {
            fileName: 'book.epub',
            format: 'epub',
            sizeBytes: 1024,
            uploadedAt: '2026-01-01T00:00:00.000Z',
            progressFraction: 0.4,
          },
        })
      ).toBe(0.4);

      expect(
        resolveInitialReaderFraction({
          currentPage: 120,
          totalPages: 480,
          ebook: {
            fileName: 'book.epub',
            format: 'epub',
            sizeBytes: 1024,
            uploadedAt: '2026-01-01T00:00:00.000Z',
          },
        })
      ).toBe(0.25);
    });
  });

  describe('resolveReaderBookStatus', () => {
    it('transitions pending -> reading on progress and -> completed at >= 99% or end', () => {
      expect(resolveReaderBookStatus('pending', 0, 0, 400)).toBe('pending');
      expect(resolveReaderBookStatus('pending', 0.05, 20, 400)).toBe('reading');
      expect(resolveReaderBookStatus('reading', 0.985, 394, 400)).toBe('reading');
      expect(resolveReaderBookStatus('reading', 0.99, 396, 400)).toBe('completed');
      expect(resolveReaderBookStatus('pending', 0.995, 398, 400)).toBe('completed');
    });
  });

  describe('formatReaderLogId', () => {
    it('builds a deterministic ID within 128 characters', () => {
      expect(formatReaderLogId('book-1', '2026-12-05')).toBe('reader-book-1-2026-12-05');
      expect(formatReaderLogId('x'.repeat(200), '2026-12-05').length).toBe(128);
    });
  });
});
