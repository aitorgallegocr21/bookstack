import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideEdit2,
  LucideEye,
  LucidePlus,
  LucideRotateCcw,
  LucideSearch,
  LucideTrash2,
} from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { formatLocalizedDate } from '../../../../core/utils/date-formatter';
import {
  formatRatingBadge,
  getStatusBadgeClass,
} from '../../../../shared/utils/book-display.utils';
import { BookCompactRowComponent } from '../../components/cards/book-compact-row/book-compact-row';
import { BookDetailModalComponent } from '../../components/modals/book-detail-modal/book-detail-modal';
import { BookDetailedCardComponent } from '../../components/cards/book-detailed-card/book-detailed-card';
import { BookEditModalComponent } from '../../components/modals/book-edit-modal/book-edit-modal';
import { BookGridCardComponent } from '../../components/cards/book-grid-card/book-grid-card';
import { CatalogAdvancedFiltersModalComponent } from '../../components/modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal';
import {
  CustomShelvesModalComponent,
  ShelfRenamedEvent,
} from '../../components/modals/custom-shelves-modal/custom-shelves-modal';
import { CatalogBulkActionBarComponent } from '../../components/catalog/catalog-bulk-action-bar/catalog-bulk-action-bar';
import { CatalogShelvesStripComponent } from '../../components/catalog/catalog-shelves-strip/catalog-shelves-strip';
import { CatalogToolbarComponent } from '../../components/catalog/catalog-toolbar/catalog-toolbar';
import { ReadingLogEditorComponent } from '../../components/modals/reading-log-editor/reading-log-editor';
import {
  BOOK_STATUS_CONFIG,
  Book,
  BookFormat,
  BookStatus,
  ReadingLog,
} from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { CatalogFilterCriteria } from '../../models/catalog-filter.model';
import { CatalogFilterService } from '../../services/catalog-filter.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { getBookFormats } from '@domain/books/utils/book-format.utils';
import { normalizeShelfKey } from '@domain/books/utils/tag-normalization.utils';
import { canonicalizeBookFormat, translateBookFormat } from '../../utils/book-form.utils';

export const INITIAL_VISIBLE_BOOKS = 36;
export const VISIBLE_BOOKS_STEP = 36;

@Component({
  selector: 'app-books-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideDynamicIcon,
    BookEditModalComponent,
    BookDetailModalComponent,
    ReadingLogEditorComponent,
    CatalogToolbarComponent,
    CatalogShelvesStripComponent,
    CatalogBulkActionBarComponent,
    CatalogAdvancedFiltersModalComponent,
    CustomShelvesModalComponent,
    BookGridCardComponent,
    BookDetailedCardComponent,
    BookCompactRowComponent,
  ],
  templateUrl: './books-page.html',
  styleUrl: './books-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onDocumentEscape()',
  },
})
export class BooksPage {
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly uiState = inject(UiStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly catalogFilterService = inject(CatalogFilterService);
  protected readonly i18n = inject(I18nService);

  private readonly catalogSentinel = viewChild<ElementRef<HTMLElement>>('catalogSentinel');

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  constructor() {
    effect(() => {
      const params = this.queryParams();

      untracked(() => {
        const genreParam = params.get('genre')?.trim() || undefined;
        if (genreParam !== this.catalogFilterService.selectedGenre()) {
          this.catalogFilterService.setGenre(genreParam);
        }

        const shelfParam = params.get('shelf')?.trim() || undefined;
        const currentSingleShelf =
          this.catalogFilterService.criteria().shelves.length === 1
            ? this.catalogFilterService.criteria().shelves[0]
            : undefined;
        if (shelfParam !== currentSingleShelf) {
          this.catalogFilterService.setShelves(shelfParam ? [shelfParam] : []);
        }

        if (params.has('q')) {
          const queryParam = params.get('q')?.trim() ?? '';
          if (queryParam !== this.catalogFilterService.criteria().searchQuery) {
            this.catalogFilterService.setSearchQuery(queryParam);
          }
        }

        if (params.has('status')) {
          const statusParam = params.get('status')?.trim();
          const validStatus: BookStatus | 'all' =
            statusParam && statusParam in BOOK_STATUS_CONFIG ? (statusParam as BookStatus) : 'all';
          if (validStatus !== this.catalogFilterService.criteria().status) {
            this.catalogFilterService.setStatus(validStatus);
          }
        }

        const actionParam = params.get('action')?.trim();
        if (actionParam === 'add') {
          this.booksService.openCreateModal();
          void this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { action: null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        } else if (actionParam === 'import-ebook') {
          this.booksService.openCreateModal({ openEbookImport: true });
          void this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { action: null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        }
      });
    });

    effect(() => {
      const bookIdParam = this.queryParams().get('bookId')?.trim();
      if (!bookIdParam) {
        return;
      }
      const matched = this.booksService.books().some((book) => book.id === bookIdParam);
      if (matched && untracked(() => this.selectedBookForDetailId()) !== bookIdParam) {
        this.selectedBookForDetailId.set(bookIdParam);
      }
    });

    effect(() => {
      this.catalogFilterService.criteria();
      this.catalogFilterService.sortOption();
      this.catalogFilterService.viewMode();
      untracked(() => {
        if (this.visibleLimit() !== INITIAL_VISIBLE_BOOKS) {
          this.visibleLimit.set(INITIAL_VISIBLE_BOOKS);
        }
      });
    });

    let sentinelObserver: IntersectionObserver | null = null;
    this.destroyRef.onDestroy(() => {
      sentinelObserver?.disconnect();
      sentinelObserver = null;
    });

    effect(() => {
      const sentinelEl = this.catalogSentinel()?.nativeElement ?? null;
      sentinelObserver?.disconnect();
      sentinelObserver = null;

      if (!sentinelEl || !this.hasMoreBooks()) {
        return;
      }

      if (typeof IntersectionObserver !== 'function') {
        untracked(() => {
          this.visibleLimit.set(this.books().length);
        });
        return;
      }

      sentinelObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.loadMoreBooks();
          }
        },
        { rootMargin: '400px 0px' }
      );
      sentinelObserver.observe(sentinelEl);
    });
  }

  protected onCriteriaChange(partial: Partial<CatalogFilterCriteria>): void {
    this.catalogFilterService.setCriteria(partial);
    if ('genres' in partial) {
      const singleGenre = partial.genres && partial.genres.length === 1 ? partial.genres[0] : null;
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { genre: singleGenre },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
    if ('shelves' in partial) {
      this.syncShelfQueryParam(partial.shelves ?? []);
    }
  }

  protected handleToggleShelf(shelf: string): void {
    this.catalogFilterService.toggleShelf(shelf);
    this.syncShelfQueryParam(this.catalogFilterService.criteria().shelves);
  }

  protected handleClearShelves(): void {
    this.catalogFilterService.setShelves([]);
    this.syncShelfQueryParam([]);
  }

  private syncShelfQueryParam(shelves: readonly string[]): void {
    const singleShelf = shelves.length === 1 ? shelves[0] : null;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { shelf: singleShelf },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onResetFilters(): void {
    this.catalogFilterService.resetFilters();
    const params = this.queryParams();
    if (params.has('genre') || params.has('shelf') || params.has('q') || params.has('status')) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { genre: null, shelf: null, q: null, status: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  protected readonly BOOK_STATUS_CONFIG = BOOK_STATUS_CONFIG;
  protected readonly Plus = LucidePlus;
  protected readonly Eye = LucideEye;
  protected readonly Edit2 = LucideEdit2;
  protected readonly Trash2 = LucideTrash2;
  protected readonly Search = LucideSearch;
  protected readonly RotateCcw = LucideRotateCcw;

  protected readonly books = this.catalogFilterService.filteredBooks;
  protected readonly visibleLimit = signal<number>(INITIAL_VISIBLE_BOOKS);
  protected readonly visibleBooks = computed(() => this.books().slice(0, this.visibleLimit()));
  protected readonly hasMoreBooks = computed(
    () => this.visibleBooks().length < this.books().length
  );
  protected readonly allBooks = this.booksService.books;
  protected readonly readingLogs = this.readingLogService.readingLogs;

  protected loadMoreBooks(): void {
    const total = this.books().length;
    this.visibleLimit.update((current) => Math.min(total, current + VISIBLE_BOOKS_STEP));
  }

  protected readonly availableFormats = computed(() => {
    const formatsSet = new Set<string>(['Físico', 'Ebook', 'Audiolibro']);
    for (const book of this.booksService.books()) {
      for (const fmt of getBookFormats(book)) {
        formatsSet.add(canonicalizeBookFormat(fmt));
      }
    }
    return Array.from(formatsSet);
  });

  protected readonly publicationYearBounds = computed(
    () => {
      let min: number | undefined;
      let max: number | undefined;
      for (const book of this.booksService.books()) {
        const y = book.publicationYear;
        if (typeof y === 'number' && Number.isFinite(y)) {
          min = min === undefined ? y : Math.min(min, y);
          max = max === undefined ? y : Math.max(max, y);
        }
      }
      return { min, max };
    },
    { equal: (a, b) => a.min === b.min && a.max === b.max }
  );

  protected readonly isAdvancedFiltersOpen = signal<boolean>(false);
  protected readonly isShelvesModalOpen = signal<boolean>(false);
  protected readonly selectedBookForDetailId = signal<string | null>(null);
  protected readonly selectedBookForEditId = signal<string | null>(null);

  // Multi-select / Bulk edit state
  protected readonly isSelectionMode = signal<boolean>(false);
  protected readonly selectedBookIds = signal<ReadonlySet<string>>(new Set());
  protected readonly selectedCount = computed(() => this.selectedBookIds().size);
  protected readonly areAllVisibleSelected = computed(() => {
    const visible = this.visibleBooks();
    const selected = this.selectedBookIds();
    return visible.length > 0 && visible.every((book) => selected.has(book.id));
  });
  protected readonly availableGenres = computed(() =>
    this.catalogFilterService.genreFrequencyList().map((entry) => entry.tag)
  );
  protected readonly availableShelves = computed(() =>
    this.catalogFilterService.shelfFrequencyList().map((entry) => entry.tag)
  );

  // Reading log editor modal state
  protected readonly showReadingLogEditor = signal<boolean>(false);
  protected readonly readingLogBookId = signal<string | undefined>(undefined);
  protected readonly editingReadingLog = signal<ReadingLog | undefined>(undefined);

  protected readonly expandedBookIds = signal<Set<string>>(new Set());

  /**
   * O(N) reactive grouping of reading logs indexed by book ID.
   */
  protected readonly logsByBookMap = computed(() => {
    const map = new Map<string, ReadingLog[]>();
    for (const log of this.readingLogs()) {
      const list = map.get(log.bookId);
      if (list) {
        list.push(log);
      } else {
        map.set(log.bookId, [log]);
      }
    }
    return map;
  });

  protected getVisibleLogs(bookId: string): ReadingLog[] {
    const allLogs = this.logsByBookMap().get(bookId) ?? [];
    const isExpanded = this.expandedBookIds().has(bookId);
    return isExpanded ? allLogs : allLogs.slice(0, 2);
  }

  protected hasMoreLogs(bookId: string): boolean {
    const allLogs = this.logsByBookMap().get(bookId) ?? [];
    return allLogs.length > 2;
  }

  protected getHiddenLogsCount(bookId: string): number {
    const allLogs = this.logsByBookMap().get(bookId) ?? [];
    const isExpanded = this.expandedBookIds().has(bookId);
    if (isExpanded || allLogs.length <= 2) {
      return 0;
    }
    return allLogs.length - 2;
  }

  protected toggleLogsExpanded(bookId: string): void {
    this.expandedBookIds.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(bookId)) {
        newSet.delete(bookId);
      } else {
        newSet.add(bookId);
      }
      return newSet;
    });
  }

  protected openDetailModal(bookId: string): void {
    this.selectedBookForDetailId.set(bookId);
  }

  protected openReader(bookId: string): void {
    void this.router.navigate(['/reader', bookId]);
  }

  protected closeDetailModal(): void {
    this.selectedBookForDetailId.set(null);
    if (this.queryParams().has('bookId')) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { bookId: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  protected openEditModal(bookId: string): void {
    this.selectedBookForEditId.set(bookId);
  }

  protected closeEditModal(): void {
    this.selectedBookForEditId.set(null);
  }

  protected handleEditRequestedFromDetail(bookId: string): void {
    this.closeDetailModal();
    this.openEditModal(bookId);
  }

  protected async deleteBook(bookId: string): Promise<void> {
    const book = this.allBooks().find((b) => b.id === bookId);
    const t = this.i18n.t();
    const confirmed = await this.confirmDialogService.confirm({
      title: t.books.confirmDeleteBookTitle,
      message: t.books.confirmDeleteBook,
      confirmLabel: t.confirmDialog.delete,
      cancelLabel: t.confirmDialog.cancel,
      severity: 'danger',
      entityPreview: book
        ? {
            title: book.title,
            subtitle: book.author,
            badge: `${book.totalPages} pp.`,
            coverUrl: book.coverUrl,
          }
        : undefined,
    });
    if (!confirmed) {
      return;
    }

    try {
      await this.booksService.remove(bookId);
    } catch (error) {
      console.error('[BooksPage] Failed to delete book:', error);
    }
  }

  protected openReadingLogEditor(book: Book, existingLog?: ReadingLog): void {
    this.readingLogBookId.set(book.id);
    this.editingReadingLog.set(existingLog);
    this.showReadingLogEditor.set(true);
  }

  protected openReadingLogEditorForId(bookId: string): void {
    const found = this.allBooks().find((b) => b.id === bookId);
    if (found) {
      this.openReadingLogEditor(found);
    }
  }

  protected closeReadingLogEditor(): void {
    this.showReadingLogEditor.set(false);
    this.readingLogBookId.set(undefined);
    this.editingReadingLog.set(undefined);
  }

  protected async deleteReadingLog(logId: string): Promise<void> {
    const log = this.readingLogService.readingLogs().find((l) => l.id === logId);
    const parentBook = log ? this.allBooks().find((b) => b.id === log.bookId) : undefined;
    const t = this.i18n.t();
    const confirmed = await this.confirmDialogService.confirm({
      title: t.books.confirmDeleteLogTitle,
      message: t.books.confirmDeleteLog,
      confirmLabel: t.confirmDialog.delete,
      cancelLabel: t.confirmDialog.cancel,
      severity: 'danger',
      suppressibleKey: 'deleteReadingLog',
      suppressCheckboxLabel: t.confirmDialog.dontAskAgainMinor,
      entityPreview: log
        ? {
            title: parentBook?.title ?? t.books.confirmDeleteLogUnknownBook,
            subtitle: formatLocalizedDate(log.date, true, this.i18n.intlLocale()),
            badge: `+${log.pagesRead} pp.`,
            coverUrl: parentBook?.coverUrl,
          }
        : undefined,
    });
    if (!confirmed) {
      return;
    }

    try {
      await this.readingLogService.remove(logId);
    } catch (error) {
      console.error('[BooksPage] Failed to delete reading log:', error);
    }
  }

  protected readonly getStatusBadgeClass = getStatusBadgeClass;

  protected getFormatLabel(format?: BookFormat | string): string {
    return (
      translateBookFormat(format, this.i18n.t().bookForm.formats) || this.i18n.t().books.noFormat
    );
  }

  protected getRatingBadge(rating?: number): string {
    return formatRatingBadge(rating, this.i18n.t().books.noRating);
  }

  protected getStatusBarColor(status: BookStatus): string {
    return BOOK_STATUS_CONFIG[status].dotClass.replace('bg-', '');
  }

  protected toggleSelectionMode(): void {
    if (this.isSelectionMode()) {
      this.exitSelectionMode();
      return;
    }
    this.isSelectionMode.set(true);
  }

  protected exitSelectionMode(): void {
    this.isSelectionMode.set(false);
    this.selectedBookIds.set(new Set());
  }

  protected onDocumentEscape(): void {
    if (
      this.isSelectionMode() &&
      !this.isAdvancedFiltersOpen() &&
      !this.isShelvesModalOpen() &&
      !this.selectedBookForDetailId() &&
      !this.selectedBookForEditId() &&
      !this.showReadingLogEditor()
    ) {
      this.exitSelectionMode();
    }
  }

  protected openShelvesModal(): void {
    this.isShelvesModalOpen.set(true);
  }

  protected closeShelvesModal(): void {
    this.isShelvesModalOpen.set(false);
  }

  protected handleShelfSelectedFromModal(shelf: string): void {
    this.catalogFilterService.setShelves([shelf]);
    this.syncShelfQueryParam([shelf]);
    this.isShelvesModalOpen.set(false);
  }

  protected handleShelfRenamedFromModal(event: ShelfRenamedEvent): void {
    const oldKey = normalizeShelfKey(event.oldName);
    const current = this.catalogFilterService.criteria().shelves;
    if (!current.some((shelf) => normalizeShelfKey(shelf) === oldKey)) {
      return;
    }

    const seen = new Set<string>();
    const next: string[] = [];
    for (const shelf of current) {
      const candidate = normalizeShelfKey(shelf) === oldKey ? event.newName : shelf;
      const key = normalizeShelfKey(candidate);
      if (key && !seen.has(key)) {
        seen.add(key);
        next.push(candidate);
      }
    }

    this.catalogFilterService.setShelves(next);
    this.syncShelfQueryParam(next);
  }

  protected handleShelfRemovedFromModal(shelf: string): void {
    const targetKey = normalizeShelfKey(shelf);
    const current = this.catalogFilterService.criteria().shelves;
    if (!current.some((item) => normalizeShelfKey(item) === targetKey)) {
      return;
    }

    const next = current.filter((item) => normalizeShelfKey(item) !== targetKey);
    this.catalogFilterService.setShelves(next);
    this.syncShelfQueryParam(next);
  }

  protected toggleBookSelection(bookId: string): void {
    this.selectedBookIds.update((current) => {
      const next = new Set(current);
      if (next.has(bookId)) {
        next.delete(bookId);
      } else {
        next.add(bookId);
      }
      return next;
    });
  }

  protected selectAllVisible(): void {
    this.selectedBookIds.update((current) => {
      const next = new Set(current);
      for (const book of this.visibleBooks()) {
        next.add(book.id);
      }
      return next;
    });
  }

  protected clearSelection(): void {
    this.selectedBookIds.set(new Set());
  }

  protected async applyBulkStatus(status: BookStatus): Promise<void> {
    const selectedSet = this.selectedBookIds();
    if (selectedSet.size === 0) {
      return;
    }

    const now = new Date().toISOString();
    const updatedBooks: Book[] = [];
    for (const book of this.allBooks()) {
      if (!selectedSet.has(book.id)) {
        continue;
      }
      updatedBooks.push({
        ...book,
        status,
        currentPage:
          status === 'completed' && book.totalPages > 0 ? book.totalPages : book.currentPage,
        updatedAt: now,
      });
    }

    if (updatedBooks.length === 0) {
      return;
    }

    const persisted = await this.booksService.updateMany(updatedBooks);
    if (persisted) {
      this.uiState.showToast(
        this.i18n.t().catalog.bulk.updatedToast.replace('{count}', String(updatedBooks.length))
      );
    }
  }

  protected async applyBulkGenre(rawGenre: string): Promise<void> {
    const genre = rawGenre.trim();
    const selectedSet = this.selectedBookIds();
    if (!genre || selectedSet.size === 0) {
      return;
    }

    const normalized = genre.toLowerCase();
    const now = new Date().toISOString();
    const updatedBooks: Book[] = [];
    for (const book of this.allBooks()) {
      if (!selectedSet.has(book.id)) {
        continue;
      }
      const existingGenres = book.genre ?? [];
      if (existingGenres.some((g: string) => g.trim().toLowerCase() === normalized)) {
        continue;
      }
      updatedBooks.push({
        ...book,
        genre: [...existingGenres, genre],
        updatedAt: now,
      });
    }

    if (updatedBooks.length === 0) {
      return;
    }

    const persisted = await this.booksService.updateMany(updatedBooks);
    if (persisted) {
      this.uiState.showToast(
        this.i18n.t().catalog.bulk.updatedToast.replace('{count}', String(updatedBooks.length))
      );
    }
  }

  protected async applyBulkShelf(rawShelf: string): Promise<void> {
    const shelf = rawShelf.trim();
    const selectedSet = this.selectedBookIds();
    if (!shelf || selectedSet.size === 0) {
      return;
    }

    const normalized = shelf.toLowerCase();
    const now = new Date().toISOString();
    const updatedBooks: Book[] = [];
    for (const book of this.allBooks()) {
      if (!selectedSet.has(book.id)) {
        continue;
      }
      const existingShelves = book.shelves ?? [];
      if (existingShelves.some((s: string) => s.trim().toLowerCase() === normalized)) {
        continue;
      }
      if (existingShelves.length >= 20) {
        continue;
      }
      updatedBooks.push({
        ...book,
        shelves: [...existingShelves, shelf],
        updatedAt: now,
      });
    }

    if (updatedBooks.length === 0) {
      return;
    }

    const persisted = await this.booksService.updateMany(updatedBooks);
    if (persisted) {
      this.uiState.showToast(
        this.i18n.t().catalog.bulk.updatedToast.replace('{count}', String(updatedBooks.length))
      );
    }
  }

  protected async applyBulkSaga(rawSeriesName: string | null): Promise<void> {
    const selectedSet = this.selectedBookIds();
    if (selectedSet.size === 0) {
      return;
    }

    const now = new Date().toISOString();
    const trimmedName = rawSeriesName?.trim() || null;
    const matchedOption = trimmedName
      ? this.catalogFilterService
          .availableSeriesOptions()
          .find((opt) => opt.name.trim().toLowerCase() === trimmedName.toLowerCase())
      : undefined;
    const targetSeriesId =
      matchedOption?.id ?? (trimmedName ? trimmedName.toLowerCase().replace(/\s+/g, '-') : '');

    const updatedBooks: Book[] = [];
    for (const book of this.allBooks()) {
      if (!selectedSet.has(book.id)) {
        continue;
      }
      if (trimmedName === null) {
        updatedBooks.push({
          ...book,
          series: undefined,
          seriesInfo: undefined,
          updatedAt: now,
        });
      } else {
        updatedBooks.push({
          ...book,
          series: {
            id: targetSeriesId,
            name: matchedOption?.name ?? trimmedName,
            volumeNumber: book.series?.volumeNumber,
          },
          seriesInfo: undefined,
          updatedAt: now,
        });
      }
    }

    if (updatedBooks.length === 0) {
      return;
    }

    const persisted = await this.booksService.updateMany(updatedBooks);
    if (persisted) {
      this.uiState.showToast(
        this.i18n.t().catalog.bulk.updatedToast.replace('{count}', String(updatedBooks.length))
      );
    }
  }

  protected async deleteSelectedBooks(): Promise<void> {
    const ids = Array.from(this.selectedBookIds());
    if (ids.length === 0) {
      return;
    }

    const t = this.i18n.t();
    const confirmed = await this.confirmDialogService.confirm({
      title: t.catalog.bulk.confirmDeleteTitle,
      message: t.catalog.bulk.confirmDeleteMessage.replace('{count}', String(ids.length)),
      confirmLabel: t.confirmDialog.delete,
      cancelLabel: t.confirmDialog.cancel,
      severity: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await this.booksService.removeMany(ids, { enableUndo: true });
      this.exitSelectionMode();
    } catch (error) {
      console.error('[BooksPage] Failed to bulk delete books:', error);
    }
  }
}
