import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  LucideArrowLeft,
  LucideBookmark,
  LucideChevronLeft,
  LucideChevronRight,
  LucideColumns2,
  LucideDynamicIcon,
  LucideEyeOff,
  LucideList,
  LucideMaximize,
  LucideMaximize2,
  LucideMenu,
  LucideMinimize,
  LucideRedo2,
  LucideScrollText,
  LucideSearch,
  LucideType,
  LucideUndo2,
} from '../../../../core/icons/lucide-icons';
import { DEFAULT_READING_SPEED_WPM } from '../../../../core/models/app-preferences.model';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { estimateReadingMinutesFromPages } from '@shared/utils/reading-speed.utils';
import { EbookPageAnchor } from '@domain/books/models/ebook.model';
import {
  ComicZoomMode,
  ReaderColumnSpread,
  ReaderDrawerTab,
  ReaderLayoutMode,
  ReaderTocItem,
} from '../../models/reader.model';
import { projectFractionWithAnchors } from '../../utils/reader-progress.utils';

@Component({
  selector: 'app-reader-hud',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reader-hud.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) .reader-hud-bar,
      :host-context(html[data-reduced-motion='reduce']) .reader-floating-toggle,
      :host-context(html[data-reduced-motion='reduce']) .reader-minimal-progress {
        transition: none !important;
      }
    `,
  ],
})
export class ReaderHudComponent {
  protected readonly i18n = inject(I18nService);

  readonly visible = input<boolean>(true);
  readonly bookTitle = input<string>('');
  readonly chapterLabel = input<string | undefined>(undefined);
  readonly fraction = input<number>(0);
  readonly totalPages = input<number>(0);
  readonly pageAnchors = input<readonly EbookPageAnchor[]>([]);
  readonly pagesPerHour = input<number>(0);
  readonly readingSpeedWpm = input<number>(DEFAULT_READING_SPEED_WPM);
  readonly isFixedLayout = input<boolean>(false);
  readonly isReady = input<boolean>(false);
  readonly comicZoom = input<ComicZoomMode>('fit-page');
  readonly layoutMode = input<ReaderLayoutMode>('paginated');
  readonly columnSpread = input<ReaderColumnSpread>(2);
  readonly activeDrawer = input<ReaderDrawerTab | null>(null);
  readonly isFullscreen = input<boolean>(false);
  readonly supportsFullscreen = input<boolean>(false);
  readonly toc = input<ReaderTocItem[]>([]);
  readonly canUndo = input<boolean>(false);
  readonly canRedo = input<boolean>(false);
  readonly lastUndoLabel = input<string | null>(null);
  readonly lastRedoLabel = input<string | null>(null);

  readonly backClicked = output<void>();
  readonly hudToggleRequested = output<void>();
  readonly drawerToggled = output<ReaderDrawerTab>();
  readonly fullscreenToggled = output<void>();
  readonly comicZoomToggled = output<void>();
  readonly layoutModeToggled = output<void>();
  readonly columnSpreadToggled = output<void>();
  readonly prevClicked = output<void>();
  readonly nextClicked = output<void>();
  readonly scrubCommitted = output<number>();
  readonly undoClicked = output<void>();
  readonly redoClicked = output<void>();

  protected readonly ArrowLeft = LucideArrowLeft;
  protected readonly Bookmark = LucideBookmark;
  protected readonly ChevronLeft = LucideChevronLeft;
  protected readonly ChevronRight = LucideChevronRight;
  protected readonly Columns2 = LucideColumns2;
  protected readonly EyeOff = LucideEyeOff;
  protected readonly List = LucideList;
  protected readonly Maximize = LucideMaximize;
  protected readonly Maximize2 = LucideMaximize2;
  protected readonly Menu = LucideMenu;
  protected readonly Minimize = LucideMinimize;
  protected readonly Redo2 = LucideRedo2;
  protected readonly ScrollText = LucideScrollText;
  protected readonly Search = LucideSearch;
  protected readonly Type = LucideType;
  protected readonly Undo2 = LucideUndo2;

  protected readonly isScrubbing = signal<boolean>(false);
  protected readonly scrubDraftFraction = signal<number | null>(null);

  protected readonly activeFraction = computed<number>(() => {
    const draft = this.scrubDraftFraction();
    return draft !== null ? draft : Math.max(0, Math.min(1, this.fraction()));
  });

  protected readonly scrubberValue = computed<number>(() => {
    return Math.round(this.activeFraction() * 1000);
  });

  protected readonly progressPercent = computed<number>(() => {
    return Math.min(100, Math.max(0, Math.round(this.activeFraction() * 100)));
  });

  protected readonly projectedPageLabel = computed<string | null>(() => {
    const total = this.totalPages();
    if (!total || total <= 0) {
      return null;
    }
    const current = projectFractionWithAnchors(this.activeFraction(), total, this.pageAnchors());
    return this.i18n
      .t()
      .reader.pageProjection.replace('{current}', String(current))
      .replace('{total}', String(total));
  });

  protected readonly remainingTimeLabel = computed<string | null>(() => {
    const total = this.totalPages();
    const frac = this.activeFraction();
    if (!total || total <= 0 || frac >= 0.995) {
      return null;
    }
    const remainingPages = Math.max(0, total * (1 - frac));
    const minutes =
      this.pagesPerHour() > 0
        ? Math.round((remainingPages / this.pagesPerHour()) * 60)
        : estimateReadingMinutesFromPages(remainingPages, this.readingSpeedWpm());
    if (minutes < 1) {
      return this.i18n.t().reader.remainingLessThanMinute;
    }
    if (minutes < 60) {
      return this.i18n.t().reader.remainingMinutes.replace('{minutes}', String(minutes));
    }
    const hours = Math.floor(minutes / 60);
    const remMins = minutes % 60;
    return this.i18n
      .t()
      .reader.remainingHoursMinutes.replace('{hours}', String(hours))
      .replace('{minutes}', String(remMins));
  });

  protected readonly scrubPreviewChapter = computed<string>(() => {
    const flat = this.flattenToc(this.toc());
    if (flat.length === 0) {
      return this.chapterLabel() || this.i18n.t().reader.untitledChapter;
    }
    const index = Math.min(
      flat.length - 1,
      Math.max(0, Math.floor(this.activeFraction() * flat.length))
    );
    return flat[index]?.label || this.chapterLabel() || this.i18n.t().reader.untitledChapter;
  });

  protected onScrubInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const val = Number(inputEl.value);
    if (!Number.isFinite(val)) {
      return;
    }
    this.isScrubbing.set(true);
    this.scrubDraftFraction.set(Math.max(0, Math.min(1, val / 1000)));
  }

  protected onScrubCommit(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const val = Number(inputEl.value);
    const nextFraction = Number.isFinite(val) ? Math.max(0, Math.min(1, val / 1000)) : 0;
    this.isScrubbing.set(false);
    this.scrubDraftFraction.set(null);
    this.scrubCommitted.emit(nextFraction);
  }

  private flattenToc(items: ReaderTocItem[]): ReaderTocItem[] {
    const result: ReaderTocItem[] = [];
    for (const item of items) {
      result.push(item);
      if (item.subitems?.length) {
        result.push(...this.flattenToc(item.subitems));
      }
    }
    return result;
  }
}
