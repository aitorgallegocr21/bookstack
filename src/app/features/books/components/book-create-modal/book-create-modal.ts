import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { DefaultBookFormat } from '../../../../core/models/app-preferences.model';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { ExistingSeriesOption, SeriesService } from '../../../series/services/series.service';
import { normalizeSeriesKey } from '../../../series/utils/series.utils';
import { BOOK_RATING_MAX, BOOK_RATING_MIN, Book, BookStatus } from '../../models/book.model';
import { BookMetadataApplyMode, BookMetadataCandidate } from '../../models/book-metadata.model';
import { BooksService } from '../../services/books.service';
import { EbookStorageService } from '../../services/ebook-storage.service';
import { EbookExtractedMetadata } from '../../models/ebook.model';
import {
  applyEbookMetadataMergePlan,
  buildEbookAttachment,
  formatEbookFileSize,
} from '../../utils/ebook-metadata-merge.utils';
import {
  BOOK_STATUS_VALUES,
  buildBookSeriesPayload,
  buildMetadataFormPatch,
  getCompletedAutofillValues,
  normalizeBookFormat,
  normalizeBookRating,
} from '../../utils/book-form.utils';
import {
  MIN_HISTORICAL_PUBLICATION_YEAR,
  extractYearFromIsoPrefix,
  getMaxAllowedIsoDate,
  getMaxAllowedYear,
  requiresManualAntiqueYearConfirmation,
} from '../../utils/temporal-bounds.utils';
import { BookMetadataLookupComponent } from '../book-metadata-lookup/book-metadata-lookup';
import { CoverPickerComponent } from '../cover-picker/cover-picker';
import {
  EbookAttachConfirmEvent,
  EbookAttachModalComponent,
} from '../ebook-attach-modal/ebook-attach-modal';
import { IsbnScannerComponent } from '../isbn-scanner/isbn-scanner';
import { TagChipsInputComponent } from '../tag-chips-input/tag-chips-input';
import { normalizeGenreList } from '../../utils/tag-normalization.utils';

@Component({
  selector: 'app-book-create-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CoverPickerComponent,
    BookMetadataLookupComponent,
    EbookAttachModalComponent,
    IsbnScannerComponent,
    TagChipsInputComponent,
  ],
  templateUrl: './book-create-modal.html',
  styleUrl: './book-create-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'handleEscape()',
  },
})
export class BookCreateModalComponent implements AfterViewInit, OnDestroy {
  private readonly uiState = inject(UiStateService);
  protected readonly i18n = inject(I18nService);
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  private readonly seriesService = inject(SeriesService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly fb = inject(FormBuilder);

  readonly closed = output<void>();
  readonly saved = output<Book>();

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');
  private readonly publicationYearInput =
    viewChild<ElementRef<HTMLInputElement>>('publicationYearInput');
  private readonly startDateInput = viewChild<ElementRef<HTMLInputElement>>('startDateInput');
  private readonly endDateInput = viewChild<ElementRef<HTMLInputElement>>('endDateInput');
  private readonly metadataLookup = viewChild(BookMetadataLookupComponent);

  protected readonly maxAllowedYear = getMaxAllowedYear();
  protected readonly maxAllowedIsoDate = getMaxAllowedIsoDate();
  private readonly providerApprovedYear = signal<number | null>(null);

  protected readonly isSaving = signal<boolean>(false);
  protected readonly isClosing = signal<boolean>(false);
  protected readonly isScannerOpen = signal<boolean>(false);
  protected readonly isEbookAttachOpen = signal<boolean>(false);
  protected readonly stagedEbook = signal<{
    file: File;
    extracted: EbookExtractedMetadata;
  } | null>(null);
  protected readonly selectedGenres = signal<string[]>([]);
  protected readonly statusValues = BOOK_STATUS_VALUES;
  protected readonly existingSeriesOptions = this.seriesService.existingSeriesOptions;
  protected readonly quickPickSeriesOptions = computed(() =>
    this.existingSeriesOptions().slice(0, 5)
  );

  protected readonly createForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(1)]],
    author: ['', [Validators.required, Validators.minLength(1)]],
    isbn: [''],
    publisher: [''],
    publicationYear: [
      null as number | null,
      [Validators.min(MIN_HISTORICAL_PUBLICATION_YEAR), Validators.max(this.maxAllowedYear)],
    ],
    totalPages: [null as number | null, [Validators.required, Validators.min(1)]],
    currentPage: [0, [Validators.min(0)]],
    totalCharacters: [0, [Validators.min(0)]],
    totalChapters: [0, [Validators.min(0)]],
    currentChapter: [0, [Validators.min(0)]],
    format: [this.mapDefaultBookFormat(this.appPreferences.defaultBookFormat())],
    status: [this.appPreferences.defaultBookStatus() as BookStatus, [Validators.required]],
    coverUrl: [''],
    startDate: [''],
    endDate: [''],
    rating: [0, [Validators.min(BOOK_RATING_MIN), Validators.max(BOOK_RATING_MAX)]],
    notes: [''],
    seriesEnabled: [false],
    seriesName: [''],
    seriesVolumeNumber: [null as number | null],
  });

  constructor() {
    this.uiState.acquireScrollLock();
    this.createForm.addValidators((control) => {
      const total = Number(control.get('totalPages')?.value) || 0;
      const current = Number(control.get('currentPage')?.value) || 0;
      const startYear = extractYearFromIsoPrefix(control.get('startDate')?.value);
      const endYear = extractYearFromIsoPrefix(control.get('endDate')?.value);
      const errors: Record<string, boolean> = {};
      if (total > 0 && current > total) {
        errors['currentPageExceedsTotal'] = true;
      }
      if (startYear !== null && startYear > this.maxAllowedYear) {
        errors['startDateExceedsMaxYear'] = true;
      }
      if (endYear !== null && endYear > this.maxAllowedYear) {
        errors['endDateExceedsMaxYear'] = true;
      }
      return Object.keys(errors).length > 0 ? errors : null;
    });

    effect(() => {
      const prefill = this.booksService.createModalPrefill();
      if (!prefill) {
        return;
      }

      this.createForm.patchValue({
        seriesEnabled: true,
        seriesName: prefill.seriesName ?? '',
        seriesVolumeNumber: prefill.seriesVolumeNumber ?? null,
      });
    });
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => this.titleInput()?.nativeElement.focus({ preventScroll: true }));
  }

  ngOnDestroy(): void {
    this.uiState.releaseScrollLock();
  }

  protected handleEscape(): void {
    if (
      this.confirmDialogService.activeDialog() !== null ||
      this.isScannerOpen() ||
      this.isEbookAttachOpen()
    ) {
      return;
    }
    this.cancel();
  }

  private mapDefaultBookFormat(format: DefaultBookFormat): string {
    const map: Record<DefaultBookFormat, string> = {
      physical: 'Físico',
      ebook: 'Ebook',
      audiobook: 'Audiolibro',
    };
    return map[format];
  }

  protected onSeriesNameInput(rawName: string): void {
    const key = normalizeSeriesKey(rawName);
    if (!key) {
      return;
    }

    const matched = this.existingSeriesOptions().find((opt) => opt.normalizedKey === key);
    const currentVolume = this.createForm.get('seriesVolumeNumber')?.value;
    if (matched && !currentVolume) {
      this.createForm.patchValue({ seriesVolumeNumber: matched.nextVolumeNumber });
    }
  }

  protected selectSeriesOption(option: ExistingSeriesOption): void {
    const currentVolume = this.createForm.get('seriesVolumeNumber')?.value;
    this.createForm.patchValue({
      seriesName: option.name,
      seriesVolumeNumber: currentVolume || option.nextVolumeNumber,
    });
  }

  protected onStatusChange(status: BookStatus): void {
    const totalPages = Number(this.createForm.get('totalPages')?.value) || 0;
    const currentPage = Number(this.createForm.get('currentPage')?.value) || 0;
    const totalChapters = Number(this.createForm.get('totalChapters')?.value) || 0;
    const currentChapter = Number(this.createForm.get('currentChapter')?.value) || 0;
    const nextValues = getCompletedAutofillValues({
      status,
      totalPages,
      currentPage,
      totalChapters,
      currentChapter,
      endDate: this.createForm.get('endDate')?.value || '',
    });

    this.createForm.patchValue(nextValues);
  }

  protected onCoverUrlChange(coverUrl: string): void {
    this.createForm.controls.coverUrl.setValue(coverUrl);
  }

  protected triggerInlineIsbnLookup(): void {
    void this.metadataLookup()?.triggerIsbnLookup(this.createForm.controls.isbn.value || '');
  }

  protected openScanner(): void {
    this.isScannerOpen.set(true);
  }

  protected openEbookAttachModal(): void {
    this.isEbookAttachOpen.set(true);
  }

  protected closeEbookAttachModal(): void {
    this.isEbookAttachOpen.set(false);
  }

  protected clearStagedEbook(): void {
    this.stagedEbook.set(null);
  }

  protected formatEbookSize(bytes: number): string {
    return formatEbookFileSize(bytes);
  }

  protected onEbookAttachConfirmed(event: EbookAttachConfirmEvent): void {
    this.isEbookAttachOpen.set(false);
    this.stagedEbook.set({ file: event.file, extracted: event.extracted });

    const merged = applyEbookMetadataMergePlan(
      {},
      event.plan,
      event.selectedFields,
      event.extracted
    );

    const formPatch: Record<string, unknown> = {};
    if (merged.title !== undefined) formPatch['title'] = merged.title;
    if (merged.author !== undefined) formPatch['author'] = merged.author;
    if (merged.isbn !== undefined) formPatch['isbn'] = merged.isbn;
    if (merged.publisher !== undefined) formPatch['publisher'] = merged.publisher;
    if (merged.publicationYear !== undefined) {
      formPatch['publicationYear'] = String(merged.publicationYear);
      this.providerApprovedYear.set(merged.publicationYear);
    }
    if (merged.coverUrl !== undefined) formPatch['coverUrl'] = merged.coverUrl;
    if (merged.notes !== undefined) formPatch['notes'] = merged.notes;
    if (merged.series) {
      formPatch['seriesEnabled'] = true;
      formPatch['seriesName'] = merged.series.name;
      if (merged.series.volumeNumber !== undefined) {
        formPatch['seriesVolumeNumber'] = String(merged.series.volumeNumber);
      }
    }
    if (merged.genre !== undefined) {
      this.selectedGenres.set(normalizeGenreList(merged.genre));
    }

    if (event.pageStrategy === 'manual-physical' && event.manualTotalPages) {
      formPatch['totalPages'] = String(event.manualTotalPages);
    } else if (merged.totalPages !== undefined) {
      formPatch['totalPages'] = String(merged.totalPages);
    }

    formPatch['format'] = 'Ebook';

    this.createForm.patchValue(formPatch);
    for (const key of Object.keys(formPatch)) {
      const control = this.createForm.get(key);
      control?.markAsDirty();
      control?.markAsTouched();
    }

    if (event.pageStrategy === 'metadata-lookup') {
      const isbn = event.extracted.isbn?.trim();
      if (isbn) {
        void this.metadataLookup()?.triggerIsbnLookup(isbn);
      } else {
        const query = [event.extracted.title, event.extracted.author]
          .filter(Boolean)
          .join(' ')
          .trim();
        if (query) {
          void this.metadataLookup()?.triggerQueryLookup(query);
        }
      }
    }
  }

  protected closeScanner(): void {
    this.isScannerOpen.set(false);
  }

  protected onScannerIsbnDetected(isbn: string): void {
    this.isScannerOpen.set(false);
    void this.metadataLookup()?.onIsbnScanned(isbn);
  }

  protected onMetadataCandidateApplied(event: {
    candidate: BookMetadataCandidate;
    applyMode: BookMetadataApplyMode;
  }): void {
    const raw = this.createForm.getRawValue();
    const patch = buildMetadataFormPatch(
      {
        title: raw.title,
        author: raw.author,
        isbn: raw.isbn,
        publisher: raw.publisher,
        publicationYear: raw.publicationYear,
        totalPages: raw.totalPages,
        coverUrl: raw.coverUrl,
        seriesName: raw.seriesName,
        seriesOrder: raw.seriesVolumeNumber,
        genre: this.selectedGenres(),
      },
      event.candidate,
      event.applyMode
    );

    const { seriesOrder, genre, ...formPatch } = patch;
    if (genre !== undefined) {
      this.selectedGenres.set(normalizeGenreList(genre));
    }
    const extendedPatch: Record<string, unknown> = { ...formPatch };
    if (patch.seriesName || seriesOrder !== undefined) {
      extendedPatch['seriesEnabled'] = true;
    }
    if (seriesOrder !== undefined) {
      extendedPatch['seriesVolumeNumber'] = seriesOrder;
    }

    this.createForm.patchValue(extendedPatch);
    if (patch.publicationYear != null) {
      this.providerApprovedYear.set(Number(patch.publicationYear));
    }

    for (const key of Object.keys(extendedPatch)) {
      const control = this.createForm.get(key);
      control?.markAsDirty();
      control?.markAsTouched();
    }
  }

  protected async save(): Promise<void> {
    if (this.createForm.invalid || this.isSaving()) return;

    const status = this.createForm.get('status')?.value as BookStatus | null;
    const totalPages = Number(this.createForm.get('totalPages')?.value) || 0;
    const currentPage = Number(this.createForm.get('currentPage')?.value) || 0;
    const totalChapters = Number(this.createForm.get('totalChapters')?.value) || 0;
    const currentChapter = Number(this.createForm.get('currentChapter')?.value) || 0;
    const endDate = this.createForm.get('endDate')?.value || '';

    this.createForm.patchValue(
      getCompletedAutofillValues({
        status,
        totalPages,
        currentPage,
        totalChapters,
        currentChapter,
        endDate,
      })
    );

    const preCheckVal = this.createForm.getRawValue();
    const pubYear = preCheckVal.publicationYear ? Number(preCheckVal.publicationYear) : null;
    const antiqueCheck = requiresManualAntiqueYearConfirmation({
      publicationYear: pubYear,
      startDate: preCheckVal.startDate || null,
      endDate: preCheckVal.endDate || null,
      isFromExternalProvider: pubYear !== null && pubYear === this.providerApprovedYear(),
    });
    if (antiqueCheck.required) {
      const t = this.i18n.t();
      const confirmed = await this.confirmDialogService.confirm({
        title: t.bookForm.antiqueYearConfirmTitle,
        message: t.bookForm.antiqueYearConfirmMessage.replace(
          '{years}',
          antiqueCheck.anomalousYears.join(', ')
        ),
        confirmLabel: t.bookForm.antiqueYearConfirmAction,
        cancelLabel: t.bookForm.antiqueYearCancelAction,
        severity: 'warning',
        suppressibleKey: 'manualAntiqueYear',
        suppressCheckboxLabel: t.confirmDialog.dontAskAgainMinor,
      });
      if (!confirmed) {
        this.focusAntiqueYearInput(preCheckVal.startDate, preCheckVal.endDate);
        return;
      }
    }

    this.isSaving.set(true);
    const val = this.createForm.getRawValue();
    const now = new Date().toISOString();

    const normalizedSeriesKey = normalizeSeriesKey(val.seriesName ?? '');
    const matchedSeries = normalizedSeriesKey
      ? this.existingSeriesOptions().find((opt) => opt.normalizedKey === normalizedSeriesKey)
      : undefined;

    const series = buildBookSeriesPayload({
      enabled: val.seriesEnabled,
      name: val.seriesName,
      volumeNumber: val.seriesVolumeNumber,
      existingSeriesId: matchedSeries?.id,
    });
    const normalizedRating = normalizeBookRating(val.rating);
    const normalizedGenres = normalizeGenreList(this.selectedGenres());
    const bookId = crypto.randomUUID();
    const staged = this.stagedEbook();
    const ebookAttachment = staged
      ? buildEbookAttachment(bookId, staged.file, staged.extracted, now)
      : null;

    const newBook: Book = {
      id: bookId,
      title: val.title!.trim(),
      author: val.author!.trim(),
      isbn: val.isbn?.trim() || undefined,
      publisher: val.publisher?.trim() || undefined,
      publicationYear: val.publicationYear ? Number(val.publicationYear) : undefined,
      totalPages: Number(val.totalPages) || 0,
      currentPage: Number(val.currentPage) || 0,
      totalCharacters: val.totalCharacters ? Number(val.totalCharacters) : undefined,
      totalChapters: val.totalChapters ? Number(val.totalChapters) : undefined,
      currentChapter: val.currentChapter ? Number(val.currentChapter) : undefined,
      status: val.status as BookStatus,
      format: normalizeBookFormat(val.format),
      series,
      genre: normalizedGenres.length > 0 ? normalizedGenres : undefined,
      coverUrl: val.coverUrl?.trim() || undefined,
      rating: normalizedRating,
      startDate: val.startDate || undefined,
      endDate: val.endDate || undefined,
      notes: val.notes?.trim() || undefined,
      ...(ebookAttachment ? { ebook: ebookAttachment.summary } : {}),
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.booksService.add(newBook);
      if (ebookAttachment) {
        await this.ebookStorage.saveFile(ebookAttachment.record);
      }
      this.saved.emit(newBook);
      this.closed.emit();
    } catch (error) {
      console.error('[BookCreateModal] Failed to create book:', error);
    } finally {
      this.isSaving.set(false);
    }
  }

  protected cancel(): void {
    if (this.isClosing()) {
      return;
    }

    this.isClosing.set(true);
    window.setTimeout(() => this.closed.emit(), 180);
  }

  protected onBackdropClick(event: Event): void {
    // Only treat clicks that originate on the backdrop itself as a close action
    if (event.target === event.currentTarget) {
      this.cancel();
    }
  }

  private focusAntiqueYearInput(startDate?: string | null, endDate?: string | null): void {
    const startYear = extractYearFromIsoPrefix(startDate);
    if (startYear !== null && startYear < 1900) {
      this.startDateInput()?.nativeElement.focus({ preventScroll: true });
      return;
    }
    const endYear = extractYearFromIsoPrefix(endDate);
    if (endYear !== null && endYear < 1900) {
      this.endDateInput()?.nativeElement.focus({ preventScroll: true });
      return;
    }
    this.publicationYearInput()?.nativeElement.focus({ preventScroll: true });
  }
}
