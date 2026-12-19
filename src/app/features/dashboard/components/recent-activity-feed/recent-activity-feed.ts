import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { formatLocalizedDate } from '../../../../core/utils/date-formatter';
import { ResolveCoverPipe } from '../../../../shared/pipes/resolve-cover.pipe';
import { Book, ReadingLog } from '@domain/books/models/book.model';

export interface RecentSessionItem {
  log: ReadingLog;
  book?: Book;
  bookTitle: string;
  bookAuthor: string;
  coverUrl?: string;
  formattedDate: string;
}

@Component({
  selector: 'app-recent-activity-feed',
  standalone: true,
  imports: [ResolveCoverPipe],
  templateUrl: './recent-activity-feed.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class RecentActivityFeedComponent {
  protected readonly i18n = inject(I18nService);

  readonly logs = input.required<ReadingLog[]>();
  readonly books = input.required<Book[]>();

  readonly bookSelected = output<Book>();
  readonly logSelected = output<ReadingLog>();
  readonly viewAllRequested = output<void>();

  protected readonly recentSessions = computed<RecentSessionItem[]>(() => {
    const booksMap = new Map<string, Book>();
    for (const b of this.books()) {
      booksMap.set(b.id, b);
    }

    const sortedLogs = [...this.logs()]
      .filter((log) => log.pagesRead > 0)
      .sort((a, b) => {
        if (b.date !== a.date) {
          return b.date > a.date ? 1 : -1;
        }
        return b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0;
      })
      .slice(0, 5);

    return sortedLogs.map((log) => {
      const book = booksMap.get(log.bookId);
      return {
        log,
        book,
        bookTitle: book?.title || 'Libro desconocido',
        bookAuthor: book?.author || '',
        coverUrl: book?.coverUrl,
        formattedDate: formatLocalizedDate(log.date, true, this.i18n.intlLocale()),
      };
    });
  });

  protected onItemClick(item: RecentSessionItem): void {
    if (item.book) {
      this.bookSelected.emit(item.book);
    }
    this.logSelected.emit(item.log);
  }
}
