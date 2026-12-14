import { DOCUMENT } from '@angular/common';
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
import {
  LucideBookOpen,
  LucideDynamicIcon,
  LucideUpload,
} from '../../../../core/icons/lucide-icons';
import { map } from 'rxjs';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { BookstackTitleStrategy } from '../../../../core/routing/bookstack-title.strategy';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { formatLocalIsoDate } from '../../../../core/utils/date-formatter';
import {
  EbookAttachConfirmEvent,
  EbookAttachModalComponent,
} from '@features/books/components/modals/ebook-attach-modal/ebook-attach-modal';
import { Book } from '@domain/books/models/book.model';
import { EbookBookmark } from '@domain/books/models/ebook.model';
import { BooksService } from '@domain/books/services/books.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import {
  applyEbookMetadataMergePlan,
  buildEbookAttachment,
} from '../../../books/utils/ebook-metadata-merge.utils';
import { EbookReaderViewportComponent } from '../../components/ebook-reader-viewport/ebook-reader-viewport';
import { ReaderAppearancePanelComponent } from '../../components/reader-appearance-panel/reader-appearance-panel';
import { ReaderBookmarksDrawerComponent } from '../../components/reader-bookmarks-drawer/reader-bookmarks-drawer';
import { ReaderHudComponent } from '../../components/reader-hud/reader-hud';
import { ReaderSearchDrawerComponent } from '../../components/reader-search-drawer/reader-search-drawer';
import { ReaderTocDrawerComponent } from '../../components/reader-toc-drawer/reader-toc-drawer';
import { removeBookmarkById, toggleBookmarkForLocation } from '../../utils/reader-bookmarks.utils';
import { handleReaderKeydown } from '../../utils/reader-keyboard.utils';
import {
  ComicZoomMode,
  ReaderColumnSpread,
  ReaderDrawerTab,
  ReaderLayoutMode,
  ReaderLoadError,
  ReaderLocationState,
  ReaderSearchMatch,
  ReaderTocItem,
} from '../../models/reader.model';
import {
  ReaderSessionLogSummary,
  ReaderSessionTrackerService,
} from '../../services/reader-session-tracker.service';
import {
  projectFractionToPage,
  resolveInitialReaderFraction,
  resolveReaderBookStatus,
} from '../../utils/reader-progress.utils';
import { resolveReaderThemePalette } from '../../utils/reader-stylesheet.utils';

const READER_TAP_HINT_STORAGE_KEY = 'bookstack:reader-tap-hint-seen';
const READER_TAP_HINT_AUTO_DISMISS_MS = 3500;

@Component({
  selector: 'app-reader-page',
  standalone: true,
  imports: [
    EbookReaderViewportComponent,
    EbookAttachModalComponent,
    ReaderHudComponent,
    ReaderTocDrawerComponent,
    ReaderSearchDrawerComponent,
    ReaderAppearancePanelComponent,
    ReaderBookmarksDrawerComponent,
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
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly uiState = inject(UiStateService);
  private readonly titleStrategy = inject(BookstackTitleStrategy);
  private readonly sessionTracker = inject(ReaderSessionTrackerService);
  protected readonly appPreferences = inject(AppPreferencesService);
  protected readonly themeService = inject(ThemeService);
  protected readonly i18n = inject(I18nService);

  protected readonly initialReaderLocation = computed(() => this.book()?.ebook?.lastCfi ?? null);
  protected readonly initialReaderFraction = computed(() => {
    const currentBook = this.book();
    return currentBook ? resolveInitialReaderFraction(currentBook) : null;
  });

  private readonly viewport = viewChild(EbookReaderViewportComponent);

  protected readonly BookOpen = LucideBookOpen;
  protected readonly Upload = LucideUpload;

  private readonly routeBookId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  protected readonly isLoading = signal<boolean>(true);
  protected readonly book = signal<Book | null>(null);
  protected readonly ebookFile = signal<Blob | File | null>(null);
  protected readonly ebookFileName = signal<string>('book.epub');
  protected readonly errorState = signal<ReaderLoadError | null>(null);
  protected readonly location = signal<ReaderLocationState>({ fraction: 0 });
  protected readonly toc = signal<ReaderTocItem[]>([]);
  protected readonly comicZoom = signal<ComicZoomMode>('fit-page');
  protected readonly layoutMode = computed<ReaderLayoutMode>(
    () => this.appPreferences.readerPreferences().layout
  );
  protected readonly columnSpread = signal<ReaderColumnSpread>(2);
  protected readonly activeThemePalette = computed(() =>
    resolveReaderThemePalette(
      this.appPreferences.readerPreferences().theme,
      this.themeService.isDark()
    )
  );
  protected readonly bookmarks = computed<readonly EbookBookmark[]>(
    () => this.book()?.ebook?.bookmarks ?? []
  );
  protected readonly hudVisible = signal<boolean>(true);
  protected readonly showTapHint = signal<boolean>(false);
  protected readonly activeDrawer = signal<ReaderDrawerTab | null>(null);
  protected readonly hasOpenedToc = signal<boolean>(false);
  protected readonly hasOpenedSearch = signal<boolean>(false);
  protected readonly hasOpenedBookmarks = signal<boolean>(false);
  protected readonly hasOpenedAppearance = signal<boolean>(false);
  protected readonly isFullscreen = signal<boolean>(false);
  protected readonly isAttachModalOpen = signal<boolean>(false);
  protected readonly isAttaching = signal<boolean>(false);

  protected readonly reducedMotion = computed<boolean>(
    () => this.appPreferences.reducedMotion() === 'reduce'
  );

  protected readonly supportsFullscreen = computed<boolean>(() =>
    Boolean(this.document?.documentElement?.requestFullscreen)
  );

  protected readonly averagePagesPerHour = computed<number>(() => {
    let timedPages = 0;
    let timedMinutes = 0;
    for (const log of this.readingLogService.readingLogs()) {
      const minutes = Math.max(log.timeSpentMinutes ?? 0, 0);
      if (minutes > 0 && log.pagesRead > 0) {
        timedPages += log.pagesRead;
        timedMinutes += minutes;
      }
    }
    return timedMinutes > 0 ? Math.round((timedPages / timedMinutes) * 60) : 0;
  });

  protected readonly isFixedLayout = computed<boolean>(() => {
    return this.viewport()?.isFixedLayout() ?? false;
  });

  protected readonly isViewportReady = computed<boolean>(() => {
    return this.viewport()?.isReady() ?? false;
  });

  protected readonly searchStreamFn = (
    query: string,
    abortSignal?: AbortSignal
  ): AsyncIterable<ReaderSearchMatch[]> => {
    const vp = this.viewport();
    if (!vp) {
      return {
        async *[Symbol.asyncIterator]() {
          // Viewport not mounted
        },
      };
    }
    return vp.searchStream(query, abortSignal);
  };

  private loadToken = 0;
  private hasSeenInitialRelocate = false;
  private hasCheckedTapHint = false;
  private tapHintTimer: ReturnType<typeof setTimeout> | null = null;
  private progressDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingProgress: {
    bookId: string;
    location: ReaderLocationState;
    allowPendingToReading: boolean;
  } | null = null;

  constructor() {
    effect(() => {
      const title = this.book()?.title?.trim() || null;
      untracked(() => this.titleStrategy.setDynamicTitlePrefix(title));
    });

    this.destroyRef.onDestroy(() => {
      this.titleStrategy.setDynamicTitlePrefix(null);
    });

    effect(() => {
      const id = this.routeBookId();
      untracked(() => void this.loadReaderContext(id));
    });

    effect(() => {
      if (this.isViewportReady() && !this.hasCheckedTapHint) {
        this.hasCheckedTapHint = true;
        this.maybeShowTapHint();
      }
    });

    effect(() => {
      switch (this.activeDrawer()) {
        case 'toc':
          this.hasOpenedToc.set(true);
          break;
        case 'search':
          this.hasOpenedSearch.set(true);
          break;
        case 'bookmarks':
          this.hasOpenedBookmarks.set(true);
          break;
        case 'appearance':
          this.hasOpenedAppearance.set(true);
          break;
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.tapHintTimer !== null) {
        clearTimeout(this.tapHintTimer);
        this.tapHintTimer = null;
      }
      void this.finalizeCurrentSession();
    });
  }

  protected async loadReaderContext(bookId: string): Promise<void> {
    const token = ++this.loadToken;
    await this.finalizeCurrentSession();
    if (token !== this.loadToken) {
      return;
    }

    this.isLoading.set(true);
    this.errorState.set(null);
    this.ebookFile.set(null);
    this.toc.set([]);
    this.activeDrawer.set(null);

    if (!bookId) {
      this.book.set(null);
      this.errorState.set({
        code: 'BOOK_NOT_FOUND',
        message: this.i18n.t().reader.errorBookNotFoundDesc,
      });
      this.isLoading.set(false);
      return;
    }

    try {
      const foundBook = await this.booksService.getById(bookId);
      if (token !== this.loadToken) {
        return;
      }

      if (!foundBook) {
        this.book.set(null);
        this.errorState.set({
          code: 'BOOK_NOT_FOUND',
          message: this.i18n.t().reader.errorBookNotFoundDesc,
        });
        this.isLoading.set(false);
        return;
      }

      this.book.set(foundBook);
      const record = await this.ebookStorage.getFile(bookId);
      if (token !== this.loadToken) {
        return;
      }

      if (!record?.blob) {
        this.errorState.set({
          code: 'FILE_MISSING',
          message: this.i18n.t().reader.errorFileMissingDesc,
        });
        this.isLoading.set(false);
        return;
      }

      this.hasSeenInitialRelocate = false;
      this.sessionTracker.startSession(foundBook.id, foundBook.currentPage);
      this.ebookFileName.set(record.fileName || foundBook.ebook?.fileName || 'book.epub');
      this.ebookFile.set(record.blob);
    } catch (error: unknown) {
      if (token !== this.loadToken) {
        return;
      }
      this.errorState.set({
        code: 'RENDER_FAILED',
        message: error instanceof Error ? error.message : this.i18n.t().reader.errorLoadFailedDesc,
      });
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
    this.sessionTracker.updateCurrentPage(projectedPage);

    const allowPendingToReading = this.hasSeenInitialRelocate;
    this.hasSeenInitialRelocate = true;
    this.scheduleProgressPersist(currentBook.id, nextLocation, allowPendingToReading);
  }

  protected onViewportPageTurned(): void {
    this.dismissTapHint();
    this.hideHudIfAutoHideEnabled();
  }

  protected onViewportUserScrolled(): void {
    this.dismissTapHint();
    this.hideHudIfAutoHideEnabled();
  }

  protected onUserPointerActivity(): void {
    this.sessionTracker.recordInteraction();
  }

  private scheduleProgressPersist(
    bookId: string,
    location: ReaderLocationState,
    allowPendingToReading: boolean
  ): void {
    this.pendingProgress = {
      bookId,
      location,
      allowPendingToReading:
        allowPendingToReading || (this.pendingProgress?.allowPendingToReading ?? false),
    };
    if (this.progressDebounceTimer !== null) {
      clearTimeout(this.progressDebounceTimer);
    }
    this.progressDebounceTimer = setTimeout(() => {
      this.progressDebounceTimer = null;
      void this.flushPendingProgress();
    }, 800);
  }

  private async flushPendingProgress(): Promise<void> {
    if (this.progressDebounceTimer !== null) {
      clearTimeout(this.progressDebounceTimer);
      this.progressDebounceTimer = null;
    }

    const pending = this.pendingProgress;
    this.pendingProgress = null;
    if (!pending) {
      return;
    }

    const latestBook =
      (await this.booksService.getById(pending.bookId)) ??
      (this.book()?.id === pending.bookId ? this.book() : undefined);
    if (!latestBook?.ebook) {
      return;
    }

    const projectedPage = projectFractionToPage(pending.location.fraction, latestBook.totalPages);
    const nextStatus = pending.allowPendingToReading
      ? resolveReaderBookStatus(
          latestBook.status,
          pending.location.fraction,
          projectedPage,
          latestBook.totalPages
        )
      : latestBook.status;
    const today = formatLocalIsoDate();
    const now = new Date().toISOString();

    const updatedBook: Book = {
      ...latestBook,
      currentPage: projectedPage,
      status: nextStatus,
      startDate: nextStatus === 'reading' && !latestBook.startDate ? today : latestBook.startDate,
      endDate: nextStatus === 'completed' ? latestBook.endDate || today : latestBook.endDate,
      ebook: {
        ...latestBook.ebook,
        ...(pending.location.cfi ? { lastCfi: pending.location.cfi } : {}),
        progressFraction: pending.location.fraction,
      },
      updatedAt: now,
    };

    await this.booksService.update(latestBook.id, updatedBook);
    if (this.book()?.id === latestBook.id) {
      this.book.set(updatedBook);
    }
  }

  private async finalizeCurrentSession(): Promise<void> {
    await this.flushPendingProgress();
    const summary = await this.sessionTracker.stopSession();
    if (summary) {
      this.uiState.showToast(this.formatSessionToast(summary));
    }
  }

  private formatSessionToast(summary: ReaderSessionLogSummary): string {
    const t = this.i18n.t().reader;
    if (summary.pagesRead > 0 && summary.timeSpentMinutes > 0) {
      return t.sessionSavedToast
        .replace('{pages}', String(summary.pagesRead))
        .replace('{minutes}', String(summary.timeSpentMinutes));
    }
    if (summary.pagesRead > 0) {
      return t.sessionSavedPagesOnly.replace('{pages}', String(summary.pagesRead));
    }
    return t.sessionSavedMinutesOnly.replace('{minutes}', String(summary.timeSpentMinutes));
  }

  protected onViewportTocLoaded(items: ReaderTocItem[]): void {
    this.toc.set(items);
  }

  protected onViewportLoadFailed(error: ReaderLoadError): void {
    this.errorState.set(error);
  }

  protected toggleHud(): void {
    this.dismissTapHint();
    this.hudVisible.update((prev) => !prev);
  }

  protected dismissTapHint(): void {
    if (this.tapHintTimer !== null) {
      clearTimeout(this.tapHintTimer);
      this.tapHintTimer = null;
    }
    if (this.showTapHint()) {
      this.showTapHint.set(false);
    }
    try {
      this.document?.defaultView?.localStorage?.setItem(READER_TAP_HINT_STORAGE_KEY, '1');
    } catch {
      // Ignore storage write errors in restricted contexts
    }
  }

  private maybeShowTapHint(): void {
    let seen = false;
    try {
      seen = this.document?.defaultView?.localStorage?.getItem(READER_TAP_HINT_STORAGE_KEY) === '1';
    } catch {
      seen = true;
    }
    if (seen) {
      return;
    }
    this.showTapHint.set(true);
    this.tapHintTimer = setTimeout(() => {
      this.dismissTapHint();
    }, READER_TAP_HINT_AUTO_DISMISS_MS);
  }

  protected toggleDrawer(tab: ReaderDrawerTab): void {
    const current = this.activeDrawer();
    if (current === tab) {
      this.closeDrawer();
      return;
    }
    if (current === 'search') {
      this.viewport()?.clearSearch();
    }
    this.hudVisible.set(true);
    this.activeDrawer.set(tab);
  }

  protected closeDrawer(): void {
    if (this.activeDrawer() === 'search') {
      this.viewport()?.clearSearch();
    }
    this.activeDrawer.set(null);
  }

  protected async onTocChapterSelected(href: string): Promise<void> {
    await this.viewport()?.goTo(href);
    this.closeDrawer();
  }

  protected async onSearchMatchSelected(cfi: string): Promise<void> {
    await this.viewport()?.goTo(cfi);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      this.activeDrawer.set(null);
    }
  }

  protected onSearchCleared(): void {
    this.viewport()?.clearSearch();
  }

  protected async onScrubCommitted(fraction: number): Promise<void> {
    await this.viewport()?.goToFraction(fraction);
  }

  protected async goPrev(): Promise<void> {
    this.dismissTapHint();
    this.hideHudIfAutoHideEnabled();
    await this.viewport()?.prev();
  }

  protected async goNext(): Promise<void> {
    this.dismissTapHint();
    this.hideHudIfAutoHideEnabled();
    await this.viewport()?.next();
  }

  private hideHudIfAutoHideEnabled(): void {
    if (!this.appPreferences.readerPreferences().autoHideHud) {
      return;
    }
    if (this.activeDrawer() !== null) {
      return;
    }
    if (this.hudVisible()) {
      this.hudVisible.set(false);
    }
  }

  protected toggleComicZoom(): void {
    const next: ComicZoomMode = this.comicZoom() === 'fit-page' ? 'fit-width' : 'fit-page';
    this.comicZoom.set(next);
  }

  protected toggleLayoutMode(): void {
    const next: ReaderLayoutMode = this.layoutMode() === 'paginated' ? 'scrolled' : 'paginated';
    this.appPreferences.updateReaderPreferences({ layout: next });
  }

  protected toggleColumnSpread(): void {
    const next: ReaderColumnSpread = this.columnSpread() === 2 ? 1 : 2;
    this.columnSpread.set(next);
  }

  protected onColumnSpreadSelected(cols: ReaderColumnSpread): void {
    this.columnSpread.set(cols);
  }

  protected async toggleCurrentBookmark(): Promise<void> {
    const activeBook = this.book();
    const loc = this.location();
    if (!activeBook?.ebook || !loc.cfi) {
      return;
    }

    const latestBook = (await this.booksService.getById(activeBook.id)) ?? activeBook;
    if (!latestBook.ebook) {
      return;
    }

    const nextBookmarks = toggleBookmarkForLocation(
      latestBook.ebook.bookmarks ?? [],
      loc,
      latestBook.title
    );

    const updatedBook: Book = {
      ...latestBook,
      ebook: {
        ...latestBook.ebook,
        bookmarks: nextBookmarks,
      },
    };
    await this.booksService.update(latestBook.id, updatedBook);
    if (this.book()?.id === latestBook.id) {
      this.book.set(updatedBook);
    }
  }

  protected async jumpToBookmark(cfi: string): Promise<void> {
    await this.viewport()?.goTo(cfi);
    this.closeDrawer();
  }

  protected async deleteBookmark(id: string): Promise<void> {
    const activeBook = this.book();
    if (!activeBook?.ebook) {
      return;
    }

    const latestBook = (await this.booksService.getById(activeBook.id)) ?? activeBook;
    if (!latestBook.ebook) {
      return;
    }

    const nextBookmarks = removeBookmarkById(latestBook.ebook.bookmarks ?? [], id);
    if (!nextBookmarks) {
      return;
    }

    const updatedBook: Book = {
      ...latestBook,
      ebook: {
        ...latestBook.ebook,
        bookmarks: nextBookmarks,
      },
    };
    await this.booksService.update(latestBook.id, updatedBook);
    if (this.book()?.id === latestBook.id) {
      this.book.set(updatedBook);
    }
  }

  protected async toggleFullscreen(): Promise<void> {
    const doc = this.document;
    if (!doc) {
      return;
    }
    try {
      if (doc.fullscreenElement) {
        await doc.exitFullscreen?.();
      } else {
        await doc.documentElement?.requestFullscreen?.();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  }

  protected onFullscreenChange(): void {
    this.isFullscreen.set(Boolean(this.document?.fullscreenElement));
  }

  protected async backToLibrary(): Promise<void> {
    if (this.pendingProgress || this.sessionTracker.isTracking()) {
      await this.finalizeCurrentSession();
    }
    if (this.document?.fullscreenElement) {
      void this.document.exitFullscreen?.().catch(() => undefined);
    }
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
      const now = new Date().toISOString();
      const { record, summary } = buildEbookAttachment(
        currentBook.id,
        event.file,
        event.extracted,
        now
      );
      await this.ebookStorage.saveFile(record);

      const merged = applyEbookMetadataMergePlan(
        currentBook,
        event.plan,
        event.selectedFields,
        event.extracted
      );

      await this.booksService.update(currentBook.id, {
        ...currentBook,
        ...merged,
        ebook: summary,
        updatedAt: now,
      });

      await this.loadReaderContext(currentBook.id);
    } finally {
      this.isAttaching.set(false);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    this.sessionTracker.recordInteraction();
    this.dismissTapHint();
    handleReaderKeydown(event, {
      isBlocked: this.isAttachModalOpen() || Boolean(this.errorState()),
      activeDrawer: this.activeDrawer(),
      hudVisible: this.hudVisible(),
      closeDrawer: () => this.closeDrawer(),
      hideHud: () => this.hudVisible.set(false),
      openSearchDrawer: () => {
        this.hudVisible.set(true);
        this.activeDrawer.set('search');
      },
      toggleHud: () => this.toggleHud(),
      toggleDrawer: (drawer) => this.toggleDrawer(drawer),
      toggleFullscreen: () => void this.toggleFullscreen(),
      goNext: () => void this.goNext(),
      goPrev: () => void this.goPrev(),
    });
  }
}
