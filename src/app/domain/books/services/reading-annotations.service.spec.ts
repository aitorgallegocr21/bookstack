import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { Book } from '@domain/books/models/book.model';
import { ReadingAnnotationsService } from './reading-annotations.service';

describe('ReadingAnnotationsService', () => {
  let service: ReadingAnnotationsService;
  let storage: StorageAdapterService;

  const makeBookWithLegacyBookmarks = (
    id: string,
    bookmarks: NonNullable<NonNullable<Book['ebook']>['bookmarks']>
  ): Book => ({
    id,
    title: 'Dune',
    author: 'Frank Herbert',
    totalPages: 412,
    currentPage: 100,
    status: 'reading',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ebook: {
      format: 'epub',
      fileName: 'dune.epub',
      sizeBytes: 1024,
      uploadedAt: '2026-12-01T10:00:00.000Z',
      bookmarks,
    },
  });

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    storage = TestBed.inject(StorageAdapterService);
    await storage.clearStore(storage.readingAnnotationsStoreName);
    service = TestBed.inject(ReadingAnnotationsService);
    await service.ensureInitialized();
  });

  afterEach(async () => {
    await storage.clearStore(storage.readingAnnotationsStoreName);
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('adds, updates, queries by bookId/type, and deletes annotations', async () => {
    const quote = await service.addAnnotation({
      bookId: 'book-1',
      type: 'quote',
      content: 'Fear is the mind-killer.',
      commentary: 'Litany against fear',
      pageNumber: 42,
      favorite: true,
    });
    const note = await service.addAnnotation({
      bookId: 'book-1',
      type: 'note',
      content: 'Check Bene Gesserit chapter',
    });
    await service.addAnnotation({
      bookId: 'book-2',
      type: 'bookmark',
      content: 'Chapter 5',
      cfi: 'epubcfi(/6/10!/4/2/1:0)',
      progressFraction: 0.25,
    });

    expect(service.annotations()).toHaveLength(3);
    expect(service.getByBookId('book-1')).toHaveLength(2);
    expect(service.quotes()).toHaveLength(1);
    expect(service.notes()).toHaveLength(1);
    expect(service.bookmarks()).toHaveLength(1);
    expect(service.recallCandidates()).toHaveLength(3);

    const updated = await service.updateAnnotation(quote.id, {
      commentary: 'Updated reflection',
      favorite: false,
    });
    expect(updated?.commentary).toBe('Updated reflection');
    expect(updated?.favorite).toBe(false);

    await service.deleteAnnotation(note.id);
    expect(service.getByBookId('book-1')).toHaveLength(1);
  });

  it('deletes all annotations for a given bookId in a batch', async () => {
    await service.addAnnotation({ bookId: 'book-a', type: 'note', content: 'Note 1' });
    await service.addAnnotation({ bookId: 'book-a', type: 'quote', content: 'Quote 1' });
    await service.addAnnotation({ bookId: 'book-b', type: 'note', content: 'Note 2' });

    const removedCount = await service.deleteByBookId('book-a');
    expect(removedCount).toBe(2);
    expect(service.getByBookId('book-a')).toEqual([]);
    expect(service.getByBookId('book-b')).toHaveLength(1);
  });

  it('migrates legacy book.ebook.bookmarks idempotently without creating duplicates', async () => {
    const books: Book[] = [
      makeBookWithLegacyBookmarks('book-legacy-1', [
        {
          id: 'bm-1',
          cfi: 'epubcfi(/6/4!/4/2/1:0)',
          label: 'Arrakis arrival',
          createdAt: '2026-11-15T09:00:00.000Z',
          progressFraction: 0.15,
        },
        {
          id: 'bm-2',
          cfi: 'epubcfi(/6/12!/4/2/1:0)',
          label: '   ',
          createdAt: '2026-11-16T09:00:00.000Z',
          progressFraction: 0.5,
        },
      ]),
    ];

    const firstRun = await service.migrateLegacyEbookBookmarks(books);
    expect(firstRun.migratedCount).toBe(2);
    expect(firstRun.updatedBooks).toHaveLength(1);
    expect(firstRun.updatedBooks[0]?.ebook?.bookmarks).toBeUndefined();

    const migrated = service.getByBookId('book-legacy-1');
    expect(migrated).toHaveLength(2);
    expect(migrated[0]).toMatchObject({
      id: 'bm-1',
      bookId: 'book-legacy-1',
      type: 'bookmark',
      content: 'Arrakis arrival',
      cfi: 'epubcfi(/6/4!/4/2/1:0)',
      progressFraction: 0.15,
      createdAt: '2026-11-15T09:00:00.000Z',
    });
    expect(migrated[1]?.content).toBe('epubcfi(/6/12!/4/2/1:0)');

    // Second run with the same un-cleared books input must produce zero duplicates
    const secondRun = await service.migrateLegacyEbookBookmarks(books);
    expect(secondRun.migratedCount).toBe(0);
    expect(service.getByBookId('book-legacy-1')).toHaveLength(2);

    // Verify persisted in IndexedDB across rehydration
    await service.rehydrateFromStorage();
    expect(service.getByBookId('book-legacy-1')).toHaveLength(2);
  });
});
