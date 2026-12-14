import { effect, inject } from '@angular/core';
import {
  BOOK_RATING_MAX,
  BOOK_STATUS_CONFIG,
  BookStatus,
} from '../../core/models/book-status.model';
import { CoverBlobService } from '../../core/services/cover-blob.service';
import { extractIdbCoverBookId, isIdbCoverUrl } from '../../core/utils/cover-blob.utils';

const FALLBACK_STATUS_BADGE_CLASS = 'bg-slate-100 text-slate-700';

/**
 * Returns the Tailwind CSS badge utility classes for a given reading status.
 */
export function getStatusBadgeClass(status: BookStatus): string {
  return BOOK_STATUS_CONFIG[status]?.badgeClass ?? FALLBACK_STATUS_BADGE_CLASS;
}

/**
 * Formats a numeric book rating into a compact `★ X/10` badge string.
 * Returns `fallback` when the score is missing or `NaN`.
 */
export function formatRatingBadge(score?: number, fallback = ''): string {
  if (score === undefined || score === null || Number.isNaN(score)) {
    return fallback;
  }

  const normalized = Math.min(BOOK_RATING_MAX, Math.max(0, score));
  return `★ ${normalized.toFixed(1).replace(/\.0$/, '')}/10`;
}

/**
 * Retains the active `idb-cover://` ObjectURL for a mounted book card/row until
 * its target book changes or the host component is destroyed.
 */
export function bindBookCoverRetention(
  bookAccessor: () => { id: string; coverUrl?: string }
): void {
  const coverBlob = inject(CoverBlobService);
  effect((onCleanup) => {
    const book = bookAccessor();
    if (!isIdbCoverUrl(book.coverUrl)) {
      return;
    }
    const targetBookId = extractIdbCoverBookId(book.coverUrl) ?? book.id;
    coverBlob.retainCover(targetBookId);
    onCleanup(() => coverBlob.releaseCover(targetBookId));
  });
}
