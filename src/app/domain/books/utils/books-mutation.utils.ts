import { formatLocalIsoDate } from '@core/utils/date-formatter';
import { Book, BookLoanInfo, BookReadSession } from '@domain/books/models/book.model';
import { syncEbookProgressFromPhysical } from '@domain/books/utils/ebook-sync.utils';
import {
  normalizeShelfKey,
  normalizeShelfList,
  normalizeShelfTag,
} from '@domain/books/utils/tag-normalization.utils';

export interface ShelfBatchMutation {
  beforeBooks: Book[];
  afterBooks: Book[];
  normalizedNew?: string;
}

export function syncUpdatedBookEbookProgress(
  previousBook: Book | undefined,
  updatedBook: Book,
  source?: 'manual' | 'reader' | 'undo'
): Book {
  if (
    source === 'reader' ||
    source === 'undo' ||
    !previousBook ||
    !updatedBook.ebook ||
    (previousBook.currentPage === updatedBook.currentPage &&
      (previousBook.totalPages === updatedBook.totalPages || updatedBook.currentPage <= 0) &&
      (Boolean(previousBook.ebook) ||
        updatedBook.currentPage <= 0 ||
        Boolean(updatedBook.ebook.lastCfi)))
  ) {
    return updatedBook;
  }

  const nowIso = updatedBook.updatedAt || new Date().toISOString();
  return {
    ...updatedBook,
    ebook: syncEbookProgressFromPhysical(
      updatedBook.ebook,
      updatedBook.currentPage,
      updatedBook.totalPages,
      nowIso
    ),
  };
}

export function buildShelfRenameBatch(
  books: readonly Book[],
  oldShelf: string,
  newShelf: string,
  nowIso: string = new Date().toISOString()
): ShelfBatchMutation {
  const oldKey = normalizeShelfKey(oldShelf);
  const normalizedNew = normalizeShelfTag(newShelf);
  if (!oldKey || !normalizedNew) {
    return { beforeBooks: [], afterBooks: [] };
  }

  const beforeBooks: Book[] = [];
  const afterBooks: Book[] = [];

  for (const book of books) {
    const currentShelves = book.shelves ?? [];
    if (!currentShelves.some((shelf) => normalizeShelfKey(shelf) === oldKey)) {
      continue;
    }

    const nextShelves = normalizeShelfList(
      currentShelves.map((shelf) => (normalizeShelfKey(shelf) === oldKey ? normalizedNew : shelf))
    );

    const isUnchanged =
      nextShelves.length === currentShelves.length &&
      nextShelves.every((shelf, index) => shelf === currentShelves[index]);
    if (isUnchanged) {
      continue;
    }

    beforeBooks.push(book);
    afterBooks.push({
      ...book,
      shelves: nextShelves.length > 0 ? nextShelves : undefined,
      updatedAt: nowIso,
    });
  }

  return { beforeBooks, afterBooks, normalizedNew };
}

export function buildShelfRemovalBatch(
  books: readonly Book[],
  shelf: string,
  nowIso: string = new Date().toISOString()
): ShelfBatchMutation {
  const targetKey = normalizeShelfKey(shelf);
  if (!targetKey) {
    return { beforeBooks: [], afterBooks: [] };
  }

  const beforeBooks: Book[] = [];
  const afterBooks: Book[] = [];

  for (const book of books) {
    const currentShelves = book.shelves ?? [];
    if (!currentShelves.some((item) => normalizeShelfKey(item) === targetKey)) {
      continue;
    }

    const nextShelves = currentShelves.filter((item) => normalizeShelfKey(item) !== targetKey);
    beforeBooks.push(book);
    afterBooks.push({
      ...book,
      shelves: nextShelves.length > 0 ? nextShelves : undefined,
      updatedAt: nowIso,
    });
  }

  return { beforeBooks, afterBooks };
}

export function buildReadingDeltaUpdate(
  book: Book,
  deltaPages: number,
  nowIso: string = new Date().toISOString(),
  todayIso: string = formatLocalIsoDate()
): Book | null {
  if (!Number.isFinite(deltaPages) || deltaPages === 0) {
    return null;
  }

  const totalPages = Math.max(0, book.totalPages);
  const currentPage = Math.min(totalPages, Math.max(0, book.currentPage));
  const nextPage = Math.min(totalPages, Math.max(0, currentPage + deltaPages));
  const nextStatus =
    nextPage >= totalPages && totalPages > 0
      ? 'completed'
      : book.status === 'completed' || (deltaPages > 0 && book.status === 'pending')
        ? 'reading'
        : book.status;

  const syncedEbook =
    book.ebook && nextPage !== book.currentPage
      ? syncEbookProgressFromPhysical(book.ebook, nextPage, totalPages, nowIso)
      : book.ebook;

  return {
    ...book,
    currentPage: nextPage,
    status: nextStatus,
    startDate: nextStatus === 'reading' && !book.startDate ? todayIso : book.startDate,
    endDate: nextStatus === 'completed' ? book.endDate || todayIso : book.endDate,
    ...(syncedEbook ? { ebook: syncedEbook } : {}),
    updatedAt: nowIso,
  };
}

export function buildRereadBookUpdate(
  book: Book,
  sessionId: string = crypto.randomUUID(),
  nowIso: string = new Date().toISOString(),
  todayIso: string = formatLocalIsoDate()
): Book | null {
  if (book.status !== 'completed') {
    return null;
  }

  const archivedSession: BookReadSession = {
    id: sessionId,
    ...(book.startDate ? { startDate: book.startDate } : {}),
    finishDate: book.endDate || todayIso,
    ...(book.rating !== undefined ? { rating: book.rating } : {}),
  };

  const nextHistory = [archivedSession, ...(book.readHistory ?? [])].slice(0, 50);
  return {
    ...book,
    status: 'reading',
    currentPage: 0,
    ...(book.currentChapter !== undefined ? { currentChapter: 0 } : {}),
    ...(book.currentWords !== undefined ? { currentWords: 0 } : {}),
    startDate: todayIso,
    endDate: undefined,
    readHistory: nextHistory,
    ...(book.ebook
      ? { ebook: syncEbookProgressFromPhysical(book.ebook, 0, book.totalPages, nowIso) }
      : {}),
    updatedAt: nowIso,
  };
}

export function buildReadHistoryEntryUpdate(
  book: Book,
  session: BookReadSession,
  nowIso: string = new Date().toISOString()
): Book | null {
  if (!book.readHistory?.some((entry) => entry.id === session.id)) {
    return null;
  }

  return {
    ...book,
    readHistory: book.readHistory.map((entry) =>
      entry.id === session.id ? { ...session } : entry
    ),
    updatedAt: nowIso,
  };
}

export function buildReadHistoryEntryRemoval(
  book: Book,
  sessionId: string,
  nowIso: string = new Date().toISOString()
): Book | null {
  if (!book.readHistory?.some((entry) => entry.id === sessionId)) {
    return null;
  }

  const nextHistory = book.readHistory.filter((entry) => entry.id !== sessionId);
  return {
    ...book,
    readHistory: nextHistory.length > 0 ? nextHistory : undefined,
    updatedAt: nowIso,
  };
}

export function buildLoanUpdate(
  book: Book,
  loan: BookLoanInfo,
  nowIso: string = new Date().toISOString()
): Book | null {
  const borrower = loan.borrower.trim();
  const lentDate = loan.lentDate.trim();
  if (!borrower || !lentDate) {
    return null;
  }

  const notes = loan.notes?.trim();
  return {
    ...book,
    loan: {
      borrower: borrower.slice(0, 120),
      lentDate,
      ...(notes ? { notes: notes.slice(0, 1_000) } : {}),
    },
    updatedAt: nowIso,
  };
}

export function buildReturnBookUpdate(
  book: Book,
  nowIso: string = new Date().toISOString()
): Book | null {
  if (!book.loan) {
    return null;
  }

  return {
    ...book,
    loan: undefined,
    updatedAt: nowIso,
  };
}
