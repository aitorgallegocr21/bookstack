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
  LucideBookmark,
  LucideBookmarkCheck,
  LucideDynamicIcon,
  LucideQuote,
  LucideScrollText,
  LucideTrash2,
  LucideX,
} from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { getDateTimeFormatter } from '../../../../core/utils/date-formatter';
import {
  ReadingAnnotation,
  ReadingAnnotationType,
} from '@domain/books/models/reading-annotation.model';

export interface QuickReaderAnnotationEvent {
  type: 'quote' | 'note';
  content: string;
}

@Component({
  selector: 'app-reader-bookmarks-drawer',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reader-bookmarks-drawer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) .reader-drawer-panel {
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .reader-drawer-panel {
          transition: none !important;
        }
      }
    `,
  ],
})
export class ReaderBookmarksDrawerComponent {
  protected readonly i18n = inject(I18nService);

  readonly isOpen = input<boolean>(false);
  readonly annotations = input<readonly ReadingAnnotation[]>([]);
  readonly currentCfi = input<string | null>(null);
  readonly canBookmarkCurrent = input<boolean>(false);

  readonly closed = output<void>();
  readonly toggleCurrentRequested = output<void>();
  readonly bookmarkSelected = output<string>();
  readonly bookmarkDeleted = output<string>();
  readonly quickAnnotationAdded = output<QuickReaderAnnotationEvent>();

  protected readonly Bookmark = LucideBookmark;
  protected readonly BookmarkCheck = LucideBookmarkCheck;
  protected readonly QuoteIcon = LucideQuote;
  protected readonly NoteIcon = LucideScrollText;
  protected readonly Trash2 = LucideTrash2;
  protected readonly CloseIcon = LucideX;

  protected readonly activeTab = signal<ReadingAnnotationType>('bookmark');
  protected readonly quickType = signal<'quote' | 'note'>('quote');
  protected readonly quickContent = signal<string>('');

  protected readonly isCurrentBookmarked = computed(() => {
    const cfi = this.currentCfi();
    if (!cfi) {
      return false;
    }
    return this.annotations().some((item) => item.type === 'bookmark' && item.cfi === cfi);
  });

  protected readonly counts = computed(() => {
    const list = this.annotations();
    let bookmark = 0;
    let quote = 0;
    let note = 0;
    for (const item of list) {
      if (item.type === 'bookmark') bookmark += 1;
      else if (item.type === 'quote') quote += 1;
      else if (item.type === 'note') note += 1;
    }
    return { total: list.length, bookmark, quote, note };
  });

  protected readonly sortedActiveAnnotations = computed(() => {
    const tab = this.activeTab();
    return this.annotations()
      .filter((item) => item.type === tab)
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0));
  });

  protected setTab(tab: ReadingAnnotationType): void {
    this.activeTab.set(tab);
  }

  protected submitQuickAnnotation(): void {
    const content = this.quickContent().trim();
    if (!content) {
      return;
    }
    const type = this.quickType();
    this.quickAnnotationAdded.emit({ type, content });
    this.quickContent.set('');
    this.activeTab.set(type);
  }

  protected formatProgress(fraction?: number): string {
    if (typeof fraction !== 'number' || !Number.isFinite(fraction)) {
      return '—';
    }
    return `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
  }

  protected formatTimestamp(iso: string): string {
    const parsed = Date.parse(iso);
    if (!Number.isFinite(parsed)) {
      return iso;
    }
    try {
      return getDateTimeFormatter(this.i18n.locale(), {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(parsed);
    } catch {
      return iso;
    }
  }
}
