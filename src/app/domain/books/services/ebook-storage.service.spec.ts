import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { Book } from '@domain/books/models/book.model';
import { EbookFileRecord, EbookSummary } from '@domain/books/models/ebook.model';
import { BookSchema } from '@domain/books/schemas/book.schema';
import { BooksService } from '@domain/books/services/books.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book-1',
    title: 'Dune',
    author: 'Frank Herbert',
    totalPages: 412,
    currentPage: 100,
    status: 'reading',
    format: 'Físico',
    coverUrl: 'https://example.com/dune.jpg',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    ...overrides,
  };
}

function makeEbookRecord(bookId: string, content = 'epub-binary'): EbookFileRecord {
  const blob = new Blob([content], { type: 'application/epub+zip' });
  return {
    bookId,
    fileName: `${bookId}.epub`,
    mimeType: 'application/epub+zip',
    format: 'epub',
    sizeBytes: blob.size,
    uploadedAt: '2026-12-04T10:00:00.000Z',
    blob,
  };
}

describe('EbookStorageService', () => {
  let storage: StorageAdapterService;
  let booksService: BooksService;
  let ebookStorage: EbookStorageService;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    storage = TestBed.inject(StorageAdapterService);
    booksService = TestBed.inject(BooksService);
    ebookStorage = TestBed.inject(EbookStorageService);
    await booksService.clearAll();
    await ebookStorage.clearAll();
  });

  afterEach(async () => {
    await booksService.clearAll();
    await ebookStorage.clearAll();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should validate Book with optional EbookSummary via BookSchema while remaining backwards compatible', () => {
    const legacyBook = makeBook();
    expect(BookSchema.safeParse(legacyBook).success).toBe(true);

    const ebookSummary: EbookSummary = {
      format: 'epub',
      fileName: 'dune.epub',
      sizeBytes: 12345,
      uploadedAt: '2026-12-04T10:00:00.000Z',
      estimatedPages: 520,
      lastCfi: 'epubcfi(/6/4!/4/2/1:0)',
      progressFraction: 0.25,
      bookmarks: [
        {
          id: 'bm-1',
          cfi: 'epubcfi(/6/4!/4/2/1:0)',
          label: 'Chapter 1',
          createdAt: '2026-12-04T10:05:00.000Z',
          progressFraction: 0.25,
        },
      ],
    };

    const bookWithEbook = makeBook({ ebook: ebookSummary });
    const parsed = BookSchema.safeParse(bookWithEbook);
    expect(parsed.success).toBe(true);
  });

  it('should save, read, track totalBytes/fileCount, and delete eBook binaries in IndexedDB', async () => {
    const record1 = makeEbookRecord('book-1', '1234567890');
    const record2 = makeEbookRecord('book-2', '12345');

    await ebookStorage.saveFile(record1);
    await ebookStorage.saveFile(record2);

    expect(ebookStorage.hasFile('book-1')).toBe(true);
    expect(ebookStorage.fileCount()).toBe(2);
    expect(ebookStorage.totalBytes()).toBe(record1.sizeBytes + record2.sizeBytes);

    const loaded = await ebookStorage.getFile('book-1');
    expect(loaded?.fileName).toBe('book-1.epub');

    await ebookStorage.deleteFile('book-1');
    expect(ebookStorage.hasFile('book-1')).toBe(false);
    expect(ebookStorage.fileCount()).toBe(1);
    expect(ebookStorage.totalBytes()).toBe(record2.sizeBytes);
  });

  it('should cascade-delete attached eBook binary when BooksService.remove(id) is called', async () => {
    const book = makeBook({
      id: 'book-cascade',
      ebook: {
        format: 'epub',
        fileName: 'cascade.epub',
        sizeBytes: 11,
        uploadedAt: '2026-12-04T10:00:00.000Z',
      },
    });

    await booksService.add(book);
    await ebookStorage.saveFile(makeEbookRecord('book-cascade'));
    expect(ebookStorage.hasFile('book-cascade')).toBe(true);

    await booksService.remove('book-cascade');
    expect(ebookStorage.hasFile('book-cascade')).toBe(false);
    expect(await storage.getEbookFile('book-cascade')).toBeNull();
  });

  it('should detach eBook binary and clear book.ebook while preserving physical pages, cover, and metadata', async () => {
    const book = makeBook({
      id: 'book-detach',
      totalPages: 412,
      currentPage: 150,
      coverUrl: 'https://example.com/dune.jpg',
      ebook: {
        format: 'epub',
        fileName: 'dune.epub',
        sizeBytes: 11,
        uploadedAt: '2026-12-04T10:00:00.000Z',
        estimatedPages: 500,
      },
    });

    await booksService.add(book);
    await ebookStorage.saveFile(makeEbookRecord('book-detach'));

    await ebookStorage.detachFromBook('book-detach');

    expect(ebookStorage.hasFile('book-detach')).toBe(false);
    expect(await storage.getEbookFile('book-detach')).toBeNull();

    const updatedBook = await booksService.getById('book-detach');
    expect(updatedBook).toBeDefined();
    expect(updatedBook?.ebook).toBeUndefined();
    expect(updatedBook?.totalPages).toBe(412);
    expect(updatedBook?.currentPage).toBe(150);
    expect(updatedBook?.coverUrl).toBe('https://example.com/dune.jpg');
  });

  it('should clean up orphaned eBook binaries whose bookId is missing', async () => {
    await ebookStorage.saveFile(makeEbookRecord('valid-book'));
    await ebookStorage.saveFile(makeEbookRecord('orphan-book'));

    const removedCount = await ebookStorage.cleanupOrphans(new Set(['valid-book']));
    expect(removedCount).toBe(1);
    expect(ebookStorage.hasFile('valid-book')).toBe(true);
    expect(ebookStorage.hasFile('orphan-book')).toBe(false);
  });
});
