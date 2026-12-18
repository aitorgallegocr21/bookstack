import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map, of } from 'rxjs';
import { I18nService } from '@core/i18n/i18n.service';
import {
  LucideBookOpen,
  LucideCheck,
  LucideDynamicIcon,
  LucideUpload,
  LucideX,
} from '@core/icons/lucide-icons';
import { BookstackTitleStrategy } from '@core/routing/bookstack-title.strategy';
import { AppPreferencesService } from '@core/services/app-preferences.service';
import { ThemeService } from '@core/services/theme.service';
import { UndoHistoryService } from '@core/services/undo-history.service';
import { Book } from '@domain/books/models/book.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import {
  EbookAttachConfirmEvent,
  EbookAttachModalComponent,
} from '@features/books/components/modals/ebook-attach-modal/ebook-attach-modal';
import { EbookReaderViewportComponent } from '../../components/ebook-reader-viewport/ebook-reader-viewport';
import { ReaderAppearancePanelComponent } from '../../components/reader-appearance-panel/reader-appearance-panel';
import {
  QuickReaderAnnotationEvent,
  ReaderBookmarksDrawerComponent,
} from '../../components/reader-bookmarks-drawer/reader-bookmarks-drawer';
import { ReaderHudComponent } from '../../components/reader-hud/reader-hud';
import { ReaderSearchDrawerComponent } from '../../components/reader-search-drawer/reader-search-drawer';
import {
  ReaderSelectionNoteSubmit,
  ReaderSelectionPopoverComponent,
} from '../../components/reader-selection-popover/reader-selection-popover';
import { ReaderTocDrawerComponent } from '../../components/reader-toc-drawer/reader-toc-drawer';
import {
  ReaderColumnSpread,
  ReaderDrawerTab,
  ReaderLoadError,
  ReaderLocationState,
  ReaderSearchMatch,
  ReaderTextSelection,
  ReaderTocItem,
} from '../../models/reader.model';
import { ReaderPersistenceService } from '../../services/reader-persistence.service';
import { ReaderUiService } from '../../services/reader-ui.service';
import { handleReaderKeydown } from '../../utils/reader-keyboard.utils';
import {
  projectFractionToPage,
  resolveInitialReaderFraction,
} from '../../utils/reader-progress.utils';

@Component({
  selector: 'app-reader-page',
  standalone: true,
  providers: [ReaderUiService],
  imports: [
    EbookReaderViewportComponent,
    EbookAttachModalComponent,
    ReaderHudComponent,
    ReaderTocDrawerComponent,
    ReaderSearchDrawerComponent,
    ReaderAppearancePanelComponent,
    ReaderBookmarksDrawerComponent,
    ReaderSelectionPopoverComponent,
    LucideDynamicIcon,
  ],
  templateUrl: './reader-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) .reader-tap-hint-pill {
        transition: none !important;
      }
    `,
  ],
  host: {
    class: 'relative block h-[100dvh] w-full overflow-hidden bg-canvas text-ink',
    '(document:keydown)': 'onKeyDown($event)',
    '(document:fullscreenchange)': 'onFullscreenChange()',
    '(pointerdown)': 'onUserPointerActivity()',
  },
})
export class ReaderPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly persistence = inject(ReaderPersistenceService);
  private readonly booksService = inject(BooksService);
  private readonly annotationsService = inject(ReadingAnnotationsService);
  private readonly titleStrategy = inject(BookstackTitleStrategy);
  protected readonly undoHistory = inject(UndoHistoryService);
  protected readonly ui = inject(ReaderUiService);
  protected readonly appPreferences = inject(AppPreferencesService);
  protected readonly themeService = inject(ThemeService);
  protected readonly i18n = inject(I18nService);

  private readonly viewport = viewChild(EbookReaderViewportComponent);
  private readonly routeBookId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );
  private readonly routeQueryCfi = toSignal(
    this.route.queryParamMap?.pipe(map((params) => params.get('cfi'))) ??
      of(this.route.snapshot?.queryParamMap?.get('cfi') ?? null),
    { initialValue: this.route.snapshot?.queryParamMap?.get('cfi') ?? null }
  );

  protected readonly BookOpen = LucideBookOpen;
  protected readonly CheckIcon = LucideCheck;
  protected readonly Upload = LucideUpload;
  protected readonly CloseIcon = LucideX;

  protected readonly isLoading = signal<boolean>(true);
  protected readonly book = signal<Book | null>(null);
  protected readonly ebookFile = signal<Blob | File | null>(null);
  protected readonly ebookFileName = signal<string>('book.epub');
  protected readonly errorState = signal<ReaderLoadError | null>(null);
  protected readonly location = signal<ReaderLocationState>({ fraction: 0 });
  protected readonly toc = signal<ReaderTocItem[]>([]);
  protected readonly isAttachModalOpen = signal<boolean>(false);
  protected readonly isAttaching = signal<boolean>(false);
  protected readonly activeSelection = signal<ReaderTextSelection | null>(null);
  protected readonly physicalSyncBannerPage = signal<number | null>(null);
  protected readonly isAdjustingPosition = signal<boolean>(false);

  protected readonly initialReaderLocation = computed(
    () => this.routeQueryCfi() || this.book()?.ebook?.lastCfi || null
  );
  protected readonly initialReaderFraction = computed(() => {
    const currentBook = this.book();
    return currentBook ? resolveInitialReaderFraction(currentBook) : null;
  });
  protected readonly bookAnnotations = computed<readonly ReadingAnnotation[]>(() => {
    const id = this.book()?.id;
    if (!id) {
      return [];
    }
    return this.annotationsService.annotations().filter((item) => item.bookId === id);
  });
  protected readonly averagePagesPerHour = computed<number>(() =>
    this.persistence.computeAveragePagesPerHour()
  );
  protected readonly isFixedLayout = computed(() => this.viewport()?.isFixedLayout() ?? false);
  protected readonly isViewportReady = computed(() => this.viewport()?.isReady() ?? false);

  protected readonly comicZoom = this.ui.comicZoom;
  protected readonly layoutMode = this.ui.layoutMode;
  protected readonly columnSpread = this.ui.columnSpread;
  protected readonly activeThemePalette = this.ui.activeThemePalette;
  protected readonly hudVisible = this.ui.hudVisible;
  protected readonly showTapHint = this.ui.showTapHint;
  protected readonly activeDrawer = this.ui.activeDrawer;
  protected readonly hasOpenedToc = this.ui.hasOpenedToc;
  protected readonly hasOpenedSearch = this.ui.hasOpenedSearch;
  protected readonly hasOpenedBookmarks = this.ui.hasOpenedBookmarks;
  protected readonly hasOpenedAppearance = this.ui.hasOpenedAppearance;
  protected readonly isFullscreen = this.ui.isFullscreen;
  protected readonly reducedMotion = this.ui.reducedMotion;
  protected readonly supportsFullscreen = this.ui.supportsFullscreen;

  protected readonly searchStreamFn = (
    query: string,
    abortSignal?: AbortSignal
  ): AsyncIterable<ReaderSearchMatch[]> =>
    this.viewport()?.searchStream(query, abortSignal) ?? {
      async *[Symbol.asyncIterator]() {
        // Viewport not mounted
      },
    };

  private loadToken = 0;
  private hasSeenInitialRelocate = false;
  private lastCommittedLocation: ReaderLocationState | null = null;
  private isApplyingHistoryNavigation = false;
  private pendingUndoStartLocation: ReaderLocationState | null = null;
  private pendingUndoStartBook: Book | null = null;
  private pendingUndoEndLocation: ReaderLocationState | null = null;
  private readerUndoDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly syncUpdatedBook = (updatedBook: Book): void => {
    if (this.book()?.id === updatedBook.id) {
      this.book.set(updatedBook);
    }
  };

  constructor() {
    effect(() => {
      const title = this.book()?.title?.trim() || null;
      untracked(() => this.titleStrategy.setDynamicTitlePrefix(title));
    });

    this.destroyRef.onDestroy(() => {
      this.clearReaderUndoTimer();
      this.titleStrategy.setDynamicTitlePrefix(null);
      void this.persistence.finalizeSession(this.book(), this.syncUpdatedBook);
    });

    effect(() => {
      const id = this.routeBookId();
      untracked(() => void this.loadReaderContext(id));
    });

    effect(() => {
      this.ui.maybeShowTapHintOnReady(this.isViewportReady());
    });
  }

  protected async loadReaderContext(bookId: string): Promise<void> {
    const token = ++this.loadToken;
    await this.persistence.finalizeSession(this.book(), this.syncUpdatedBook);
    if (token !== this.loadToken) {
      return;
    }

    this.isLoading.set(true);
    this.errorState.set(null);
    this.ebookFile.set(null);
    this.toc.set([]);
    this.ui.activeDrawer.set(null);

    try {
      void this.annotationsService.ensureInitialized();
      const result = await this.persistence.loadBookAndFile(bookId);
      if (token !== this.loadToken) {
        return;
      }

      this.book.set(result.book);
      if (!result.ok) {
        this.errorState.set(result.error);
        return;
      }

      this.hasSeenInitialRelocate = false;
      this.lastCommittedLocation = null;
      this.clearReaderUndoTimer();
      this.isAdjustingPosition.set(false);
      this.physicalSyncBannerPage.set(
        result.book.ebook?.syncedFromPhysicalAt && result.book.currentPage > 0
          ? result.book.currentPage
          : null
      );
      this.persistence.startSession(result.book.id, result.book.currentPage);
      this.ebookFileName.set(result.fileName);
      this.ebookFile.set(result.blob);
    } finally {
      if (token === this.loadToken) {
        this.isLoading.set(false);
      }
    }
  }

  protected onViewportLocationChanged(nextLocation: ReaderLocationState): void {
    this.location.set(nextLocation);
    const currentBook = this.book();
    if (!currentBook) {
      return;
    }

    const projectedPage = projectFractionToPage(nextLocation.fraction, currentBook.totalPages);
    if (!this.hasSeenInitialRelocate) {
      this.hasSeenInitialRelocate = true;
      this.lastCommittedLocation = nextLocation;
      this.persistence.syncBaselinePage(Math.max(currentBook.currentPage, projectedPage), true);
      this.persistence.scheduleProgressPersist(
        currentBook.id,
        nextLocation,
        false,
        this.syncUpdatedBook,
        {
          preservePhysicalPage: true,
          clearPhysicalSyncFlag: false,
        }
      );
      return;
    }

    if (this.isApplyingHistoryNavigation) {
      this.isApplyingHistoryNavigation = false;
      this.lastCommittedLocation = nextLocation;
      this.persistence.syncBaselinePage(projectedPage, true);
      return;
    }

    if (this.isAdjustingPosition()) {
      this.lastCommittedLocation = nextLocation;
      this.persistence.syncBaselinePage(Math.max(currentBook.currentPage, projectedPage), true);
      this.persistence.scheduleProgressPersist(
        currentBook.id,
        nextLocation,
        false,
        this.syncUpdatedBook,
        {
          preservePhysicalPage: true,
          clearPhysicalSyncFlag: false,
        }
      );
      return;
    }

    const prevLocation = this.lastCommittedLocation;
    const isMinorLayoutSettle =
      this.physicalSyncBannerPage() !== null &&
      prevLocation !== null &&
      Math.abs(nextLocation.fraction - prevLocation.fraction) < 0.02;

    if (isMinorLayoutSettle) {
      this.lastCommittedLocation = nextLocation;
      this.persistence.syncBaselinePage(Math.max(currentBook.currentPage, projectedPage), true);
      this.persistence.scheduleProgressPersist(
        currentBook.id,
        nextLocation,
        false,
        this.syncUpdatedBook,
        {
          preservePhysicalPage: true,
          clearPhysicalSyncFlag: false,
        }
      );
      return;
    }

    if (this.physicalSyncBannerPage() !== null) {
      this.physicalSyncBannerPage.set(null);
    }

    this.lastCommittedLocation = nextLocation;
    this.persistence.updateCurrentPage(projectedPage);
    this.persistence.scheduleProgressPersist(
      currentBook.id,
      nextLocation,
      true,
      this.syncUpdatedBook,
      {
        preservePhysicalPage: false,
        clearPhysicalSyncFlag: true,
      }
    );

    if (prevLocation && this.hasLocationMovedSignificantly(prevLocation, nextLocation)) {
      this.scheduleReaderUndoRecord(currentBook, prevLocation, nextLocation);
    }
  }

  protected startAdjustingPosition(): void {
    this.isAdjustingPosition.set(true);
    this.ui.hudVisible.set(true);
  }

  protected confirmAdjustedPosition(): void {
    const currentBook = this.book();
    const currentLoc = this.location();
    this.isAdjustingPosition.set(false);
    this.physicalSyncBannerPage.set(null);
    if (!currentBook) {
      return;
    }
    const projectedPage = projectFractionToPage(currentLoc.fraction, currentBook.totalPages);
    this.persistence.syncBaselinePage(Math.max(currentBook.currentPage, projectedPage), true);
    this.persistence.scheduleProgressPersist(
      currentBook.id,
      currentLoc,
      false,
      this.syncUpdatedBook,
      {
        preservePhysicalPage: true,
        clearPhysicalSyncFlag: true,
      }
    );
  }

  protected dismissPhysicalSyncBanner(): void {
    this.confirmAdjustedPosition();
  }

  protected physicalSyncBannerText(): string {
    const page = this.physicalSyncBannerPage() ?? 0;
    const total = this.book()?.totalPages ?? 0;
    const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((page / total) * 100))) : 0;
    return this.i18n
      .t()
      .reader.physicalSyncBanner.replace('{page}', String(page))
      .replace('{percent}', String(pct));
  }

  protected triggerUndo(): void {
    void this.undoHistory.undo();
  }

  protected triggerRedo(): void {
    void this.undoHistory.redo();
  }

  protected onViewportPageTurned(): void {
    this.ui.dismissTapHint();
    this.ui.hideHudIfAutoHideEnabled();
  }

  protected onViewportUserScrolled(): void {
    this.ui.dismissTapHint();
    this.ui.hideHudIfAutoHideEnabled();
  }

  protected onUserPointerActivity(): void {
    this.persistence.recordInteraction();
  }

  protected onViewportTocLoaded(items: ReaderTocItem[]): void {
    this.toc.set(items);
  }

  protected onViewportLoadFailed(error: ReaderLoadError): void {
    this.errorState.set(error);
  }

  protected toggleHud(): void {
    this.ui.toggleHud();
  }

  protected dismissTapHint(): void {
    this.ui.dismissTapHint();
  }

  protected toggleDrawer(tab: ReaderDrawerTab): void {
    this.ui.toggleDrawer(tab, () => this.viewport()?.clearSearch());
  }

  protected closeDrawer(): void {
    this.ui.closeDrawer(() => this.viewport()?.clearSearch());
  }

  protected async onTocChapterSelected(href: string): Promise<void> {
    await this.viewport()?.goTo(href);
    this.closeDrawer();
  }

  protected async onSearchMatchSelected(cfi: string): Promise<void> {
    await this.viewport()?.goTo(cfi);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      this.ui.activeDrawer.set(null);
    }
  }

  protected onSearchCleared(): void {
    this.viewport()?.clearSearch();
  }

  protected async onScrubCommitted(fraction: number): Promise<void> {
    this.activeSelection.set(null);
    await this.viewport()?.goToFraction(fraction);
  }

  protected async goPrev(): Promise<void> {
    this.activeSelection.set(null);
    this.ui.dismissTapHint();
    this.ui.hideHudIfAutoHideEnabled();
    await this.viewport()?.prev();
  }

  protected async goNext(): Promise<void> {
    this.activeSelection.set(null);
    this.ui.dismissTapHint();
    this.ui.hideHudIfAutoHideEnabled();
    await this.viewport()?.next();
  }

  protected toggleComicZoom(): void {
    this.ui.toggleComicZoom();
  }

  protected toggleLayoutMode(): void {
    this.ui.toggleLayoutMode();
  }

  protected toggleColumnSpread(): void {
    this.ui.toggleColumnSpread();
  }

  protected onColumnSpreadSelected(cols: ReaderColumnSpread): void {
    this.ui.columnSpread.set(cols);
  }

  protected async toggleCurrentBookmark(): Promise<void> {
    await this.persistence.toggleBookmark(this.book(), this.location());
  }

  protected async jumpToBookmark(cfi: string): Promise<void> {
    await this.viewport()?.goTo(cfi);
    this.closeDrawer();
  }

  protected async deleteBookmark(id: string): Promise<void> {
    await this.persistence.deleteBookmark(id);
  }

  protected async addQuickAnnotation(event: QuickReaderAnnotationEvent): Promise<void> {
    await this.persistence.addQuickAnnotation(
      this.book(),
      this.location(),
      event.type,
      event.content
    );
  }

  protected onViewportTextSelectionChanged(selection: ReaderTextSelection | null): void {
    this.activeSelection.set(selection);
  }

  protected dismissTextSelection(): void {
    this.activeSelection.set(null);
    this.viewport()?.clearSelection();
  }

  protected async saveSelectionQuote(selection: ReaderTextSelection): Promise<void> {
    await this.persistence.saveSelectionAnnotation(
      this.book(),
      this.location(),
      selection,
      'quote'
    );
    this.dismissTextSelection();
  }

  protected async saveSelectionNote(event: ReaderSelectionNoteSubmit): Promise<void> {
    await this.persistence.saveSelectionAnnotation(
      this.book(),
      this.location(),
      event.selection,
      'note',
      event.note
    );
    this.dismissTextSelection();
  }

  protected async saveSelectionBookmark(selection: ReaderTextSelection): Promise<void> {
    await this.persistence.saveSelectionAnnotation(
      this.book(),
      this.location(),
      selection,
      'bookmark'
    );
    this.dismissTextSelection();
  }

  protected async toggleFullscreen(): Promise<void> {
    await this.ui.toggleFullscreen();
  }

  protected onFullscreenChange(): void {
    this.ui.syncFullscreenState();
  }

  protected async backToLibrary(): Promise<void> {
    if (this.persistence.hasActiveSessionOrPending()) {
      await this.persistence.finalizeSession(this.book(), this.syncUpdatedBook);
    }
    this.ui.exitFullscreenIfActive();
    void this.router.navigate(['/books']);
  }

  protected retryLoad(): void {
    void this.loadReaderContext(this.routeBookId());
  }

  protected openAttachModal(): void {
    this.isAttachModalOpen.set(true);
  }

  protected closeAttachModal(): void {
    this.isAttachModalOpen.set(false);
  }

  protected async onEbookAttachConfirmed(event: EbookAttachConfirmEvent): Promise<void> {
    const currentBook = this.book();
    this.isAttachModalOpen.set(false);
    if (!currentBook) {
      return;
    }

    this.isAttaching.set(true);
    try {
      await this.persistence.attachEbook(currentBook, event);
      await this.loadReaderContext(currentBook.id);
    } finally {
      this.isAttaching.set(false);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    this.persistence.recordInteraction();
    this.ui.dismissTapHint();
    handleReaderKeydown(event, {
      isBlocked: this.isAttachModalOpen() || Boolean(this.errorState()),
      activeDrawer: this.activeDrawer(),
      hudVisible: this.hudVisible(),
      closeDrawer: () => this.closeDrawer(),
      hideHud: () => this.ui.hudVisible.set(false),
      openSearchDrawer: () => {
        this.ui.hudVisible.set(true);
        this.ui.activeDrawer.set('search');
      },
      toggleHud: () => this.toggleHud(),
      toggleDrawer: (drawer) => this.toggleDrawer(drawer),
      toggleFullscreen: () => void this.toggleFullscreen(),
      goNext: () => void this.goNext(),
      goPrev: () => void this.goPrev(),
      undo: () => {
        if (this.undoHistory.canUndo()) {
          void this.undoHistory.undo();
        }
      },
      redo: () => {
        if (this.undoHistory.canRedo()) {
          void this.undoHistory.redo();
        }
      },
    });
  }

  private hasLocationMovedSignificantly(
    prev: ReaderLocationState,
    next: ReaderLocationState
  ): boolean {
    if (prev.cfi && next.cfi && prev.cfi !== next.cfi) {
      return true;
    }
    return Math.abs(prev.fraction - next.fraction) >= 0.001;
  }

  private scheduleReaderUndoRecord(
    bookBeforeMove: Book,
    prevLocation: ReaderLocationState,
    nextLocation: ReaderLocationState
  ): void {
    if (!this.pendingUndoStartLocation || !this.pendingUndoStartBook) {
      this.pendingUndoStartLocation = prevLocation;
      this.pendingUndoStartBook = bookBeforeMove;
    }
    this.pendingUndoEndLocation = nextLocation;

    if (this.readerUndoDebounceTimer !== null) {
      clearTimeout(this.readerUndoDebounceTimer);
    }
    this.readerUndoDebounceTimer = setTimeout(() => {
      this.readerUndoDebounceTimer = null;
      this.commitReaderUndoRecord();
    }, 1200);
  }

  private commitReaderUndoRecord(): void {
    const startLoc = this.pendingUndoStartLocation;
    const startBook = this.pendingUndoStartBook;
    const endLoc = this.pendingUndoEndLocation;
    this.pendingUndoStartLocation = null;
    this.pendingUndoStartBook = null;
    this.pendingUndoEndLocation = null;

    if (!startLoc || !startBook || !endLoc) {
      return;
    }

    const fromPage = projectFractionToPage(startLoc.fraction, startBook.totalPages);
    const toPage = projectFractionToPage(endLoc.fraction, startBook.totalPages);
    const label =
      startBook.totalPages > 0 && fromPage !== toPage
        ? this.i18n
            .t()
            .undo.readerProgressPages.replace('{from}', String(fromPage))
            .replace('{to}', String(toPage))
        : this.i18n
            .t()
            .undo.readerProgressPercent.replace(
              '{from}',
              String(Math.round(startLoc.fraction * 100))
            )
            .replace('{to}', String(Math.round(endLoc.fraction * 100)));

    this.undoHistory.record({
      label,
      undo: async () => {
        await this.applyReaderHistoryState(startBook.id, startLoc, startBook);
      },
      redo: async () => {
        const latest = (await this.booksService.getById(startBook.id)) ?? startBook;
        const endProjected = projectFractionToPage(endLoc.fraction, latest.totalPages);
        const targetBook: Book = {
          ...latest,
          currentPage: endProjected,
          ebook: latest.ebook
            ? {
                ...latest.ebook,
                ...(endLoc.cfi ? { lastCfi: endLoc.cfi } : {}),
                progressFraction: endLoc.fraction,
              }
            : latest.ebook,
          updatedAt: new Date().toISOString(),
        };
        await this.applyReaderHistoryState(startBook.id, endLoc, targetBook);
      },
    });
  }

  private async applyReaderHistoryState(
    bookId: string,
    targetLocation: ReaderLocationState,
    targetBook: Book
  ): Promise<void> {
    await this.booksService.update(bookId, targetBook, { source: 'undo' });
    this.syncUpdatedBook(targetBook);
    this.persistence.syncBaselinePage(targetBook.currentPage, true);

    if (this.book()?.id === bookId && this.viewport()) {
      this.isApplyingHistoryNavigation = true;
      if (targetLocation.cfi) {
        await this.viewport()?.goTo(targetLocation.cfi);
      } else {
        await this.viewport()?.goToFraction(targetLocation.fraction);
      }
      this.location.set(targetLocation);
      this.lastCommittedLocation = targetLocation;
    }
  }

  private clearReaderUndoTimer(): void {
    if (this.readerUndoDebounceTimer !== null) {
      clearTimeout(this.readerUndoDebounceTimer);
      this.readerUndoDebounceTimer = null;
    }
    this.pendingUndoStartLocation = null;
    this.pendingUndoStartBook = null;
    this.pendingUndoEndLocation = null;
  }
}
