import { describe, expect, it } from 'vitest';
import type { Book } from '@domain/books/models/book.model';
import {
  buildBookWithAdjustedAnchor,
  formatCalibrationPillText,
  formatPhysicalSyncBannerText,
  hasReaderLocationMovedSignificantly,
  isMinorPhysicalSyncSettle,
} from './reader-calibration.utils';

const BASE_BOOK: Book = {
  id: 'b-1',
  title: 'Dune',
  author: 'Frank Herbert',
  totalPages: 400,
  currentPage: 120,
  status: 'reading',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ebook: {
    fileName: 'dune.epub',
    format: 'epub',
    sizeBytes: 1000,
    uploadedAt: '2026-01-01T00:00:00.000Z',
    progressFraction: 0.3,
  },
};

describe('reader-calibration.utils', () => {
  it('formats singular and plural calibration pill labels', () => {
    const copy = {
      calibrationAnchorsCountSingle: '1 anchor',
      calibrationAnchorsCount: '{count} anchors',
    };
    expect(formatCalibrationPillText(1, copy)).toBe('1 anchor');
    expect(formatCalibrationPillText(3, copy)).toBe('3 anchors');
  });

  it('formats physical sync banner text with clamped percentage', () => {
    expect(formatPhysicalSyncBannerText(100, 400, 'Page {page} ({percent}%)')).toBe(
      'Page 100 (25%)'
    );
    expect(formatPhysicalSyncBannerText(50, 0, 'Page {page} ({percent}%)')).toBe('Page 50 (0%)');
  });

  it('detects significant reader location movement', () => {
    expect(
      hasReaderLocationMovedSignificantly({ fraction: 0.1, cfi: 'a' }, { fraction: 0.1, cfi: 'b' })
    ).toBe(true);
    expect(hasReaderLocationMovedSignificantly({ fraction: 0.1 }, { fraction: 0.1005 })).toBe(
      false
    );
    expect(hasReaderLocationMovedSignificantly({ fraction: 0.1 }, { fraction: 0.105 })).toBe(true);
  });

  it('detects minor physical sync settle only when banner is active', () => {
    expect(isMinorPhysicalSyncSettle(true, { fraction: 0.3 }, 0.31)).toBe(true);
    expect(isMinorPhysicalSyncSettle(true, { fraction: 0.3 }, 0.35)).toBe(false);
    expect(isMinorPhysicalSyncSettle(false, { fraction: 0.3 }, 0.31)).toBe(false);
  });

  it('builds updated book with calibration anchor', () => {
    const { updatedBook, updatedAnchors } = buildBookWithAdjustedAnchor(
      BASE_BOOK,
      0.32,
      '2026-06-01T00:00:00.000Z'
    );
    expect(updatedAnchors?.length).toBe(1);
    expect(updatedAnchors?.[0].physicalPage).toBe(120);
    expect(updatedBook.ebook?.pageAnchors).toEqual(updatedAnchors);
  });
});
