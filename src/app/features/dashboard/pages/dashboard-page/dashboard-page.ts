import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import {
  formatLocalIsoDate,
  formatLocalizedMonth,
  formatShortMonth,
  getCurrentLocalDateTime,
} from '../../../../core/utils/date-formatter';
import { BOOK_STATUS_CONFIG, Book, ReadingGoals } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ReadingStatsService } from '@domain/books/services/reading-stats.service';
import { CurrentlyReadingHeroComponent } from '../../components/currently-reading-hero/currently-reading-hero';
import {
  QuoteRecallWidgetComponent,
  RecallEntry,
} from '../../components/quote-recall-widget/quote-recall-widget';
import { ReadingStreakWidgetComponent } from '../../components/reading-streak-widget/reading-streak-widget';
import { AnnualGoalCardComponent } from '../../components/annual-goal-card/annual-goal-card';
import { RecentActivityFeedComponent } from '../../components/recent-activity-feed/recent-activity-feed';
import { ReadingLogEditorComponent } from '@features/books/components/modals/reading-log-editor/reading-log-editor';
import { BookDetailModalComponent } from '@features/books/components/modals/book-detail-modal/book-detail-modal';
import { BookEditModalComponent } from '@features/books/components/modals/book-edit-modal/book-edit-modal';
import { QuoteCardPreviewModalComponent } from '@features/books/components/modals/quote-card-preview-modal/quote-card-preview-modal';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CurrentlyReadingHeroComponent,
    QuoteRecallWidgetComponent,
    ReadingStreakWidgetComponent,
    AnnualGoalCardComponent,
    RecentActivityFeedComponent,
    ReadingLogEditorComponent,
    BookDetailModalComponent,
    BookEditModalComponent,
    QuoteCardPreviewModalComponent,
  ],
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly router = inject(Router);
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly readingStatsService = inject(ReadingStatsService);
  private readonly readingAnnotationsService = inject(ReadingAnnotationsService);
  private readonly appPreferences = inject(AppPreferencesService);
  protected readonly i18n = inject(I18nService);

  protected readonly stats = this.readingStatsService.stats;
  protected readonly goals = this.readingStatsService.goals;
  protected readonly allBooks = this.booksService.books;
  protected readonly activeBooksCount = computed(
    () => this.allBooks().filter((book) => book.status !== 'discarded').length
  );
  protected readonly allLogs = this.readingLogService.readingLogs;
  protected readonly recallCandidates = this.readingAnnotationsService.recallCandidates;
  protected readonly showQuoteRecall = computed(
    () => this.appPreferences.showDashboardQuoteRecall() && this.recallCandidates().length > 0
  );
  protected readonly BOOK_STATUS_CONFIG = BOOK_STATUS_CONFIG;

  protected readonly selectedActiveBookId = signal<string | null>(null);
  protected readonly selectedBookForLog = signal<Book | null>(null);
  private readonly selectedBookForDetailId = signal<string | null>(null);
  protected readonly selectedBookForEditId = signal<string | null>(null);
  protected readonly selectedQuoteForExport = signal<RecallEntry | null>(null);

  constructor() {
    void this.readingAnnotationsService.ensureInitialized();
  }

  protected readonly selectedBookForDetail = computed<Book | null>(() => {
    const id = this.selectedBookForDetailId();
    if (!id) {
      return null;
    }
    return this.allBooks().find((b) => b.id === id) ?? null;
  });

  protected readonly activeReadingBooks = computed<Book[]>(() => {
    return this.allBooks()
      .filter((book) => book.status === 'reading')
      .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : b.updatedAt < a.updatedAt ? -1 : 0));
  });

  protected readonly primaryActiveBook = computed<Book | null>(() => {
    const active = this.activeReadingBooks();
    if (active.length === 0) {
      return null;
    }

    const selectedId = this.selectedActiveBookId();
    if (selectedId) {
      const found = active.find((b) => b.id === selectedId);
      if (found) {
        return found;
      }
    }

    return active[0];
  });

  protected readonly otherActiveBooks = computed<Book[]>(() => {
    const primary = this.primaryActiveBook();
    if (!primary) {
      return [];
    }
    return this.activeReadingBooks().filter((b) => b.id !== primary.id);
  });

  protected readonly pendingBooks = computed<Book[]>(() => {
    return this.allBooks().filter((book) => book.status === 'pending');
  });

  protected readonly recentMonthlyPages = computed(() => {
    return this.stats().monthlyPages.slice(-6);
  });

  protected readonly maxRecentMonthlyPages = computed(() => {
    const monthly = this.recentMonthlyPages();
    return monthly.length > 0 ? Math.max(...monthly.map((month) => month.pages), 1) : 1;
  });

  protected readonly recentMonthlyTotalPages = computed<number>(() => {
    return this.recentMonthlyPages().reduce((sum, month) => sum + month.pages, 0);
  });

  protected readonly recentMonthlyAveragePages = computed<number>(() => {
    const monthly = this.recentMonthlyPages();
    return monthly.length > 0 ? Math.round(this.recentMonthlyTotalPages() / monthly.length) : 0;
  });

  protected formatMonth(month: string): string {
    return formatLocalizedMonth(month, this.i18n.intlLocale());
  }

  protected formatShortMonth(month: string): string {
    return formatShortMonth(month, this.i18n.intlLocale());
  }

  protected async handlePageUpdate(event: { bookId: string; newPage: number }): Promise<void> {
    const book = this.allBooks().find((b) => b.id === event.bookId);
    if (!book) {
      return;
    }

    const delta = event.newPage - book.currentPage;
    if (delta > 0) {
      await this.readingLogService.add({
        id: crypto.randomUUID(),
        bookId: event.bookId,
        date: getCurrentLocalDateTime(),
        pagesRead: delta,
        createdAt: new Date().toISOString(),
      });
    } else if (delta < 0) {
      await this.booksService.update(event.bookId, {
        ...book,
        currentPage: event.newPage,
        status: event.newPage === 0 && book.status === 'reading' ? 'pending' : book.status,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  protected handleSelectActiveBook(book: Book): void {
    this.selectedActiveBookId.set(book.id);
  }

  protected async handleStartReading(book: Book): Promise<void> {
    const updated: Book = {
      ...book,
      status: 'reading',
      startDate: book.startDate || formatLocalIsoDate(),
      updatedAt: new Date().toISOString(),
    };
    await this.booksService.update(book.id, updated);
    this.selectedActiveBookId.set(book.id);
  }

  protected handleOpenCreateModal(): void {
    this.booksService.openCreateModal();
  }

  protected handleOpenFullLog(book: Book): void {
    this.selectedBookForLog.set(book);
  }

  protected handleReadBook(book: Book): void {
    void this.router.navigate(['/reader', book.id]);
  }

  protected handleOpenAnnotationInReader(event: { book: Book; cfi: string }): void {
    void this.router.navigate(['/reader', event.book.id], {
      queryParams: { cfi: event.cfi },
    });
  }

  protected handleExportQuoteCard(entry: RecallEntry): void {
    this.selectedQuoteForExport.set(entry);
  }

  protected handleCloseFullLog(): void {
    this.selectedBookForLog.set(null);
  }

  protected handleSelectBook(book: Book): void {
    this.selectedBookForDetailId.set(book.id);
  }

  protected handleCloseDetail(): void {
    this.selectedBookForDetailId.set(null);
  }

  protected handleEditRequestedFromDetail(bookId: string): void {
    this.handleCloseDetail();
    this.selectedBookForEditId.set(bookId);
  }

  protected handleCloseEdit(): void {
    this.selectedBookForEditId.set(null);
  }

  protected handleGoalsUpdated(newGoals: ReadingGoals): void {
    this.readingStatsService.saveGoals(newGoals);
  }
}
