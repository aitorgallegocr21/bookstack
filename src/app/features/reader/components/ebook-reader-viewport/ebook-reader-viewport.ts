import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type {
  FoliateExcerpt,
  FoliateLoadDetail,
  FoliateRelocateDetail,
  FoliateTocItem,
  FoliateViewElement,
} from 'foliate-js/view.js';
import { I18nService } from '../../../../core/i18n/i18n.service';
import {
  DEFAULT_EBOOK_READER_PREFERENCES,
  EbookReaderPreferences,
} from '../../../../core/models/app-preferences.model';
import {
  ComicZoomMode,
  ReaderColumnSpread,
  ReaderLayoutMode,
  ReaderLoadError,
  ReaderLocationState,
  ReaderSearchMatch,
  ReaderTextSelection,
  ReaderTocItem,
} from '../../models/reader.model';
import {
  bindIframeDocumentEvents,
  isReaderLayoutScrolled,
} from '../../utils/reader-iframe-gestures.utils';
import { attachEbookSanitizer } from '../../utils/foliate-sanitizer.utils';
import { buildReaderDocumentCss } from '../../utils/reader-stylesheet.utils';
import { clampSelectionAnchorRect, resolveReaderTapZone } from '../../utils/reader-tap-zone.utils';

@Component({
  selector: 'app-ebook-reader-viewport',
  standalone: true,
  templateUrl: './ebook-reader-viewport.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative block h-full w-full overflow-hidden',
  },
})
export class EbookReaderViewportComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  private readonly viewportHost = viewChild<ElementRef<HTMLElement>>('viewportHost');

  readonly file = input<File | Blob | null>(null);
  readonly fileName = input<string>('book.epub');
  readonly initialLocation = input<string | null>(null);
  readonly initialFraction = input<number | null>(null);
  readonly comicZoom = input<ComicZoomMode>('fit-page');
  readonly layoutMode = input<ReaderLayoutMode>('paginated');
  readonly maxColumnCount = input<ReaderColumnSpread>(2);
  readonly reducedMotion = input<boolean>(false);
  readonly readerPreferences = input<EbookReaderPreferences>(DEFAULT_EBOOK_READER_PREFERENCES);
  readonly appIsDark = input<boolean>(false);

  readonly locationChanged = output<ReaderLocationState>();
  readonly tocLoaded = output<ReaderTocItem[]>();
  readonly loadFailed = output<ReaderLoadError>();
  readonly readyChanged = output<boolean>();
  readonly centerTapped = output<void>();
  readonly pageTurned = output<void>();
  readonly userScrolled = output<void>();
  readonly iframeKeyDown = output<KeyboardEvent>();
  readonly textSelectionChanged = output<ReaderTextSelection | null>();

  readonly isReady = signal<boolean>(false);
  readonly isFixedLayout = signal<boolean>(false);
  readonly location = signal<ReaderLocationState>({ fraction: 0 });
  readonly toc = signal<ReaderTocItem[]>([]);
  readonly error = signal<ReaderLoadError | null>(null);

  private viewElement: FoliateViewElement | null = null;
  private relocateHandler: ((event: Event) => void) | null = null;
  private loadHandler: ((event: Event) => void) | null = null;
  private readonly docCleanups = new Map<Document, () => void>();
  private readonly docSectionIndex = new Map<Document, number>();
  private hasEmittedSelection = false;
  private lastSwipeAt = 0;
  private loadSequence = 0;

  constructor() {
    effect(() => {
      const currentFile = this.file();
      const currentName = this.fileName();
      const hostEl = this.viewportHost()?.nativeElement;
      if (!hostEl) {
        return;
      }

      if (!currentFile) {
        this.teardownView();
        return;
      }

      void this.mountBook(currentFile, currentName, hostEl);
    });

    effect(() => {
      const zoom = this.comicZoom();
      if (this.isFixedLayout() && this.viewElement?.renderer) {
        this.viewElement.renderer.setAttribute('zoom', zoom);
      }
    });

    effect(() => {
      const mode = this.layoutMode();
      const cols = this.maxColumnCount();
      const reduceMotion = this.reducedMotion();
      const prefs = this.readerPreferences();
      const appIsDark = this.appIsDark();
      if (this.isReady() && !this.isFixedLayout()) {
        this.applyLayoutAttributes(mode, cols, reduceMotion);
        this.applyReaderTypography(prefs, appIsDark, reduceMotion);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.loadSequence++;
      this.teardownView(false);
    });
  }

  async next(): Promise<void> {
    await this.viewElement?.next();
  }

  async prev(): Promise<void> {
    await this.viewElement?.prev();
  }

  async goLeft(): Promise<void> {
    await this.viewElement?.goLeft();
  }

  async goRight(): Promise<void> {
    await this.viewElement?.goRight();
  }

  async goTo(target: string | number | { fraction: number }): Promise<void> {
    await this.viewElement?.goTo(target);
  }

  async goToFraction(fraction: number): Promise<void> {
    const clamped = Math.max(0, Math.min(1, fraction));
    await this.viewElement?.goToFraction(clamped);
  }

  async search(query: string): Promise<ReaderSearchMatch[]> {
    const matches: ReaderSearchMatch[] = [];
    for await (const batch of this.searchStream(query)) {
      matches.push(...batch);
    }
    return matches;
  }

  async *searchStream(query: string, signal?: AbortSignal): AsyncGenerator<ReaderSearchMatch[]> {
    const view = this.viewElement;
    const trimmed = query.trim();
    if (!view || !trimmed) {
      view?.clearSearch();
      return;
    }

    for await (const item of view.search({ query: trimmed })) {
      if (signal?.aborted) {
        break;
      }
      if (item === 'done') {
        break;
      }
      const batch: ReaderSearchMatch[] = [];
      if (item.subitems?.length) {
        for (const sub of item.subitems) {
          batch.push({
            cfi: sub.cfi,
            excerpt: this.formatExcerpt(sub.excerpt),
            ...(item.label ? { chapterLabel: item.label } : {}),
          });
        }
      } else if (item.cfi && item.excerpt) {
        batch.push({
          cfi: item.cfi,
          excerpt: this.formatExcerpt(item.excerpt),
        });
      }
      if (batch.length > 0) {
        yield batch;
      }
    }
  }

  clearSearch(): void {
    this.viewElement?.clearSearch();
  }

  setComicZoom(mode: ComicZoomMode): void {
    if (this.isFixedLayout() && this.viewElement?.renderer) {
      this.viewElement.renderer.setAttribute('zoom', mode);
    }
  }

  private async mountBook(rawFile: File | Blob, name: string, hostEl: HTMLElement): Promise<void> {
    const seq = ++this.loadSequence;
    this.teardownView();
    this.error.set(null);

    try {
      const { makeBook } = await import('foliate-js/view.js');
      if (seq !== this.loadSequence) {
        return;
      }

      const normalizedFile =
        rawFile instanceof File
          ? rawFile
          : new File([rawFile], name || 'book.epub', {
              type: rawFile.type || 'application/octet-stream',
            });

      const view = document.createElement('foliate-view') as FoliateViewElement;
      view.style.display = 'block';
      view.style.width = '100%';
      view.style.height = '100%';

      let isBootstrapping = true;
      let lastBootstrapLocation: ReaderLocationState | null = null;

      const onRelocate = (event: Event): void => {
        const detail = (event as CustomEvent<FoliateRelocateDetail>).detail;
        if (!detail) {
          return;
        }
        const nextState: ReaderLocationState = {
          fraction:
            typeof detail.fraction === 'number' && Number.isFinite(detail.fraction)
              ? Math.max(0, Math.min(1, detail.fraction))
              : 0,
          ...(detail.cfi ? { cfi: detail.cfi } : {}),
          ...(detail.tocItem?.label ? { chapterLabel: detail.tocItem.label } : {}),
          ...(detail.tocItem?.href ? { chapterHref: detail.tocItem.href } : {}),
          ...(detail.pageItem?.label ? { pageLabel: detail.pageItem.label } : {}),
          ...(typeof detail.section?.current === 'number'
            ? { sectionIndex: detail.section.current }
            : {}),
        };
        this.location.set(nextState);
        if (isBootstrapping) {
          lastBootstrapLocation = nextState;
          return;
        }
        this.locationChanged.emit(nextState);
        this.emitSelectionCleared();
      };

      const onLoad = (event: Event): void => {
        const detail = (event as CustomEvent<FoliateLoadDetail>).detail;
        if (detail?.doc) {
          if (typeof detail.index === 'number') {
            this.docSectionIndex.set(detail.doc, detail.index);
          }
          this.bindIframeDocumentEvents(detail.doc);
        }
      };

      view.addEventListener('relocate', onRelocate);
      view.addEventListener('load', onLoad);
      hostEl.replaceChildren(view);

      this.viewElement = view;
      this.relocateHandler = onRelocate;
      this.loadHandler = onLoad;

      const book = typeof makeBook === 'function' ? await makeBook(normalizedFile) : null;
      if (seq !== this.loadSequence) {
        book?.destroy?.();
        return;
      }
      if (book) {
        attachEbookSanitizer(book);
        await view.open(book);
      } else {
        await view.open(normalizedFile);
      }
      if (seq !== this.loadSequence) {
        this.teardownView();
        return;
      }

      const fixed = Boolean(view.isFixedLayout);
      this.isFixedLayout.set(fixed);
      if (fixed && view.renderer) {
        view.renderer.setAttribute(
          'zoom',
          untracked(() => this.comicZoom())
        );
      }

      const normalizedToc = this.mapTocItems(view.book?.toc ?? []);
      this.toc.set(normalizedToc);
      this.tocLoaded.emit(normalizedToc);

      const startLocation = untracked(() => this.initialLocation());
      const startFraction = untracked(() => this.initialFraction());
      await view.init({
        ...(startLocation ? { lastLocation: startLocation } : { showTextStart: true }),
      });

      if (seq !== this.loadSequence) {
        this.teardownView();
        return;
      }

      if (
        !startLocation &&
        typeof startFraction === 'number' &&
        Number.isFinite(startFraction) &&
        startFraction > 0 &&
        typeof view.goToFraction === 'function'
      ) {
        await view.goToFraction(Math.max(0, Math.min(1, startFraction)));
        if (seq !== this.loadSequence) {
          this.teardownView();
          return;
        }
      }

      isBootstrapping = false;
      if (lastBootstrapLocation) {
        this.locationChanged.emit(lastBootstrapLocation);
      }

      this.isReady.set(true);
      this.readyChanged.emit(true);
    } catch (err: unknown) {
      if (seq !== this.loadSequence) {
        return;
      }
      this.teardownView();
      const message = err instanceof Error ? err.message : 'Failed to render eBook.';
      const code = /drm/i.test(message)
        ? 'DRM_PROTECTED'
        : /unsupported/i.test(message)
          ? 'UNSUPPORTED_FORMAT'
          : 'RENDER_FAILED';
      const loadError: ReaderLoadError = { code, message };
      this.error.set(loadError);
      this.loadFailed.emit(loadError);
    }
  }

  private teardownView(emitReady = true): void {
    for (const cleanup of this.docCleanups.values()) {
      cleanup();
    }
    this.docCleanups.clear();
    this.docSectionIndex.clear();
    this.emitSelectionCleared();

    const view = this.viewElement;
    if (view) {
      if (this.relocateHandler) {
        view.removeEventListener('relocate', this.relocateHandler);
      }
      if (this.loadHandler) {
        view.removeEventListener('load', this.loadHandler);
      }

      const renderer = view.renderer as
        { destroy?: () => void; remove?: () => void } | null | undefined;

      try {
        view.close();
      } catch {
        // Ignore teardown errors from partially initialized views
      }
      try {
        renderer?.destroy?.();
      } catch {
        // Ignore renderer destroy errors if already torn down by view.close()
      }
      try {
        renderer?.remove?.();
      } catch {
        // Ignore renderer DOM removal errors
      }
      for (const root of [view, view.shadowRoot]) {
        if (!root) {
          continue;
        }
        for (const iframe of Array.from(root.querySelectorAll('iframe'))) {
          iframe.src = 'about:blank';
          iframe.remove();
        }
      }
      try {
        view.book?.destroy?.();
      } catch {
        // Ignore book cleanup errors
      }
      view.replaceChildren?.();
      view.remove();
    }

    this.viewportHost()?.nativeElement?.replaceChildren?.();
    this.viewElement = null;
    this.relocateHandler = null;
    this.loadHandler = null;
    this.isReady.set(false);
    this.isFixedLayout.set(false);
    if (emitReady) {
      this.readyChanged.emit(false);
    }
  }

  private mapTocItems(items: FoliateTocItem[]): ReaderTocItem[] {
    return items
      .filter((item): item is FoliateTocItem & { href: string } => Boolean(item.href))
      .map((item) => ({
        label: item.label?.trim() || item.href,
        href: item.href,
        ...(item.subitems?.length ? { subitems: this.mapTocItems(item.subitems) } : {}),
      }));
  }

  private applyReaderTypography(
    prefs: EbookReaderPreferences,
    appIsDark: boolean,
    reducedMotion: boolean
  ): void {
    const renderer = this.viewElement?.renderer;
    if (!renderer) {
      return;
    }
    renderer.setAttribute('margin', `${Math.max(24, prefs.marginPx)}px`);
    if (typeof renderer.setStyles === 'function') {
      renderer.setStyles(buildReaderDocumentCss(prefs, { appIsDark, reducedMotion }));
    }
  }

  private applyLayoutAttributes(
    mode: ReaderLayoutMode,
    maxCols: ReaderColumnSpread,
    reduceMotion: boolean
  ): void {
    const renderer = this.viewElement?.renderer;
    if (!renderer) {
      return;
    }
    renderer.setAttribute('flow', mode === 'scrolled' ? 'scrolled' : 'paginated');
    renderer.setAttribute('max-column-count', String(maxCols));
    if (reduceMotion || mode === 'scrolled') {
      renderer.removeAttribute('animated');
    } else {
      renderer.setAttribute('animated', '');
    }
  }

  private bindIframeDocumentEvents(doc: Document): void {
    this.evictDetachedDocCleanups(doc);

    const cleanup = bindIframeDocumentEvents(doc, {
      isScrolledMode: () => isReaderLayoutScrolled(this.layoutMode()),
      isFixedLayout: () => this.isFixedLayout(),
      getViewportHost: () => this.viewportHost()?.nativeElement,
      onIframeKeyDown: (event) => this.iframeKeyDown.emit(event),
      onPageTurn: (direction) => {
        this.pageTurned.emit();
        void (direction === 'next' ? this.next() : this.prev());
      },
      onCenterTap: () => this.centerTapped.emit(),
      onUserScroll: () => {
        this.emitSelectionCleared();
        this.userScrolled.emit();
      },
      onTapAtPoint: (clientX, iframeLeft) => this.handleTapAtPoint(clientX, iframeLeft),
      onSelectionCaptured: (selectedDoc) => this.captureIframeSelection(selectedDoc),
      onSelectionCleared: () => this.emitSelectionCleared(),
    });

    this.docCleanups.set(doc, cleanup);
  }

  clearSelection(): void {
    for (const trackedDoc of this.docCleanups.keys()) {
      try {
        trackedDoc.getSelection()?.removeAllRanges();
      } catch {
        // Ignore detached iframe selection errors
      }
    }
    this.emitSelectionCleared();
  }

  private emitSelectionCleared(): void {
    if (!this.hasEmittedSelection) {
      return;
    }
    this.hasEmittedSelection = false;
    this.textSelectionChanged.emit(null);
  }

  private captureIframeSelection(doc: Document): void {
    const selection = doc.getSelection();
    const text = selection?.toString().trim() ?? '';
    if (!selection || selection.rangeCount === 0 || !text) {
      this.emitSelectionCleared();
      return;
    }

    const range = selection.getRangeAt(0);
    let rangeRect = range.getBoundingClientRect();
    if (rangeRect.width === 0 && rangeRect.height === 0) {
      const firstClientRect = range.getClientRects()[0];
      if (firstClientRect) {
        rangeRect = firstClientRect;
      }
    }

    const iframeRect = doc.defaultView?.frameElement?.getBoundingClientRect();
    const offsetLeft = iframeRect ? iframeRect.left : 0;
    const offsetTop = iframeRect ? iframeRect.top : 0;

    const hostEl = this.viewportHost()?.nativeElement;
    const viewportWidth =
      typeof window !== 'undefined' && window.innerWidth > 0
        ? window.innerWidth
        : hostEl?.clientWidth || 360;
    const viewportHeight =
      typeof window !== 'undefined' && window.innerHeight > 0
        ? window.innerHeight
        : hostEl?.clientHeight || 640;

    const anchorRect = clampSelectionAnchorRect(
      {
        top: offsetTop + rangeRect.top,
        left: offsetLeft + rangeRect.left,
        width: rangeRect.width,
        height: rangeRect.height,
      },
      { width: viewportWidth, height: viewportHeight }
    );

    const currentLocation = this.location();
    let resolvedCfi = currentLocation.cfi;
    const sectionIndex = this.docSectionIndex.get(doc);
    if (typeof sectionIndex === 'number' && typeof this.viewElement?.getCFI === 'function') {
      try {
        const rangeCfi = this.viewElement.getCFI(sectionIndex, range);
        if (rangeCfi) {
          resolvedCfi = rangeCfi;
        }
      } catch {
        // Fall back to current reader location CFI
      }
    }

    this.hasEmittedSelection = true;
    this.textSelectionChanged.emit({
      text,
      ...(resolvedCfi ? { cfi: resolvedCfi } : {}),
      ...(currentLocation.chapterLabel ? { chapterLabel: currentLocation.chapterLabel } : {}),
      progressFraction: currentLocation.fraction,
      anchorRect,
    });
  }

  private evictDetachedDocCleanups(incomingDoc: Document): void {
    const renderer = this.viewElement?.renderer as
      { getContents?: () => Array<{ doc?: Document | null }> } | null | undefined;
    const contents = typeof renderer?.getContents === 'function' ? renderer.getContents() : null;
    const activeDocs =
      Array.isArray(contents) && contents.length > 0
        ? new Set(contents.map((item) => item?.doc).filter((d): d is Document => Boolean(d)))
        : null;

    for (const [trackedDoc, cleanup] of this.docCleanups.entries()) {
      const isDetached =
        trackedDoc === incomingDoc ||
        (activeDocs ? !activeDocs.has(trackedDoc) : trackedDoc.defaultView === null);
      if (isDetached) {
        cleanup();
        this.docCleanups.delete(trackedDoc);
        this.docSectionIndex.delete(trackedDoc);
      }
    }
  }

  protected onHostClick(event: MouseEvent): void {
    if (Date.now() - this.lastSwipeAt < 350) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button, input, textarea, select, [role="button"]')) {
      return;
    }
    this.handleTapAtPoint(event.clientX, null);
  }

  private handleTapAtPoint(clientX: number, iframeLeft: number | null): void {
    const hostEl = this.viewportHost()?.nativeElement;
    if (!hostEl) {
      return;
    }
    const hostRect = hostEl.getBoundingClientRect();
    const zone = resolveReaderTapZone({
      clientX,
      viewportLeft: hostRect.left,
      viewportWidth: hostRect.width || hostEl.clientWidth || 1,
      iframeLeft,
      layoutMode: this.layoutMode(),
      isFixedLayout: this.isFixedLayout(),
    });
    if (zone === 'prev') {
      this.pageTurned.emit();
      void this.prev();
    } else if (zone === 'next') {
      this.pageTurned.emit();
      void this.next();
    } else {
      this.centerTapped.emit();
    }
  }

  private formatExcerpt(raw: string | FoliateExcerpt): string {
    if (typeof raw === 'string') {
      return raw.trim();
    }
    return `${raw.pre ?? ''}${raw.match ?? ''}${raw.post ?? ''}`.trim();
  }
}
