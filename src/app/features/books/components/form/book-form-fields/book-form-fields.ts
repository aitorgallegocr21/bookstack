import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { ExistingSeriesOption, SeriesService } from '@domain/series/services/series.service';
import { BooksService } from '@domain/books/services/books.service';
import { normalizeShelfList } from '@domain/books/utils/tag-normalization.utils';
import { BookMetadataApplyMode, BookMetadataCandidate } from '../../../models/book-metadata.model';
import { BookStatus } from '@domain/books/models/book.model';
import {
  canonicalizeBookFormat,
  deduplicateBookFormats,
} from '@domain/books/utils/book-format.utils';
import {
  BOOK_STATUS_VALUES,
  BookFormGroup,
  applySeriesInputToForm,
  applySeriesOptionToForm,
  applyStatusAutofillToForm,
  extractFormFormats,
} from '../../../utils/book-form.utils';
import {
  extractYearFromIsoPrefix,
  getMaxAllowedIsoDate,
  getMaxAllowedYear,
} from '../../../utils/temporal-bounds.utils';
import { BookMetadataLookupComponent } from '../book-metadata-lookup/book-metadata-lookup';
import { CoverPickerComponent } from '../cover-picker/cover-picker';
import { TagChipsInputComponent } from '../tag-chips-input/tag-chips-input';
import { UiSelectComponent, UiSelectOption } from '@shared/components/ui-select/ui-select';

@Component({
  selector: 'app-book-form-fields',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CoverPickerComponent,
    BookMetadataLookupComponent,
    TagChipsInputComponent,
    UiSelectComponent,
  ],
  templateUrl: './book-form-fields.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class BookFormFieldsComponent {
  protected readonly i18n = inject(I18nService);
  private readonly seriesService = inject(SeriesService);
  private readonly booksService = inject(BooksService);

  readonly form = input.required<BookFormGroup>();
  readonly mode = input.required<'create' | 'edit'>();
  readonly idPrefix = input.required<'create' | 'edit'>();
  readonly currentBookId = input<string | undefined>(undefined);
  readonly selectedGenres = model<string[]>([]);
  readonly selectedShelves = model<string[]>([]);
  readonly maxAllowedYear = input<number>(getMaxAllowedYear());
  readonly maxAllowedIsoDate = input<string>(getMaxAllowedIsoDate());

  readonly scanRequested = output<void>();
  readonly candidateApplied = output<{
    candidate: BookMetadataCandidate;
    applyMode: BookMetadataApplyMode;
  }>();
  readonly reconsiderDuplicateRequested = output<string>();

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');
  private readonly publicationYearInput =
    viewChild<ElementRef<HTMLInputElement>>('publicationYearInput');
  private readonly startDateInput = viewChild<ElementRef<HTMLInputElement>>('startDateInput');
  private readonly endDateInput = viewChild<ElementRef<HTMLInputElement>>('endDateInput');
  private readonly metadataLookup = viewChild(BookMetadataLookupComponent);

  protected readonly statusValues = BOOK_STATUS_VALUES;
  protected readonly formatOptions = ['Físico', 'Ebook', 'Audiolibro'] as const;
  protected readonly existingSeriesOptions = this.seriesService.existingSeriesOptions;
  protected readonly existingShelfSuggestions = computed(() => {
    const raw: string[] = [];
    for (const book of this.booksService.books()) {
      if (book.shelves?.length) {
        raw.push(...book.shelves);
      }
    }
    return normalizeShelfList(raw);
  });
  protected readonly quickPickSeriesOptions = computed(() =>
    this.existingSeriesOptions().slice(0, 5)
  );

  focusTitle(): void {
    this.titleInput()?.nativeElement.focus({ preventScroll: true });
  }

  focusAntiqueYearInput(startDate?: string | null, endDate?: string | null): void {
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

  triggerIsbnLookup(isbn: string): Promise<void> {
    return this.metadataLookup()?.triggerIsbnLookup(isbn) ?? Promise.resolve();
  }

  triggerQueryLookup(query: string): Promise<void> {
    return this.metadataLookup()?.triggerQueryLookup(query) ?? Promise.resolve();
  }

  onIsbnScanned(isbn: string): Promise<void> {
    return this.metadataLookup()?.onIsbnScanned(isbn) ?? Promise.resolve();
  }

  protected readonly statusSelectOptions = computed<readonly UiSelectOption[]>(() =>
    this.statusValues.map((statusValue) => ({
      value: statusValue,
      label: this.i18n.t().status[statusValue],
    }))
  );

  protected onStatusSelectChange(value: string): void {
    const status = value as BookStatus;
    this.form().controls.status.setValue(status);
    this.onStatusChange(status);
  }

  protected onStatusChange(status: BookStatus): void {
    applyStatusAutofillToForm(this.form(), status, this.mode() === 'edit');
  }

  protected get discardReasonPresets(): readonly string[] {
    const presets = this.i18n.t().bookForm.discardReasonPresets;
    return [presets.discontinuedSaga, presets.noLongerInterested, presets.notForMe];
  }

  protected applyDiscardReasonPreset(preset: string): void {
    const control = this.form().controls.discardReason;
    const current = (control.value ?? '').trim();
    if (!current || this.discardReasonPresets.includes(current)) {
      control.setValue(preset);
      control.markAsDirty();
      control.markAsTouched();
    }
  }

  protected onSeriesNameInput(rawName: string): void {
    applySeriesInputToForm(this.form(), rawName, this.existingSeriesOptions());
  }

  protected selectSeriesOption(option: ExistingSeriesOption): void {
    applySeriesOptionToForm(this.form(), option);
  }

  protected onCoverUrlChange(coverUrl: string): void {
    this.form().controls.coverUrl.setValue(coverUrl);
  }

  protected isFormatSelected(canonicalFormat: string): boolean {
    const { formats } = extractFormFormats(
      this.form().controls.formats.value,
      this.form().controls.format.value
    );
    return formats.some(
      (fmt) => canonicalizeBookFormat(fmt).toLowerCase() === canonicalFormat.toLowerCase()
    );
  }

  protected toggleFormat(canonicalFormat: string): void {
    const { formats } = extractFormFormats(
      this.form().controls.formats.value,
      this.form().controls.format.value
    );
    const key = canonicalFormat.toLowerCase();
    const exists = formats.some((fmt) => canonicalizeBookFormat(fmt).toLowerCase() === key);

    let nextFormats: string[];
    if (exists) {
      if (formats.length <= 1) {
        return;
      }
      nextFormats = formats.filter((fmt) => canonicalizeBookFormat(fmt).toLowerCase() !== key);
    } else {
      nextFormats = deduplicateBookFormats([...formats, canonicalFormat]);
    }

    const primary = nextFormats[0] ?? 'Físico';
    this.form().patchValue({
      formats: nextFormats,
      format: primary,
    });
    this.form().controls.formats.markAsDirty();
    this.form().controls.formats.markAsTouched();
    this.form().controls.format.markAsDirty();
  }

  protected getFormatOptionLabel(canonicalFormat: 'Físico' | 'Ebook' | 'Audiolibro'): string {
    const formats = this.i18n.t().bookForm.formats;
    switch (canonicalFormat) {
      case 'Físico':
        return formats.physical;
      case 'Ebook':
        return formats.ebook;
      case 'Audiolibro':
        return formats.audiobook;
    }
  }

  protected triggerInlineIsbnLookup(): void {
    void this.metadataLookup()?.triggerIsbnLookup(this.form().controls.isbn.value || '');
  }
}
