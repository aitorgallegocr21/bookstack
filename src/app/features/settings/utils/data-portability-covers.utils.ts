import { BookCoverRecord } from '@core/models/cover-blob.model';
import {
  buildIdbCoverUrl,
  dataUrlToCoverBlob,
  extractIdbCoverBookId,
  isIdbCoverUrl,
} from '@core/utils/cover-blob.utils';
import { Book } from '@domain/books/models/book.model';

export async function hydrateIdbCoversForJson(
  books: readonly Book[],
  exportCoverAsDataUrl: (bookId: string) => Promise<string | null | undefined>
): Promise<Book[]> {
  const result: Book[] = [];
  for (const book of books) {
    if (isIdbCoverUrl(book.coverUrl)) {
      const targetId = extractIdbCoverBookId(book.coverUrl) ?? book.id;
      const dataUrl = await exportCoverAsDataUrl(targetId);
      if (dataUrl) {
        result.push({ ...book, coverUrl: dataUrl });
      } else {
        const withoutMissing = { ...book };
        delete withoutMissing.coverUrl;
        result.push(withoutMissing);
      }
      continue;
    }
    result.push(book);
  }
  return result;
}

export function prepareCoverRecordsForOverwrite(books: readonly Book[]): {
  books: Book[];
  records: BookCoverRecord[];
} {
  const now = new Date().toISOString();
  const records: BookCoverRecord[] = [];
  const nextBooks: Book[] = [];

  for (const book of books) {
    const rawCover = book.coverUrl?.trim();
    if (rawCover && rawCover.startsWith('data:image/')) {
      const converted = dataUrlToCoverBlob(rawCover);
      if (converted) {
        records.push({
          bookId: book.id,
          blob: converted.blob,
          mimeType: converted.mimeType,
          sizeBytes: converted.blob.size,
          updatedAt: now,
        });
        nextBooks.push({ ...book, coverUrl: buildIdbCoverUrl(book.id) });
        continue;
      }
    }
    nextBooks.push(book);
  }

  return { books: nextBooks, records };
}
