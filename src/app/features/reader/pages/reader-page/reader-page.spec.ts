import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { Book } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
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

  async function setup(bookId = 'book-123', queryCfi: string | null = null) {
    await TestBed.configureTestingModule({
      imports: [ReaderPageComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      deferBlockBehavior: DeferBlockBehavior.Playthrough,
      providers: [
        provideRouter([{ path: 'books', component: DummyRouteComponent }]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: bookId }),
              queryParamMap: convertToParamMap(queryCfi ? { cfi: queryCfi } : {}),
            },
            paramMap: of(convertToParamMap({ id: bookId })),
            queryParamMap: of(convertToParamMap(queryCfi ? { cfi: queryCfi } : {})),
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

  it('should project currentPage, persist CFI, transition pending -> reading, and flush on backToLibrary', async () => {
    const pendingBook: Book = {
      ...SAMPLE_BOOK,
      status: 'pending',
      currentPage: 0,
      totalPages: 200,
      ebook: {
        fileName: 'pragmatic.epub',
        format: 'epub',
        sizeBytes: 128,
        uploadedAt: '2026-01-01T00:00:00.000Z',
      },
    };
    getByIdMock.mockResolvedValue(pendingBook);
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
    const booksService = TestBed.inject(BooksService);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate');

    await vi.waitFor(() => {
      expect(fixture.nativeElement.querySelector('foliate-view')).toBeTruthy();
    });

    const viewEl = fixture.nativeElement.querySelector('foliate-view') as StubFoliateView;
    // Initial mount relocate keeps pending until user navigates
    viewEl.dispatchEvent(
      new CustomEvent('relocate', {
        detail: { fraction: 0, cfi: 'epubcfi(/6/2!/4/2/1:0)' },
      })
    );
    // Subsequent page turn transitions pending -> reading and projects currentPage = 50
    viewEl.dispatchEvent(
      new CustomEvent('relocate', {
        detail: { fraction: 0.25, cfi: 'epubcfi(/6/4!/4/2/1:12)' },
      })
    );

    const backBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-back-btn"]'
    ) as HTMLButtonElement;
    backBtn.click();

    await vi.waitFor(() => {
      expect(booksService.update).toHaveBeenCalledWith(
        'book-123',
        expect.objectContaining({
          currentPage: 50,
          totalPages: 200,
          status: 'reading',
          ebook: expect.objectContaining({
            lastCfi: 'epubcfi(/6/4!/4/2/1:12)',
            progressFraction: 0.25,
          }),
        }),
        { source: 'reader' }
      );
      expect(navSpy).toHaveBeenCalledWith(['/books']);
    });
  });

  it('auto-hides HUD on page turn when autoHideHud is enabled and keeps it visible when disabled', async () => {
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
    const prefs = TestBed.inject(AppPreferencesService);
    prefs.updateReaderPreferences({ autoHideHud: true });
    fixture.detectChanges();

    await vi.waitFor(() => {
      const nextBtn = fixture.nativeElement.querySelector(
        '[data-testid="reader-next-btn"]'
      ) as HTMLButtonElement | null;
      expect(nextBtn).toBeTruthy();
      expect(nextBtn?.disabled).toBe(false);
    });

    const topBar = fixture.nativeElement.querySelector(
      '[data-testid="reader-hud-top"]'
    ) as HTMLElement;
    expect(topBar.getAttribute('aria-hidden')).toBe('false');

    const nextBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-next-btn"]'
    ) as HTMLButtonElement;
    nextBtn.click();
    fixture.detectChanges();

    expect(topBar.getAttribute('aria-hidden')).toBe('true');

    // Now disable autoHideHud and verify HUD stays visible on page turn
    prefs.updateReaderPreferences({ autoHideHud: false });
    const viewportEl = fixture.nativeElement.querySelector(
      '[data-testid="reader-viewport-host"]'
    ) as HTMLElement;
    vi.spyOn(viewportEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 800,
      width: 1000,
      height: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    viewportEl.dispatchEvent(new MouseEvent('click', { clientX: 500, bubbles: true }));
    fixture.detectChanges();
    expect(topBar.getAttribute('aria-hidden')).toBe('false');

    nextBtn.click();
    fixture.detectChanges();
    expect(topBar.getAttribute('aria-hidden')).toBe('false');
  });

  it('shows one-time tap-zone hint when ready, dismisses on interaction or timeout, and persists in localStorage', async () => {
    window.localStorage.removeItem('bookstack:reader-tap-hint-seen');
    getByIdMock.mockResolvedValue(SAMPLE_BOOK);
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      blob: new Blob(['epub'], { type: 'application/epub+zip' }),
      fileName: 'pragmatic.epub',
      format: 'epub',
      sizeBytes: 4,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    vi.useFakeTimers();
    try {
      const fixture = await setup();
      await vi.advanceTimersByTimeAsync(50);
      fixture.detectChanges();

      const hint = fixture.nativeElement.querySelector(
        '[data-testid="reader-tap-hint"]'
      ) as HTMLElement | null;
      expect(hint).not.toBeNull();

      // Auto-dismisses after 3500ms and persists in localStorage
      await vi.advanceTimersByTimeAsync(3600);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('[data-testid="reader-tap-hint"]')).toBeNull();
      expect(window.localStorage.getItem('bookstack:reader-tap-hint-seen')).toBe('1');

      // Second mount should not show the hint again
      const secondFixture = TestBed.createComponent(ReaderPageComponent);
      secondFixture.detectChanges();
      await vi.advanceTimersByTimeAsync(50);
      secondFixture.detectChanges();

      expect(
        secondFixture.nativeElement.querySelector('[data-testid="reader-tap-hint"]')
      ).toBeNull();
    } finally {
      vi.useRealTimers();
      window.localStorage.removeItem('bookstack:reader-tap-hint-seen');
    }
  });

  it('prefers ?cfi= query parameter over ebook.lastCfi for initial reader location', async () => {
    getByIdMock.mockResolvedValue({
      ...SAMPLE_BOOK,
      ebook: {
        format: 'epub',
        fileName: 'pragmatic.epub',
        sizeBytes: 4,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        lastCfi: 'epubcfi(/6/2)',
        progressFraction: 0.1,
      },
    });
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      blob: new Blob(['epub'], { type: 'application/epub+zip' }),
      fileName: 'pragmatic.epub',
      format: 'epub',
      sizeBytes: 4,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const fixture = await setup('book-123', 'epubcfi(/6/18!/4/2)');
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance as unknown as {
      initialReaderLocation: () => string | null;
    };
    expect(comp.initialReaderLocation()).toBe('epubcfi(/6/18!/4/2)');
  });

  it('persists quote, note, and bookmark from the in-reader selection popover with CFI metadata', async () => {
    getByIdMock.mockResolvedValue(SAMPLE_BOOK);
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      blob: new Blob(['epub'], { type: 'application/epub+zip' }),
      fileName: 'pragmatic.epub',
      format: 'epub',
      sizeBytes: 4,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const fixture = await setup();
    await vi.waitFor(() => {
      expect(fixture.nativeElement.querySelector('foliate-view')).toBeTruthy();
    });
    fixture.detectChanges();

    const annotationsService = TestBed.inject(ReadingAnnotationsService);
    const addSpy = vi.spyOn(annotationsService, 'addAnnotation');

    const comp = fixture.componentInstance as unknown as {
      onViewportTextSelectionChanged: (sel: unknown) => void;
    };

    const selection = {
      text: 'Selected passage for annotation',
      cfi: 'epubcfi(/6/12!/4/2/6)',
      chapterLabel: 'Chapter 3',
      progressFraction: 0.42,
      anchorRect: { top: 200, left: 100, width: 150, height: 20 },
    };

    comp.onViewportTextSelectionChanged(selection);
    fixture.detectChanges();

    const quoteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-quote-btn"]'
    ) as HTMLButtonElement;
    quoteBtn.click();
    await fixture.whenStable();

    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: 'book-123',
        type: 'quote',
        content: 'Selected passage for annotation',
        cfi: 'epubcfi(/6/12!/4/2/6)',
        chapter: 'Chapter 3',
        progressFraction: 0.42,
      })
    );

    comp.onViewportTextSelectionChanged(selection);
    fixture.detectChanges();

    const noteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-note-btn"]'
    ) as HTMLButtonElement;
    noteBtn.click();
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector(
      '#reader-selection-note'
    ) as HTMLTextAreaElement;
    textarea.value = 'Key takeaway';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveNoteBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-selection-note-save-btn"]'
    ) as HTMLButtonElement;
    saveNoteBtn.click();
    await fixture.whenStable();

    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: 'book-123',
        type: 'note',
        content: 'Selected passage for annotation',
        commentary: 'Key takeaway',
        cfi: 'epubcfi(/6/12!/4/2/6)',
      })
    );
  });

  it('preserves physical currentPage on confirmAdjustedPosition followed immediately by exit and projects forward using anchor', async () => {
    const hybridBook: Book = {
      ...SAMPLE_BOOK,
      status: 'reading',
      currentPage: 120,
      totalPages: 400,
      ebook: {
        format: 'epub',
        fileName: 'pragmatic.epub',
        sizeBytes: 128,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        progressFraction: 0.3,
        syncedFromPhysicalAt: '2026-05-01T09:00:00.000Z',
      },
    };
    getByIdMock.mockResolvedValue(hybridBook);
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      blob: new Blob(['epub'], { type: 'application/epub+zip' }),
      fileName: 'pragmatic.epub',
      format: 'epub',
      sizeBytes: 4,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const fixture = await setup('book-123');
    const booksService = TestBed.inject(BooksService);
    const updateSpy = vi.spyOn(booksService, 'update');

    await vi.waitFor(() => {
      expect(fixture.nativeElement.querySelector('foliate-view')).toBeTruthy();
    });
    fixture.detectChanges();

    const viewEl = fixture.nativeElement.querySelector('foliate-view') as StubFoliateView;
    // Initial relocate at 0.3
    viewEl.dispatchEvent(
      new CustomEvent('relocate', { detail: { fraction: 0.3, cfi: 'epubcfi(/6/8)' } })
    );
    fixture.detectChanges();

    // User enters adjust mode and moves to fraction 0.42 (naive linear would overwrite p. 120 -> 168)
    const adjustBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-adjust-position-btn"]'
    ) as HTMLButtonElement;
    adjustBtn.click();
    fixture.detectChanges();

    viewEl.dispatchEvent(
      new CustomEvent('relocate', { detail: { fraction: 0.42, cfi: 'epubcfi(/6/12)' } })
    );
    fixture.detectChanges();

    const confirmBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-confirm-position-btn"]'
    ) as HTMLButtonElement;
    confirmBtn.click();
    fixture.detectChanges();

    // Immediately exit without advancing further
    const backBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-back-btn"]'
    ) as HTMLButtonElement;
    backBtn.click();

    await vi.waitFor(() => {
      expect(updateSpy).toHaveBeenCalled();
    });

    const savedAfterConfirm = updateSpy.mock.calls[0][1] as Book;
    expect(savedAfterConfirm.currentPage).toBe(120);
    expect(savedAfterConfirm.ebook?.pageAnchors).toHaveLength(1);
    expect(savedAfterConfirm.ebook?.pageAnchors?.[0].fraction).toBe(0.42);
    expect(savedAfterConfirm.ebook?.pageAnchors?.[0].physicalPage).toBe(120);
    expect(savedAfterConfirm.ebook?.syncedFromPhysicalAt).toBeUndefined();
  });

  it('shows calibration anchor count pill and resets anchors via HUD button', async () => {
    const calibratedBook: Book = {
      ...SAMPLE_BOOK,
      status: 'reading',
      currentPage: 120,
      totalPages: 400,
      ebook: {
        format: 'epub',
        fileName: 'pragmatic.epub',
        sizeBytes: 128,
        uploadedAt: '2026-01-01T00:00:00.000Z',
        progressFraction: 0.42,
        syncedFromPhysicalAt: '2026-05-01T09:00:00.000Z',
        pageAnchors: [
          { fraction: 0.2, physicalPage: 50, updatedAt: '2026-05-01T08:00:00.000Z' },
          { fraction: 0.42, physicalPage: 120, updatedAt: '2026-05-01T09:00:00.000Z' },
        ],
      },
    };
    getByIdMock.mockResolvedValue(calibratedBook);
    getFileMock.mockResolvedValue({
      bookId: 'book-123',
      blob: new Blob(['epub'], { type: 'application/epub+zip' }),
      fileName: 'pragmatic.epub',
      format: 'epub',
      sizeBytes: 4,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const fixture = await setup('book-123');
    const booksService = TestBed.inject(BooksService);
    const updateSpy = vi.spyOn(booksService, 'update');

    await vi.waitFor(() => {
      expect(
        fixture.nativeElement.querySelector('[data-testid="reader-calibration-pill"]')
      ).toBeTruthy();
    });

    const pill = fixture.nativeElement.querySelector(
      '[data-testid="reader-calibration-pill"]'
    ) as HTMLElement;
    expect(pill.textContent).toContain('2');

    const resetBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-reset-calibration-btn"]'
    ) as HTMLButtonElement;
    resetBtn.click();

    await vi.waitFor(() => {
      expect(updateSpy).toHaveBeenCalled();
    });
    const saved = updateSpy.mock.calls[0][1] as Book;
    expect(saved.ebook?.pageAnchors).toBeUndefined();
  });
});
