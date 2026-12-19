import type { Book, BookStatus } from '@domain/books/models/book.model';

export interface SeriesOptionLike {
  id: string;
  name: string;
}

export function buildBulkStatusUpdates(
  books: readonly Book[],
  selectedIds: ReadonlySet<string>,
  status: BookStatus,
  now = new Date().toISOString()
): Book[] {
  if (selectedIds.size === 0) {
    return [];
  }
  const updated: Book[] = [];
  for (const book of books) {
    if (!selectedIds.has(book.id)) {
      continue;
    }
    updated.push({
      ...book,
      status,
      currentPage:
        status === 'completed' && book.totalPages > 0 ? book.totalPages : book.currentPage,
      updatedAt: now,
    });
  }
  return updated;
}

export function buildBulkGenreUpdates(
  books: readonly Book[],
  selectedIds: ReadonlySet<string>,
  rawGenre: string,
  now = new Date().toISOString()
): Book[] {
  const genre = rawGenre.trim();
  if (!genre || selectedIds.size === 0) {
    return [];
  }
  const normalized = genre.toLowerCase();
  const updated: Book[] = [];
  for (const book of books) {
    if (!selectedIds.has(book.id)) {
      continue;
    }
    const existingGenres = book.genre ?? [];
    if (existingGenres.some((g) => g.trim().toLowerCase() === normalized)) {
      continue;
    }
    updated.push({
      ...book,
      genre: [...existingGenres, genre],
      updatedAt: now,
    });
  }
  return updated;
}

export function buildBulkShelfUpdates(
  books: readonly Book[],
  selectedIds: ReadonlySet<string>,
  rawShelf: string,
  now = new Date().toISOString(),
  maxShelves = 20
): Book[] {
  const shelf = rawShelf.trim();
  if (!shelf || selectedIds.size === 0) {
    return [];
  }
  const normalized = shelf.toLowerCase();
  const updated: Book[] = [];
  for (const book of books) {
    if (!selectedIds.has(book.id)) {
      continue;
    }
    const existingShelves = book.shelves ?? [];
    if (existingShelves.some((s) => s.trim().toLowerCase() === normalized)) {
      continue;
    }
    if (existingShelves.length >= maxShelves) {
      continue;
    }
    updated.push({
      ...book,
      shelves: [...existingShelves, shelf],
      updatedAt: now,
    });
  }
  return updated;
}

export function buildBulkSagaUpdates(
  books: readonly Book[],
  selectedIds: ReadonlySet<string>,
  rawSeriesName: string | null,
  seriesOptions: readonly SeriesOptionLike[],
  now = new Date().toISOString()
): Book[] {
  if (selectedIds.size === 0) {
    return [];
  }
  const trimmedName = rawSeriesName?.trim() || null;
  const matchedOption = trimmedName
    ? seriesOptions.find((opt) => opt.name.trim().toLowerCase() === trimmedName.toLowerCase())
    : undefined;
  const targetSeriesId =
    matchedOption?.id ?? (trimmedName ? trimmedName.toLowerCase().replace(/\s+/g, '-') : '');

  const updated: Book[] = [];
  for (const book of books) {
    if (!selectedIds.has(book.id)) {
      continue;
    }
    if (trimmedName === null) {
      updated.push({
        ...book,
        series: undefined,
        seriesInfo: undefined,
        updatedAt: now,
      });
    } else {
      updated.push({
        ...book,
        series: {
          id: targetSeriesId,
          name: matchedOption?.name ?? trimmedName,
          volumeNumber: book.series?.volumeNumber,
        },
        seriesInfo: undefined,
        updatedAt: now,
      });
    }
  }
  return updated;
}
