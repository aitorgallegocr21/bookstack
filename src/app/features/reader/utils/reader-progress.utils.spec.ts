import { describe, expect, it } from 'vitest';
import {
  MAX_EBOOK_PAGE_ANCHORS,
  computeSessionPagesDelta,
  formatReaderLogId,
  projectFractionToPage,
  projectFractionWithAnchors,
  resolveInitialReaderFraction,
  resolveReaderBookStatus,
  shouldFlushReadingSession,
  upsertPageAnchor,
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

  describe('upsertPageAnchor', () => {
    it('replaces near-duplicate anchors within ±0.005 fraction or matching physicalPage', () => {
      const initial = [
        { fraction: 0.2, physicalPage: 60, updatedAt: '2026-01-01T00:00:00.000Z' },
        { fraction: 0.5, physicalPage: 200, updatedAt: '2026-01-02T00:00:00.000Z' },
      ];

      const replacedByFraction = upsertPageAnchor(
        initial,
        { fraction: 0.204, physicalPage: 72, updatedAt: '2026-01-03T00:00:00.000Z' },
        400
      );
      expect(replacedByFraction).toHaveLength(2);
      expect(replacedByFraction[0]).toEqual({
        fraction: 0.204,
        physicalPage: 72,
        updatedAt: '2026-01-03T00:00:00.000Z',
      });

      const replacedByPage = upsertPageAnchor(
        replacedByFraction,
        { fraction: 0.55, physicalPage: 200, updatedAt: '2026-01-04T00:00:00.000Z' },
        400
      );
      expect(replacedByPage).toHaveLength(2);
      expect(replacedByPage[1]).toEqual({
        fraction: 0.55,
        physicalPage: 200,
        updatedAt: '2026-01-04T00:00:00.000Z',
      });
    });

    it('sorts ascending and enforces monotonic non-decreasing physicalPage preserving the new anchor', () => {
      const initial = [
        { fraction: 0.2, physicalPage: 100, updatedAt: '2026-01-01T00:00:00.000Z' },
        { fraction: 0.6, physicalPage: 150, updatedAt: '2026-01-02T00:00:00.000Z' },
      ];

      const updated = upsertPageAnchor(
        initial,
        { fraction: 0.4, physicalPage: 90, updatedAt: '2026-01-03T00:00:00.000Z' },
        400
      );

      expect(updated.map((a) => a.fraction)).toEqual([0.2, 0.4, 0.6]);
      expect(updated.map((a) => a.physicalPage)).toEqual([90, 90, 150]);
    });

    it('caps anchors at MAX_EBOOK_PAGE_ANCHORS by evicting the oldest interior anchor', () => {
      const anchors = Array.from({ length: MAX_EBOOK_PAGE_ANCHORS }, (_, idx) => ({
        fraction: Number(((idx + 1) * 0.04).toFixed(4)),
        physicalPage: (idx + 1) * 20,
        updatedAt: `2026-01-${String(idx + 1).padStart(2, '0')}T00:00:00.000Z`,
      }));

      const next = upsertPageAnchor(
        anchors,
        { fraction: 0.9, physicalPage: 450, updatedAt: '2026-02-01T00:00:00.000Z' },
        500
      );

      expect(next).toHaveLength(MAX_EBOOK_PAGE_ANCHORS);
      // Index 1 (2026-01-02) was the oldest interior anchor and must be evicted
      expect(next.some((a) => a.updatedAt === '2026-01-02T00:00:00.000Z')).toBe(false);
      // Endpoints are preserved
      expect(next[0].updatedAt).toBe('2026-01-01T00:00:00.000Z');
      expect(next[next.length - 1].fraction).toBe(0.9);
    });
  });

  describe('projectFractionWithAnchors', () => {
    it('falls back to projectFractionToPage when anchors are empty or undefined', () => {
      expect(projectFractionWithAnchors(0.5, 400)).toBe(200);
      expect(projectFractionWithAnchors(0.5, 400, [])).toBe(200);
      expect(projectFractionWithAnchors(0.99, 400, [])).toBe(400);
    });

    it('returns exact anchor physicalPage within 1e-4 tolerance', () => {
      const anchors = [{ fraction: 0.25, physicalPage: 62, updatedAt: '2026-01-01T00:00:00.000Z' }];
      expect(projectFractionWithAnchors(0.25, 400, anchors)).toBe(62);
      expect(projectFractionWithAnchors(0.25005, 400, anchors)).toBe(62);
    });

    it('performs piecewise linear interpolation across frontmatter and backmatter anchors', () => {
      // Heavy frontmatter: 10% eBook = p. 10; 90% eBook = p. 390 of 400
      const anchors = [
        { fraction: 0.1, physicalPage: 10, updatedAt: '2026-01-01T00:00:00.000Z' },
        { fraction: 0.9, physicalPage: 390, updatedAt: '2026-01-02T00:00:00.000Z' },
      ];

      expect(projectFractionWithAnchors(0.05, 400, anchors)).toBe(5);
      expect(projectFractionWithAnchors(0.5, 400, anchors)).toBe(200);
      expect(projectFractionWithAnchors(0.3, 400, anchors)).toBe(105);
      expect(projectFractionWithAnchors(0.95, 400, anchors)).toBe(395);
      expect(projectFractionWithAnchors(0.99, 400, anchors)).toBe(400);
    });

    it('clamps output monotonically when stored anchors are out of order', () => {
      const anchors = [
        { fraction: 0.3, physicalPage: 120, updatedAt: '2026-01-01T00:00:00.000Z' },
        { fraction: 0.6, physicalPage: 100, updatedAt: '2026-01-02T00:00:00.000Z' },
      ];
      expect(projectFractionWithAnchors(0.45, 400, anchors)).toBe(120);
      expect(projectFractionWithAnchors(0.8, 400, anchors)).toBe(260);
    });
  });
});
