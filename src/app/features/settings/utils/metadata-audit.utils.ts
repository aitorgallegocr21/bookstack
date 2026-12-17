import { Book } from '@domain/books/models/book.model';
import { CoverEnrichmentUpdatedField, MissingCoverSummary } from '../models/cover-enrichment.model';

export type LegacyNotesMigrationMode = 'copy' | 'move';

export interface MissingFieldAuditItem {
  field: CoverEnrichmentUpdatedField;
  count: number;
}

/**
 * Builds an ordered list of missing-metadata audit items with positive counts
 * from a pre-computed single-pass `MissingCoverSummary`.
 */
export function buildMissingFieldAuditItems(summary: MissingCoverSummary): MissingFieldAuditItem[] {
  const candidates: MissingFieldAuditItem[] = [
    { field: 'synopsis', count: summary.missingSynopsisCount },
    { field: 'cover', count: summary.missingCoverCount },
    { field: 'genre', count: summary.missingGenreCount },
    { field: 'isbn', count: summary.missingIsbnCount },
    { field: 'publisher', count: summary.missingPublisherCount },
    { field: 'publicationYear', count: summary.missingYearCount },
    { field: 'totalPages', count: summary.missingPagesCount },
  ];

  return candidates.filter((item) => item.count > 0);
}

/**
 * Returns books that store non-empty legacy `notes` while `synopsis` is still empty.
 */
export function detectLegacyNotesCandidates(books: readonly Book[]): Book[] {
  return books.filter((book) => Boolean(book.notes?.trim()) && !book.synopsis?.trim());
}

/**
 * Builds an ACID batch of updated `Book` records migrating selected legacy `notes`
 * into `synopsis` in either non-destructive `copy` or `move` mode.
 */
export function buildLegacyNotesMigrationUpdates(
  books: readonly Book[],
  selectedIds: ReadonlySet<string>,
  mode: LegacyNotesMigrationMode,
  nowIso = new Date().toISOString()
): Book[] {
  if (selectedIds.size === 0) {
    return [];
  }

  const updates: Book[] = [];
  for (const book of books) {
    if (!selectedIds.has(book.id)) {
      continue;
    }
    const trimmedNotes = book.notes?.trim();
    if (!trimmedNotes || book.synopsis?.trim()) {
      continue;
    }

    updates.push({
      ...book,
      synopsis: trimmedNotes,
      notes: mode === 'move' ? undefined : book.notes,
      updatedAt: nowIso,
    });
  }

  return updates;
}
