import type { Book } from '@domain/books/models/book.model';
import type { ReaderLocationState } from '../models/reader.model';
import { upsertPageAnchor } from './reader-progress.utils';

export function formatCalibrationPillText(
  count: number,
  readerCopy: { calibrationAnchorsCountSingle: string; calibrationAnchorsCount: string }
): string {
  return count === 1
    ? readerCopy.calibrationAnchorsCountSingle
    : readerCopy.calibrationAnchorsCount.replace('{count}', String(count));
}

export function formatPhysicalSyncBannerText(
  page: number,
  totalPages: number,
  template: string
): string {
  const pct =
    totalPages > 0 ? Math.min(100, Math.max(0, Math.round((page / totalPages) * 100))) : 0;
  return template.replace('{page}', String(page)).replace('{percent}', String(pct));
}

export function hasReaderLocationMovedSignificantly(
  prev: ReaderLocationState,
  next: ReaderLocationState
): boolean {
  if (prev.cfi && next.cfi && prev.cfi !== next.cfi) {
    return true;
  }
  return Math.abs(prev.fraction - next.fraction) >= 0.001;
}

export function buildBookWithAdjustedAnchor(
  book: Book,
  fraction: number,
  updatedAt = new Date().toISOString()
): { updatedBook: Book; updatedAnchors: NonNullable<Book['ebook']>['pageAnchors'] | undefined } {
  const updatedAnchors = book.ebook
    ? upsertPageAnchor(
        book.ebook.pageAnchors,
        {
          fraction,
          physicalPage: book.currentPage,
          updatedAt,
        },
        book.totalPages
      )
    : undefined;

  const updatedBook: Book =
    book.ebook && updatedAnchors
      ? {
          ...book,
          ebook: {
            ...book.ebook,
            pageAnchors: updatedAnchors,
          },
        }
      : book;

  return { updatedBook, updatedAnchors };
}

export function isMinorPhysicalSyncSettle(
  hasPhysicalSyncBanner: boolean,
  prevLocation: ReaderLocationState | null,
  nextFraction: number
): boolean {
  return (
    hasPhysicalSyncBanner &&
    prevLocation !== null &&
    Math.abs(nextFraction - prevLocation.fraction) < 0.02
  );
}
