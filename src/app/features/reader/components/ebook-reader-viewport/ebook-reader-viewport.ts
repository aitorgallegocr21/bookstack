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
import type { FoliateRelocateDetail, FoliateTocItem, FoliateViewElement } from 'foliate-js/view.js';
import { I18nService } from '../../../../core/i18n/i18n.service';
import {
  ComicZoomMode,
  ReaderLoadError,
  ReaderLocationState,
  ReaderSearchMatch,
  ReaderStylePrefs,
  ReaderTocItem,
} from '../../models/reader.model';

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
  readonly comicZoom = input<ComicZoomMode>('fit-page');

  readonly locationChanged = output<ReaderLocationState>();
  readonly tocLoaded = output<ReaderTocItem[]>();
  readonly loadFailed = output<ReaderLoadError>();
  readonly readyChanged = output<boolean>();

  readonly isReady = signal<boolean>(false);
  readonly isFixedLayout = signal<boolean>(false);
  readonly location = signal<ReaderLocationState>({ fraction: 0 });
  readonly toc = signal<ReaderTocItem[]>([]);
  readonly error = signal<ReaderLoadError | null>(null);

  private viewElement: FoliateViewElement | null = null;
  private relocateHandler: ((event: Event) => void) | null = null;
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
    const view = this.viewElement;
    const trimmed = query.trim();
    if (!view || !trimmed) {
      view?.clearSearch();
      return [];
    }

    const matches: ReaderSearchMatch[] = [];
    for await (const item of view.search({ query: trimmed })) {
      if (item === 'done') {
        break;
      }
      if (item.subitems?.length) {
        for (const sub of item.subitems) {
          matches.push({
            cfi: sub.cfi,
            excerpt: sub.excerpt,
            ...(item.label ? { chapterLabel: item.label } : {}),
          });
        }
      } else if (item.cfi && item.excerpt) {
        matches.push({
          cfi: item.cfi,
          excerpt: item.excerpt,
        });
      }
    }
    return matches;
  }

  applyStyles(prefs: Partial<ReaderStylePrefs>): void {
    const renderer = this.viewElement?.renderer;
    if (!renderer) {
      return;
    }

    if (this.isFixedLayout()) {
      if (prefs.comicZoom) {
        renderer.setAttribute('zoom', prefs.comicZoom);
      }
      return;
    }

    if (prefs.layoutMode) {
      renderer.setAttribute('flow', prefs.layoutMode === 'scrolled' ? 'scrolled' : 'paginated');
    }
    if (prefs.marginPx !== undefined) {
      renderer.setAttribute('margin', `${prefs.marginPx}px`);
    }

    const css = this.buildReaderCss(prefs);
    if (css && typeof renderer.setStyles === 'function') {
      renderer.setStyles(css);
    }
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
      await import('foliate-js/view.js');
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
        this.locationChanged.emit(nextState);
      };

      view.addEventListener('relocate', onRelocate);
      hostEl.replaceChildren(view);

      this.viewElement = view;
      this.relocateHandler = onRelocate;

      await view.open(normalizedFile);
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
      await view.init({
        ...(startLocation ? { lastLocation: startLocation } : { showTextStart: true }),
      });

      if (seq !== this.loadSequence) {
        this.teardownView();
        return;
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
    const view = this.viewElement;
    if (view) {
      if (this.relocateHandler) {
        view.removeEventListener('relocate', this.relocateHandler);
      }
      try {
        view.close();
      } catch {
        // Ignore teardown errors from partially initialized views
      }
      try {
        view.book?.destroy?.();
      } catch {
        // Ignore book cleanup errors
      }
      view.remove();
    }

    this.viewElement = null;
    this.relocateHandler = null;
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

  private buildReaderCss(prefs: Partial<ReaderStylePrefs>): string {
    const rules: string[] = [];
    if (prefs.fontSizePx) {
      rules.push(`font-size: ${prefs.fontSizePx}px !important;`);
    }
    if (prefs.lineHeight) {
      rules.push(`line-height: ${prefs.lineHeight} !important;`);
    }
    if (prefs.fontFamily) {
      const familyMap: Record<ReaderStylePrefs['fontFamily'], string> = {
        serif: 'Georgia, "Times New Roman", serif',
        sans: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      };
      rules.push(`font-family: ${familyMap[prefs.fontFamily]} !important;`);
    }
    if (rules.length === 0) {
      return '';
    }
    return `body, p, div, li, blockquote { ${rules.join(' ')} }`;
  }
}
