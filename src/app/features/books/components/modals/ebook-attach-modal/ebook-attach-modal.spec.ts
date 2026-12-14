import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { UiStateService } from '../../../../../core/services/ui-state.service';
import { Book } from '@domain/books/models/book.model';
import { EbookExtractedMetadata, EbookExtractorError } from '@domain/books/models/ebook.model';
import { EbookMetadataExtractorService } from '../../../services/ebook-metadata-extractor.service';
import { EbookAttachConfirmEvent, EbookAttachModalComponent } from './ebook-attach-modal';

describe('EbookAttachModalComponent', () => {
  let fixture: ComponentFixture<EbookAttachModalComponent>;
  let component: EbookAttachModalComponent;
  let extractorMock: { extract: ReturnType<typeof vi.fn> };
  let uiStateMock: {
    acquireScrollLock: ReturnType<typeof vi.fn>;
    releaseScrollLock: ReturnType<typeof vi.fn>;
  };
  let offlineModeValue: boolean;

  const sampleExtracted: EbookExtractedMetadata = {
    format: 'epub',
    title: 'El nombre del viento',
    author: 'Patrick Rothfuss',
    isbn: '9788401352836',
    publisher: 'Plaza & Janes',
    publicationYear: 2009,
    estimatedPages: 880,
    genres: ['Fantasía', 'Épica'],
    seriesName: 'Crónica del asesino de reyes',
    seriesVolume: 1,
    description: 'La historia de Kvothe.',
    coverDataUrl: 'data:image/jpeg;base64,/9j/4AAQ',
  };

  const existingBook: Book = {
    id: 'book-1',
    title: 'El nombre del viento',
    author: 'Patrick Rothfuss',
    totalPages: 872,
    currentPage: 100,
    status: 'reading',
    format: 'paperback',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  beforeEach(async () => {
    offlineModeValue = false;
    extractorMock = {
      extract: vi.fn().mockResolvedValue(sampleExtracted),
    };
    uiStateMock = {
      acquireScrollLock: vi.fn(),
      releaseScrollLock: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [EbookAttachModalComponent],
      providers: [
        { provide: EbookMetadataExtractorService, useValue: extractorMock },
        { provide: UiStateService, useValue: uiStateMock },
        {
          provide: AppPreferencesService,
          useValue: {
            offlineMode: () => offlineModeValue,
            ebookMetadataMergePolicy: () => 'ask',
            ebookPreservePhysicalPages: () => true,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EbookAttachModalComponent);
    component = fixture.componentInstance;
  });

  it('acquires scroll lock on init and releases it on destroy', () => {
    fixture.detectChanges();
    expect(uiStateMock.acquireScrollLock).toHaveBeenCalledTimes(1);
    fixture.destroy();
    expect(uiStateMock.releaseScrollLock).toHaveBeenCalledTimes(1);
  });

  it('shows diff fields and preserves physical totalPages by default in attach mode', async () => {
    fixture.componentRef.setInput('mode', 'attach');
    fixture.componentRef.setInput('existingBook', existingBook);
    fixture.detectChanges();

    const file = new File(['epub-bytes'], 'kvothe.epub', { type: 'application/epub+zip' });
    await component.processFile(file);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="ebook-selected-summary"]')
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="ebook-diff-section"]')
    ).not.toBeNull();

    const totalPagesRow = fixture.nativeElement.querySelector(
      '[data-testid="diff-field-totalPages"]'
    ) as HTMLElement | null;
    expect(totalPagesRow).not.toBeNull();
    const totalPagesCheckbox = totalPagesRow!.querySelector(
      'input[type="checkbox"]'
    ) as HTMLInputElement;
    expect(totalPagesCheckbox.checked).toBe(false);

    const isbnRow = fixture.nativeElement.querySelector(
      '[data-testid="diff-field-isbn"]'
    ) as HTMLElement | null;
    const isbnCheckbox = isbnRow!.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(isbnCheckbox.checked).toBe(true);
  });

  it('supports quick toggles: select empty, select all, and attach file only', async () => {
    fixture.componentRef.setInput('mode', 'attach');
    fixture.componentRef.setInput('existingBook', existingBook);
    fixture.detectChanges();

    const file = new File(['epub-bytes'], 'kvothe.epub', { type: 'application/epub+zip' });
    await component.processFile(file);
    fixture.detectChanges();

    const selectAllBtn = fixture.nativeElement.querySelector(
      '[data-testid="diff-select-all"]'
    ) as HTMLButtonElement;
    selectAllBtn.click();
    fixture.detectChanges();

    const totalPagesCheckbox = fixture.nativeElement.querySelector(
      '[data-testid="diff-field-totalPages"] input[type="checkbox"]'
    ) as HTMLInputElement;
    expect(totalPagesCheckbox.checked).toBe(true);

    const attachOnlyBtn = fixture.nativeElement.querySelector(
      '[data-testid="diff-attach-only"]'
    ) as HTMLButtonElement;
    attachOnlyBtn.click();
    fixture.detectChanges();

    const allCheckboxes = Array.from(
      fixture.nativeElement.querySelectorAll('[data-testid^="diff-field-"] input[type="checkbox"]')
    ) as HTMLInputElement[];
    expect(allCheckboxes.every((cb) => !cb.checked)).toBe(true);

    const selectEmptyBtn = fixture.nativeElement.querySelector(
      '[data-testid="diff-select-empty"]'
    ) as HTMLButtonElement;
    selectEmptyBtn.click();
    fixture.detectChanges();
    expect(totalPagesCheckbox.checked).toBe(false);
  });

  it('displays DRM error banner when extractor throws DRM_PROTECTED', async () => {
    extractorMock.extract.mockRejectedValueOnce(
      new EbookExtractorError('DRM_PROTECTED', 'DRM detected')
    );
    fixture.detectChanges();

    const file = new File(['locked'], 'locked.epub', { type: 'application/epub+zip' });
    await component.processFile(file);
    fixture.detectChanges();

    const banner = fixture.nativeElement.querySelector(
      '[data-testid="ebook-error-banner"]'
    ) as HTMLElement | null;
    expect(banner).not.toBeNull();
    expect(banner!.textContent).toContain('DRM');
  });

  it('supports create mode page count strategies and disables online lookup in offline mode', async () => {
    offlineModeValue = true;
    fixture.componentRef.setInput('mode', 'create');
    fixture.detectChanges();

    const file = new File(['epub-bytes'], 'kvothe.epub', { type: 'application/epub+zip' });
    await component.processFile(file);
    fixture.detectChanges();

    const lookupBtn = fixture.nativeElement.querySelector(
      '[data-testid="strategy-metadata-lookup"]'
    ) as HTMLButtonElement;
    expect(lookupBtn.disabled).toBe(true);

    const manualBtn = fixture.nativeElement.querySelector(
      '[data-testid="strategy-manual-physical"]'
    ) as HTMLButtonElement;
    manualBtn.click();
    fixture.detectChanges();

    const confirmBtn = fixture.nativeElement.querySelector(
      '[data-testid="ebook-attach-confirm"]'
    ) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);

    const manualInput = fixture.nativeElement.querySelector(
      '[data-testid="manual-physical-pages-input"]'
    ) as HTMLInputElement;
    manualInput.value = '650';
    manualInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(confirmBtn.disabled).toBe(false);

    let emitted: EbookAttachConfirmEvent | undefined;
    component.confirmed.subscribe((ev) => {
      emitted = ev;
    });
    confirmBtn.click();

    expect(emitted?.pageStrategy).toBe('manual-physical');
    expect(emitted?.manualTotalPages).toBe(650);
  });
});
