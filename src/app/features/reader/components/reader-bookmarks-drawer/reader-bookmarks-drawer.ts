import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  LucideBookmark,
  LucideBookmarkCheck,
  LucideDynamicIcon,
  LucideTrash2,
  LucideX,
} from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { getDateTimeFormatter } from '../../../../core/utils/date-formatter';
import { EbookBookmark } from '../../../books/models/ebook.model';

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
  readonly bookmarks = input<readonly EbookBookmark[]>([]);
  readonly currentCfi = input<string | null>(null);
  readonly canBookmarkCurrent = input<boolean>(false);

  readonly closed = output<void>();
  readonly toggleCurrentRequested = output<void>();
  readonly bookmarkSelected = output<string>();
  readonly bookmarkDeleted = output<string>();

  protected readonly Bookmark = LucideBookmark;
  protected readonly BookmarkCheck = LucideBookmarkCheck;
  protected readonly Trash2 = LucideTrash2;
  protected readonly CloseIcon = LucideX;

  protected readonly isCurrentBookmarked = computed(() => {
    const cfi = this.currentCfi();
    if (!cfi) {
      return false;
    }
    return this.bookmarks().some((item) => item.cfi === cfi);
  });

  protected readonly sortedBookmarks = computed(() =>
    [...this.bookmarks()].sort((a, b) =>
      b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0
    )
  );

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
