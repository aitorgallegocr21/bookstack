import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Book } from '../../../books/models/book.model';
import { BooksService } from '../../../books/services/books.service';
import { EbookStorageService } from '../../../books/services/ebook-storage.service';
import { ReaderPageComponent } from './reader-page';

class StubFoliateView extends HTMLElement {
  isFixedLayout = false;
  book = { toc: [{ label: 'Intro', href: 'intro.xhtml' }], destroy: vi.fn() };
  renderer = document.createElement('div');
  open = vi.fn().mockResolvedValue(undefined);
  init = vi.fn().mockResolvedValue(undefined);
  close = vi.fn();
  prev = vi.fn().mockResolvedValue(undefined);
  next = vi.fn().mockResolvedValue(undefined);
}

if (!customElements.get('foliate-view')) {
  customElements.define('foliate-view', StubFoliateView);
}

vi.mock('foliate-js/view.js', () => ({
  View: StubFoliateView,
  makeBook: vi.fn(),
}));

@Component({ standalone: true, template: '' })
class DummyRouteComponent {}

const SAMPLE_BOOK: Book = {
  id: 'book-123',
  title: 'The Pragmatic Reader',
  author: 'Ada Lovelace',
  totalPages: 240,
  currentPage: 45,
  status: 'reading',
  format: 'digital',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('ReaderPageComponent', () => {
  const getByIdMock = vi.fn();
  const ensureInitializedMock = vi.fn().mockResolvedValue(undefined);
  const getFileMock = vi.fn();

  async function setup(bookId = 'book-123') {
    await TestBed.configureTestingModule({
      imports: [ReaderPageComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      deferBlockBehavior: DeferBlockBehavior.Playthrough,
      providers: [
        provideRouter([{ path: 'books', component: DummyRouteComponent }]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id: bookId }) },
            paramMap: of(convertToParamMap({ id: bookId })),
          },
        },
        {
          provide: BooksService,
          useValue: {
            ensureInitialized: ensureInitializedMock,
            getById: getByIdMock,
            update: vi.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: EbookStorageService,
          useValue: {
            getFile: getFileMock,
            saveFile: vi.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ReaderPageComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display BOOK_NOT_FOUND recovery state when book does not exist', async () => {
    getByIdMock.mockResolvedValue(undefined);
    const fixture = await setup('missing-book');

    await vi.waitFor(() => {
      const errorEl = fixture.nativeElement.querySelector('[data-testid="reader-error-state"]');
      expect(errorEl).toBeTruthy();
    });

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate');
    const backBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-error-back-btn"]'
    ) as HTMLButtonElement;
    backBtn.click();
    expect(navSpy).toHaveBeenCalledWith(['/books']);
  });

  it('should display FILE_MISSING recovery state with attach CTA when book has no binary', async () => {
    getByIdMock.mockResolvedValue(SAMPLE_BOOK);
    getFileMock.mockResolvedValue(null);
    const fixture = await setup('book-123');

    await vi.waitFor(() => {
      const attachBtn = fixture.nativeElement.querySelector(
        '[data-testid="reader-attach-ebook-btn"]'
      );
      expect(attachBtn).toBeTruthy();
    });
  });

  it('should mount viewport and navigate pages when book and binary exist', async () => {
    getByIdMock.mockResolvedValue(SAMPLE_BOOK);
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      fileName: 'pragmatic.epub',
      format: 'epub',
      mimeType: 'application/epub+zip',
      sizeBytes: 128,
      blob: new Blob(['epub-data'], { type: 'application/epub+zip' }),
      addedAt: '2026-01-01T00:00:00.000Z',
    });
    const fixture = await setup('book-123');

    await vi.waitFor(() => {
      const nextBtn = fixture.nativeElement.querySelector(
        '[data-testid="reader-next-btn"]'
      ) as HTMLButtonElement | null;
      expect(nextBtn).toBeTruthy();
      expect(nextBtn?.disabled).toBe(false);
    });

    const viewEl = fixture.nativeElement.querySelector('foliate-view') as StubFoliateView;
    const nextBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-next-btn"]'
    ) as HTMLButtonElement;
    nextBtn.click();
    expect(viewEl.next).toHaveBeenCalledTimes(1);
  });
});
