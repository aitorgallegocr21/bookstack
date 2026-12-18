import { EbookSummary } from '../models/ebook.model';

/**
 * Computes a bounded 0..1 progress fraction from physical page numbers.
 */
export function computePhysicalProgressFraction(currentPage: number, totalPages: number): number {
  if (!Number.isFinite(totalPages) || totalPages <= 0) {
    return 0;
  }
  if (!Number.isFinite(currentPage) || currentPage <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, currentPage / totalPages));
}

/**
 * Synchronizes an attached eBook summary when physical/manual reading progress changes
 * outside the eBook reader. Clears stale `lastCfi` so the reader jumps to the updated
 * `progressFraction` on next open without overwriting physical progress.
 */
export function syncEbookProgressFromPhysical(
  ebook: EbookSummary,
  currentPage: number,
  totalPages: number,
  syncedAtIso: string
): EbookSummary {
  const nextFraction = computePhysicalProgressFraction(currentPage, totalPages);
  const { lastCfi: _staleCfi, ...rest } = ebook;
  void _staleCfi;
  return {
    ...rest,
    progressFraction: nextFraction,
    syncedFromPhysicalAt: syncedAtIso,
  };
}
