import { EbookBookmark } from '@domain/books/models/ebook.model';
import { ReaderLocationState } from '../models/reader.model';

/**
 * Toggles a bookmark for the current CFI location, returning the updated bookmarks list.
 */
export function toggleBookmarkForLocation(
  existing: readonly EbookBookmark[],
  location: ReaderLocationState,
  fallbackBookTitle: string
): EbookBookmark[] {
  if (!location.cfi) {
    return [...existing];
  }

  const matchIndex = existing.findIndex((item) => item.cfi === location.cfi);
  if (matchIndex >= 0) {
    return existing.filter((item) => item.cfi !== location.cfi);
  }

  const newBookmark: EbookBookmark = {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `bm-${Date.now()}`,
    cfi: location.cfi,
    label: location.chapterLabel || fallbackBookTitle,
    createdAt: new Date().toISOString(),
    progressFraction: location.fraction,
  };

  return [newBookmark, ...existing];
}

/**
 * Removes a bookmark by id, or returns `null` when no matching bookmark exists.
 */
export function removeBookmarkById(
  existing: readonly EbookBookmark[],
  id: string
): EbookBookmark[] | null {
  const nextBookmarks = existing.filter((item) => item.id !== id);
  return nextBookmarks.length === existing.length ? null : nextBookmarks;
}
