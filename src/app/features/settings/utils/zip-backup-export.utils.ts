import { BookCoverRecord } from '@core/models/cover-blob.model';
import {
  extractIdbCoverBookId,
  isIdbCoverUrl,
  mimeTypeToCoverExtension,
  readCoverBlobBytes,
} from '@core/utils/cover-blob.utils';
import { Book } from '@domain/books/models/book.model';
import { EbookFileInfo, EbookFileRecord } from '@domain/books/models/ebook.model';
import {
  BackupEbookManifestEntry,
  BookstackBackupEnvelope,
} from '../models/data-portability.model';
import { buildStructuredEbookPath } from './ebook-export-tree.utils';
import { createZipArchive, dataUrlToBinary, ZipEntryInput } from './zip-archive.utils';
import {
  buildZipIntegrityManifest,
  ZIP_INTEGRITY_MANIFEST_PATH,
} from './zip-backup-integrity.utils';

export function packZipCovers(books: readonly Book[]): {
  booksForZip: Book[];
  coverEntries: ZipEntryInput[];
} {
  const coverEntries: ZipEntryInput[] = [];
  const booksForZip = books.map((book) => {
    if (!book.coverUrl?.startsWith('data:image/')) return book;
    const binary = dataUrlToBinary(book.coverUrl);
    if (!binary) return book;
    const relativePath = `covers/${book.id}.${binary.extension}`;
    coverEntries.push({ path: relativePath, data: binary.bytes });
    return { ...book, coverUrl: relativePath };
  });
  return { booksForZip, coverEntries };
}

export async function packZipEbooks(
  infos: readonly EbookFileInfo[],
  getFile: (bookId: string) => Promise<EbookFileRecord | null>
): Promise<{ ebookEntries: ZipEntryInput[]; ebookManifest: BackupEbookManifestEntry[] }> {
  const ebookEntries: ZipEntryInput[] = [];
  const ebookManifest: BackupEbookManifestEntry[] = [];

  for (const info of infos) {
    const record = await getFile(info.bookId);
    if (!record?.blob) continue;
    const bytes = new Uint8Array(await record.blob.arrayBuffer());
    const relativePath = `ebooks/${record.bookId}.${record.format}`;
    ebookEntries.push({ path: relativePath, data: bytes });
    ebookManifest.push({
      bookId: record.bookId,
      path: relativePath,
      fileName: record.fileName,
      mimeType: record.mimeType,
      format: record.format,
      sizeBytes: bytes.byteLength,
      uploadedAt: record.uploadedAt,
    });
  }

  return { ebookEntries, ebookManifest };
}

export async function buildStructuredEbookZipEntries(
  infos: readonly EbookFileInfo[],
  books: readonly Book[],
  labels: { unknownAuthorLabel: string; untitledBookLabel: string },
  getFile: (bookId: string) => Promise<EbookFileRecord | null>
): Promise<ZipEntryInput[]> {
  const booksById = new Map(books.map((book) => [book.id, book]));
  const usedPaths = new Set<string>();
  const entries: ZipEntryInput[] = [];

  for (const info of infos) {
    const record = await getFile(info.bookId);
    if (!record?.blob) continue;
    const bytes = new Uint8Array(await record.blob.arrayBuffer());
    const book = booksById.get(info.bookId) ?? {
      title: info.fileName.replace(/\.[^.]+$/, ''),
      author: '',
    };
    const archivePath = buildStructuredEbookPath(book, record.format, usedPaths, labels);
    entries.push({ path: archivePath, data: bytes });
  }

  return entries;
}

export async function packZipCoversAsync(
  books: readonly Book[],
  getCoverBlob?: (bookId: string) => Promise<BookCoverRecord | null>
): Promise<{
  booksForZip: Book[];
  coverEntries: ZipEntryInput[];
}> {
  const coverEntries: ZipEntryInput[] = [];
  const booksForZip: Book[] = [];

  for (const book of books) {
    if (isIdbCoverUrl(book.coverUrl) && getCoverBlob) {
      const targetBookId = extractIdbCoverBookId(book.coverUrl) ?? book.id;
      const record = await getCoverBlob(targetBookId);
      if (record?.blob) {
        const bytes = await readCoverBlobBytes(record.blob);
        const ext = mimeTypeToCoverExtension(record.mimeType);
        const relativePath = `covers/${book.id}.${ext}`;
        coverEntries.push({ path: relativePath, data: bytes });
        booksForZip.push({ ...book, coverUrl: relativePath });
        continue;
      }
      const withoutMissingCover = { ...book };
      delete withoutMissingCover.coverUrl;
      booksForZip.push(withoutMissingCover);
      continue;
    }

    if (!book.coverUrl?.startsWith('data:image/')) {
      booksForZip.push(book);
      continue;
    }

    const binary = dataUrlToBinary(book.coverUrl);
    if (!binary) {
      booksForZip.push(book);
      continue;
    }

    const relativePath = `covers/${book.id}.${binary.extension}`;
    coverEntries.push({ path: relativePath, data: binary.bytes });
    booksForZip.push({ ...book, coverUrl: relativePath });
  }

  return { booksForZip, coverEntries };
}

export async function buildZipBackupArchive(
  envelope: BookstackBackupEnvelope,
  csvCatalog: string,
  ebookStorage?: {
    ensureInitialized: () => Promise<void>;
    infos: () => EbookFileInfo[];
    getFile: (bookId: string) => Promise<EbookFileRecord | null>;
  },
  coverBlobStorage?: {
    getCover: (bookId: string) => Promise<BookCoverRecord | null>;
  },
  zipCreator: (
    entries: readonly ZipEntryInput[]
  ) => Promise<Uint8Array> | Uint8Array = createZipArchive
): Promise<Uint8Array> {
  const { booksForZip, coverEntries } = await packZipCoversAsync(
    envelope.books,
    coverBlobStorage?.getCover
  );
  let ebookEntries: ZipEntryInput[] = [];
  let ebookManifest: BookstackBackupEnvelope['ebooks'] = [];
  if (ebookStorage) {
    await ebookStorage.ensureInitialized();
    const packed = await packZipEbooks(ebookStorage.infos(), ebookStorage.getFile);
    ebookEntries = packed.ebookEntries;
    ebookManifest = packed.ebookManifest;
  }
  const zipEnvelope: BookstackBackupEnvelope = {
    ...envelope,
    books: booksForZip,
    ...(ebookManifest.length > 0 ? { ebooks: ebookManifest } : {}),
  };
  const archiveEntries: ZipEntryInput[] = [
    { path: 'backup.json', data: JSON.stringify(zipEnvelope, null, 2) },
    { path: 'catalog.csv', data: csvCatalog },
    ...coverEntries,
    ...ebookEntries,
  ];
  const integrityManifest = await buildZipIntegrityManifest(archiveEntries);
  if (integrityManifest) {
    archiveEntries.push({
      path: ZIP_INTEGRITY_MANIFEST_PATH,
      data: JSON.stringify(integrityManifest, null, 2),
    });
  }
  return zipCreator(archiveEntries);
}
