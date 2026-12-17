import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslationDictionary } from '../../../core/i18n/i18n.types';
import { DefaultBookFormat } from '../../../core/models/app-preferences.model';
import { ExistingSeriesOption } from '@domain/series/services/series.service';
import { normalizeSeriesKey } from '@domain/series/utils/series.utils';
import { BookMetadataApplyMode, BookMetadataCandidate } from '../models/book-metadata.model';
import {
  BOOK_RATING_MAX,
  BOOK_RATING_MIN,
  Book,
  BookFormat,
  BookLoanInfo,
  BookSeries,
  BookStatus,
} from '@domain/books/models/book.model';
import {
  canonicalizeBookFormat,
  deduplicateBookFormats,
  getBookFormats,
  normalizeBookFormat,
} from '@domain/books/utils/book-format.utils';
import { normalizeGenreList } from '@domain/books/utils/tag-normalization.utils';
import {
  MIN_HISTORICAL_PUBLICATION_YEAR,
  extractYearFromIsoPrefix,
  getMaxAllowedYear,
  requiresManualAntiqueYearConfirmation,
} from './temporal-bounds.utils';

export interface BookFormControls {
  title: FormControl<string | null>;
  author: FormControl<string | null>;
  isbn: FormControl<string | null>;
  publisher: FormControl<string | null>;
  publicationYear: FormControl<number | null>;
  totalPages: FormControl<number | null>;
  currentPage: FormControl<number | null>;
  totalCharacters: FormControl<number | null>;
  totalChapters: FormControl<number | null>;
  currentChapter: FormControl<number | null>;
  format: FormControl<string | null>;
  formats: FormControl<string[] | null>;
  status: FormControl<BookStatus | null>;
  discardReason: FormControl<string | null>;
  coverUrl: FormControl<string | null>;
  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
  rating: FormControl<number | null>;
  synopsis: FormControl<string | null>;
  notes: FormControl<string | null>;
  seriesEnabled: FormControl<boolean | null>;
  seriesName: FormControl<string | null>;
  seriesVolumeNumber: FormControl<number | null>;
  loanEnabled: FormControl<boolean | null>;
  loanBorrower: FormControl<string | null>;
  loanLentDate: FormControl<string | null>;
  loanNotes: FormControl<string | null>;
}

export type BookFormGroup = FormGroup<BookFormControls>;

export interface CreateBookFormGroupOptions {
  defaultFormat?: string;
  defaultStatus?: BookStatus;
  initialTotalPages?: number | null;
  requireCurrentPage?: boolean;
  maxAllowedYear?: number;
}

export function mapDefaultBookFormat(format: DefaultBookFormat): string {
  const map: Record<DefaultBookFormat, string> = {
    physical: 'Físico',
    ebook: 'Ebook',
    audiobook: 'Audiolibro',
  };
  return map[format];
}

/**
 * Creates the shared reactive BookFormGroup with all 20 controls, field validators,
 * and cross-field temporal/page bounds validators used by create & edit modals.
 */
export function createBookFormGroup(
  fb: FormBuilder,
  options: CreateBookFormGroupOptions = {}
): BookFormGroup {
  const maxAllowedYear = options.maxAllowedYear ?? getMaxAllowedYear();
  const currentPageValidators = options.requireCurrentPage
    ? [Validators.required, Validators.min(0)]
    : [Validators.min(0)];

  const form = fb.group({
    title: ['', [Validators.required, Validators.minLength(1)]],
    author: ['', [Validators.required, Validators.minLength(1)]],
    isbn: [''],
    publisher: [''],
    publicationYear: [
      null as number | null,
      [Validators.min(MIN_HISTORICAL_PUBLICATION_YEAR), Validators.max(maxAllowedYear)],
    ],
    totalPages: [
      options.initialTotalPages !== undefined ? options.initialTotalPages : null,
      [Validators.required, Validators.min(1)],
    ],
    currentPage: [0, currentPageValidators],
    totalCharacters: [0, [Validators.min(0)]],
    totalChapters: [0, [Validators.min(0)]],
    currentChapter: [0, [Validators.min(0)]],
    format: [options.defaultFormat ?? 'Físico'],
    formats: [[options.defaultFormat ?? 'Físico']],
    status: [options.defaultStatus ?? ('pending' as BookStatus), [Validators.required]],
    discardReason: ['', [Validators.maxLength(300)]],
    coverUrl: [''],
    startDate: [''],
    endDate: [''],
    rating: [0, [Validators.min(BOOK_RATING_MIN), Validators.max(BOOK_RATING_MAX)]],
    synopsis: [''],
    notes: [''],
    seriesEnabled: [false],
    seriesName: [''],
    seriesVolumeNumber: [null as number | null],
    loanEnabled: [false],
    loanBorrower: ['', [Validators.maxLength(120)]],
    loanLentDate: [''],
    loanNotes: ['', [Validators.maxLength(1000)]],
  });

  form.addValidators((control) => {
    const total = Number(control.get('totalPages')?.value) || 0;
    const current = Number(control.get('currentPage')?.value) || 0;
    const startYear = extractYearFromIsoPrefix(control.get('startDate')?.value);
    const endYear = extractYearFromIsoPrefix(control.get('endDate')?.value);
    const errors: Record<string, boolean> = {};
    if (total > 0 && current > total) {
      errors['currentPageExceedsTotal'] = true;
    }
    if (startYear !== null && startYear > maxAllowedYear) {
      errors['startDateExceedsMaxYear'] = true;
    }
    if (endYear !== null && endYear > maxAllowedYear) {
      errors['endDateExceedsMaxYear'] = true;
    }
    return Object.keys(errors).length > 0 ? errors : null;
  });

  return form;
}

export function applyStatusAutofillToForm(
  form: BookFormGroup,
  status: BookStatus | null,
  includeStatusControl = false
): void {
  const totalPages = Number(form.get('totalPages')?.value) || 0;
  const currentPage = Number(form.get('currentPage')?.value) || 0;
  const totalChapters = Number(form.get('totalChapters')?.value) || 0;
  const currentChapter = Number(form.get('currentChapter')?.value) || 0;
  const nextValues = getCompletedAutofillValues({
    status,
    totalPages,
    currentPage,
    totalChapters,
    currentChapter,
    endDate: form.get('endDate')?.value || '',
  });

  const clearDiscardReasonPatch = status !== 'discarded' ? { discardReason: '' } : {};

  form.patchValue(
    includeStatusControl && status
      ? { ...nextValues, ...clearDiscardReasonPatch, status }
      : { ...nextValues, ...clearDiscardReasonPatch }
  );
}

export function applySeriesInputToForm(
  form: BookFormGroup,
  rawName: string,
  options: readonly ExistingSeriesOption[]
): void {
  const key = normalizeSeriesKey(rawName);
  if (!key) {
    return;
  }

  const matched = options.find((opt) => opt.normalizedKey === key);
  const currentVolume = form.get('seriesVolumeNumber')?.value;
  if (matched && !currentVolume) {
    form.patchValue({ seriesVolumeNumber: matched.nextVolumeNumber });
  }
}

export function applySeriesOptionToForm(form: BookFormGroup, option: ExistingSeriesOption): void {
  const currentVolume = form.get('seriesVolumeNumber')?.value;
  form.patchValue({
    seriesName: option.name,
    seriesVolumeNumber: currentVolume || option.nextVolumeNumber,
  });
}

export function applyMetadataCandidateToForm(params: {
  form: BookFormGroup;
  currentGenres: string[];
  candidate: BookMetadataCandidate;
  applyMode: BookMetadataApplyMode;
}): { nextGenres?: string[]; approvedYear?: number } {
  const raw = params.form.getRawValue();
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
      genre: params.currentGenres,
      synopsis: raw.synopsis,
    },
    params.candidate,
    params.applyMode
  );

  const { seriesOrder, genre, ...formPatch } = patch;
  const nextGenres = genre !== undefined ? normalizeGenreList(genre) : undefined;
  const extendedPatch: Record<string, unknown> = { ...formPatch };
  if (patch.seriesName || seriesOrder !== undefined) {
    extendedPatch['seriesEnabled'] = true;
  }
  if (seriesOrder !== undefined) {
    extendedPatch['seriesVolumeNumber'] = seriesOrder;
  }

  params.form.patchValue(extendedPatch);
  for (const key of Object.keys(extendedPatch)) {
    const control = params.form.get(key);
    control?.markAsDirty();
    control?.markAsTouched();
  }

  return {
    nextGenres,
    approvedYear: patch.publicationYear != null ? Number(patch.publicationYear) : undefined,
  };
}

export function checkAntiqueYearForForm(form: BookFormGroup, providerApprovedYear: number | null) {
  const val = form.getRawValue();
  const pubYear = val.publicationYear ? Number(val.publicationYear) : null;
  return {
    startDate: val.startDate,
    endDate: val.endDate,
    ...requiresManualAntiqueYearConfirmation({
      publicationYear: pubYear,
      startDate: val.startDate || null,
      endDate: val.endDate || null,
      isFromExternalProvider: pubYear !== null && pubYear === providerApprovedYear,
    }),
  };
}

export const BOOK_STATUS_VALUES: readonly BookStatus[] = [
  'pending',
  'reading',
  'completed',
  'abandoned',
  'discarded',
];

export interface CompletedAutofillInput {
  status: BookStatus | null;
  totalPages: number;
  currentPage: number;
  totalChapters: number;
  currentChapter: number;
  endDate: string | null;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns auto-completed page, chapter, and end date defaults when status transitions to 'completed'.
 */
export function getCompletedAutofillValues(
  values: CompletedAutofillInput
): Partial<{ currentPage: number; currentChapter: number; endDate: string }> {
  if (values.status !== 'completed') {
    return {};
  }

  return {
    currentPage: Math.max(values.currentPage, values.totalPages),
    currentChapter: Math.max(values.currentChapter, values.totalChapters),
    endDate: values.endDate || getTodayIsoDate(),
  };
}

export { canonicalizeBookFormat, normalizeBookFormat };

export function translateBookFormat(
  format: BookFormat | string | null | undefined,
  formats: TranslationDictionary['bookForm']['formats']
): string {
  const raw = typeof format === 'string' ? format.trim() : format?.name?.trim();
  if (!raw) {
    return '';
  }

  switch (canonicalizeBookFormat(raw)) {
    case 'Físico':
      return formats.physical;
    case 'Ebook':
      return formats.ebook;
    case 'Audiolibro':
      return formats.audiobook;
    default:
      return raw;
  }
}

export function translateBookFormats(
  book: Pick<Book, 'format' | 'formats'> | null | undefined,
  formats: TranslationDictionary['bookForm']['formats']
): string[] {
  return getBookFormats(book)
    .map((fmt) => translateBookFormat(fmt, formats))
    .filter((label) => label.length > 0);
}

export function formatBookFormatsLabel(
  book: Pick<Book, 'format' | 'formats'> | null | undefined,
  formats: TranslationDictionary['bookForm']['formats']
): string {
  return translateBookFormats(book, formats).join(' · ');
}

export function extractFormFormats(
  formatsValue: readonly string[] | null | undefined,
  fallbackFormat?: string | null
): { format: string; formats: string[] } {
  const deduped = deduplicateBookFormats(
    formatsValue && formatsValue.length > 0 ? formatsValue : [fallbackFormat ?? 'Físico']
  );
  const resolved = deduped.length > 0 ? deduped : ['Físico'];
  return {
    format: resolved[0],
    formats: resolved,
  };
}

export function normalizeBookRating(rawRating: unknown): number | undefined {
  if (typeof rawRating !== 'number' || !Number.isFinite(rawRating)) {
    return undefined;
  }

  return Math.min(BOOK_RATING_MAX, Math.max(BOOK_RATING_MIN, rawRating));
}

export function buildBookSeriesPayload(params: {
  enabled: boolean | null | undefined;
  name: string | null | undefined;
  volumeNumber: number | null | undefined;
  existingSeriesId?: string;
}): BookSeries | undefined {
  const trimmedName = params.name?.trim();
  if (!params.enabled || !trimmedName) {
    return undefined;
  }

  return {
    id: params.existingSeriesId || crypto.randomUUID(),
    name: trimmedName,
    volumeNumber: params.volumeNumber ? Number(params.volumeNumber) : undefined,
  };
}

export interface MetadataFormValuesSnapshot {
  title?: string | null;
  author?: string | null;
  isbn?: string | null;
  publisher?: string | null;
  publicationYear?: number | null;
  totalPages?: number | null;
  coverUrl?: string | null;
  seriesName?: string | null;
  seriesOrder?: number | null;
  genre?: string[] | null;
  synopsis?: string | null;
}

export interface MetadataFormPatch {
  title?: string;
  author?: string;
  isbn?: string;
  publisher?: string;
  publicationYear?: number | null;
  totalPages?: number | null;
  coverUrl?: string;
  seriesName?: string;
  seriesOrder?: number | null;
  genre?: string[];
  synopsis?: string;
}

/**
 * Builds a partial form patch from a public metadata candidate while respecting
 * `fill-empty` vs `overwrite-public` mode and never touching personal tracking fields.
 */
export function buildMetadataFormPatch(
  currentFormValues: MetadataFormValuesSnapshot,
  candidate: BookMetadataCandidate,
  applyMode: BookMetadataApplyMode
): MetadataFormPatch {
  const patch: MetadataFormPatch = {};
  const overwrite = applyMode === 'overwrite-public';

  const shouldApplyText = (
    current: string | null | undefined,
    next: string | undefined
  ): string | undefined => {
    const trimmedNext = next?.trim();
    if (!trimmedNext) {
      return undefined;
    }
    if (overwrite || !current?.trim()) {
      return trimmedNext;
    }
    return undefined;
  };

  const title = shouldApplyText(currentFormValues.title, candidate.title);
  if (title !== undefined) patch.title = title;

  const author = shouldApplyText(currentFormValues.author, candidate.author);
  if (author !== undefined) patch.author = author;

  const isbn = shouldApplyText(currentFormValues.isbn, candidate.isbn);
  if (isbn !== undefined) patch.isbn = isbn;

  const publisher = shouldApplyText(currentFormValues.publisher, candidate.publisher);
  if (publisher !== undefined) patch.publisher = publisher;

  const coverUrl = shouldApplyText(currentFormValues.coverUrl, candidate.coverUrl);
  if (coverUrl !== undefined) patch.coverUrl = coverUrl;

  if (
    typeof candidate.publicationYear === 'number' &&
    candidate.publicationYear > 0 &&
    (overwrite || !currentFormValues.publicationYear)
  ) {
    patch.publicationYear = candidate.publicationYear;
  }

  if (
    typeof candidate.totalPages === 'number' &&
    candidate.totalPages > 0 &&
    (overwrite ||
      currentFormValues.totalPages === null ||
      currentFormValues.totalPages === undefined ||
      currentFormValues.totalPages === 0)
  ) {
    patch.totalPages = candidate.totalPages;
  }

  const seriesName = shouldApplyText(currentFormValues.seriesName, candidate.seriesName);
  if (seriesName !== undefined) patch.seriesName = seriesName;

  if (
    typeof candidate.seriesOrder === 'number' &&
    candidate.seriesOrder > 0 &&
    (overwrite || !currentFormValues.seriesOrder)
  ) {
    patch.seriesOrder = candidate.seriesOrder;
  }

  if (
    Array.isArray(candidate.genre) &&
    candidate.genre.length > 0 &&
    (overwrite || !currentFormValues.genre?.length)
  ) {
    patch.genre = [...candidate.genre];
  }

  const synopsis = shouldApplyText(currentFormValues.synopsis, candidate.synopsis);
  if (synopsis !== undefined) patch.synopsis = synopsis;

  return patch;
}

export function buildBookLoanFromForm(
  form: BookFormGroup,
  fallbackLentDate: string
): BookLoanInfo | undefined {
  const raw = form.getRawValue();
  if (!raw.loanEnabled) {
    return undefined;
  }
  const borrower = raw.loanBorrower?.trim();
  if (!borrower) {
    return undefined;
  }
  const lentDate = raw.loanLentDate?.trim() || fallbackLentDate;
  const notes = raw.loanNotes?.trim();
  return {
    borrower: borrower.slice(0, 120),
    lentDate,
    ...(notes ? { notes: notes.slice(0, 1000) } : {}),
  };
}
