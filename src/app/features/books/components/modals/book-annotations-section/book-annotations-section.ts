import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import {
  LucideBookmark,
  LucideBookOpen,
  LucideDynamicIcon,
  LucideImage,
  LucidePencil,
  LucideQuote,
  LucideScrollText,
  LucideStar,
  LucideTrash2,
} from '@core/icons/lucide-icons';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { formatLocalizedDate } from '@core/utils/date-formatter';
import {
  ReadingAnnotation,
  ReadingAnnotationType,
} from '@domain/books/models/reading-annotation.model';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import { UiSelectComponent, UiSelectOption } from '@shared/components/ui-select/ui-select';

export type AnnotationFilter = 'all' | ReadingAnnotationType;

@Component({
  selector: 'app-book-annotations-section',
  standalone: true,
  imports: [LucideDynamicIcon, UiSelectComponent],
  templateUrl: './book-annotations-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) * {
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        * {
          transition: none !important;
        }
      }
    `,
  ],
})
export class BookAnnotationsSectionComponent {
  protected readonly i18n = inject(I18nService);
  private readonly annotationsService = inject(ReadingAnnotationsService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly bookId = input.required<string>();
  readonly totalPages = input<number>(0);
  readonly hasEbook = input<boolean>(false);

  protected readonly annotationTypeOptions = computed<readonly UiSelectOption[]>(() => [
    { value: 'quote', label: this.i18n.t().annotations.typeQuote },
    { value: 'note', label: this.i18n.t().annotations.typeNote },
    { value: 'bookmark', label: this.i18n.t().annotations.typeBookmark },
  ]);

  readonly navigateToCfi = output<string>();
  readonly exportQuoteCard = output<ReadingAnnotation>();

  protected readonly QuoteIcon = LucideQuote;
  protected readonly NoteIcon = LucideScrollText;
  protected readonly BookmarkIcon = LucideBookmark;
  protected readonly StarIcon = LucideStar;
  protected readonly PencilIcon = LucidePencil;
  protected readonly TrashIcon = LucideTrash2;
  protected readonly BookOpenIcon = LucideBookOpen;
  protected readonly ImageIcon = LucideImage;

  protected readonly activeFilter = signal<AnnotationFilter>('all');
  protected readonly isComposerOpen = signal<boolean>(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly formType = signal<ReadingAnnotationType>('quote');
  protected readonly formContent = signal<string>('');
  protected readonly formCommentary = signal<string>('');
  protected readonly formPageNumber = signal<string>('');
  protected readonly formChapter = signal<string>('');
  protected readonly formError = signal<string | null>(null);
  protected readonly isSaving = signal<boolean>(false);

  protected readonly bookAnnotations = computed<ReadingAnnotation[]>(() => {
    const id = this.bookId();
    return this.annotationsService
      .annotations()
      .filter((item) => item.bookId === id)
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0));
  });

  protected readonly counts = computed(() => {
    const list = this.bookAnnotations();
    let quote = 0;
    let note = 0;
    let bookmark = 0;
    for (const item of list) {
      if (item.type === 'quote') quote += 1;
      else if (item.type === 'note') note += 1;
      else if (item.type === 'bookmark') bookmark += 1;
    }
    return { all: list.length, quote, note, bookmark };
  });

  protected readonly filteredAnnotations = computed<ReadingAnnotation[]>(() => {
    const filter = this.activeFilter();
    const list = this.bookAnnotations();
    if (filter === 'all') {
      return list;
    }
    return list.filter((item) => item.type === filter);
  });

  protected setFilter(filter: AnnotationFilter): void {
    this.activeFilter.set(filter);
  }

  protected openCreateComposer(): void {
    const filter = this.activeFilter();
    this.editingId.set(null);
    this.formType.set(filter === 'all' ? 'quote' : filter);
    this.formContent.set('');
    this.formCommentary.set('');
    this.formPageNumber.set('');
    this.formChapter.set('');
    this.formError.set(null);
    this.isComposerOpen.set(true);
  }

  protected openEditComposer(annotation: ReadingAnnotation): void {
    this.editingId.set(annotation.id);
    this.formType.set(annotation.type);
    this.formContent.set(annotation.content);
    this.formCommentary.set(annotation.commentary ?? '');
    this.formPageNumber.set(
      annotation.pageNumber !== undefined ? String(annotation.pageNumber) : ''
    );
    this.formChapter.set(annotation.chapter ?? '');
    this.formError.set(null);
    this.isComposerOpen.set(true);
  }

  protected closeComposer(): void {
    this.isComposerOpen.set(false);
    this.editingId.set(null);
    this.formError.set(null);
  }

  protected onTypeChange(value: string): void {
    if (value === 'quote' || value === 'note' || value === 'bookmark') {
      this.formType.set(value);
    }
  }

  protected async saveAnnotation(): Promise<void> {
    if (this.isSaving()) {
      return;
    }

    const t = this.i18n.t().annotations;
    const content = this.formContent().trim();
    if (!content) {
      this.formError.set(t.errorContentRequired);
      return;
    }

    const rawPage = this.formPageNumber().trim();
    let parsedPage: number | undefined;
    if (rawPage.length > 0) {
      const n = Number(rawPage);
      const maxPages = this.totalPages();
      if (!Number.isInteger(n) || n < 0 || (maxPages > 0 && n > maxPages)) {
        this.formError.set(t.errorInvalidPage);
        return;
      }
      parsedPage = n;
    }

    const commentary = this.formCommentary().trim() || undefined;
    const chapter = this.formChapter().trim() || undefined;
    const type = this.formType();
    const editId = this.editingId();

    this.formError.set(null);
    this.isSaving.set(true);
    try {
      if (editId) {
        await this.annotationsService.updateAnnotation(editId, {
          type,
          content,
          commentary,
          pageNumber: parsedPage,
          chapter,
        });
      } else {
        await this.annotationsService.addAnnotation({
          bookId: this.bookId(),
          type,
          content,
          commentary,
          pageNumber: parsedPage,
          chapter,
        });
      }
      this.closeComposer();
    } finally {
      this.isSaving.set(false);
    }
  }

  protected async toggleFavorite(annotation: ReadingAnnotation): Promise<void> {
    await this.annotationsService.updateAnnotation(annotation.id, {
      favorite: !annotation.favorite,
    });
  }

  protected async deleteAnnotation(annotation: ReadingAnnotation): Promise<void> {
    const t = this.i18n.t().annotations;
    const confirmed = await this.confirmDialog.confirm({
      title: t.deleteConfirmTitle,
      message: t.deleteConfirmMessage,
      confirmLabel: this.i18n.t().bookDetail.deleteAction,
      cancelLabel: t.cancelAction,
      severity: 'danger',
    });

    if (confirmed) {
      await this.annotationsService.deleteAnnotation(annotation.id);
    }
  }

  protected goToReader(annotation: ReadingAnnotation): void {
    if (annotation.cfi) {
      this.navigateToCfi.emit(annotation.cfi);
    }
  }

  protected getTypeLabel(type: ReadingAnnotationType): string {
    const t = this.i18n.t().annotations;
    switch (type) {
      case 'quote':
        return t.typeQuote;
      case 'note':
        return t.typeNote;
      case 'bookmark':
        return t.typeBookmark;
    }
  }

  protected getLocationSummary(annotation: ReadingAnnotation): string {
    const parts: string[] = [];
    if (typeof annotation.pageNumber === 'number') {
      parts.push(`${this.i18n.t().annotations.pagePrefix} ${annotation.pageNumber}`);
    }
    if (annotation.chapter?.trim()) {
      parts.push(annotation.chapter.trim());
    }
    if (
      typeof annotation.progressFraction === 'number' &&
      Number.isFinite(annotation.progressFraction)
    ) {
      parts.push(`${Math.round(Math.max(0, Math.min(1, annotation.progressFraction)) * 100)}%`);
    }
    return parts.join(' · ');
  }

  protected formatDate(iso: string): string {
    return formatLocalizedDate(iso, true, this.i18n.intlLocale());
  }
}
