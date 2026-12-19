import { Injectable, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { UiStateService } from '@core/services/ui-state.service';
import { formatLocalizedDate } from '@core/utils/date-formatter';
import { Book, BookStatus } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import {
  SeriesOptionLike,
  buildBulkGenreUpdates,
  buildBulkSagaUpdates,
  buildBulkShelfUpdates,
  buildBulkStatusUpdates,
} from '../utils/books-bulk.utils';

/**
 * Component-scoped helper handling confirmation dialogs and bulk mutations for BooksPage.
 */
@Injectable()
export class BooksPageActionsService {
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly uiState = inject(UiStateService);
  private readonly i18n = inject(I18nService);

  async deleteBook(bookId: string): Promise<void> {
    const book = this.booksService.books().find((b) => b.id === bookId);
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

  async deleteReadingLog(logId: string): Promise<void> {
    const log = this.readingLogService.readingLogs().find((l) => l.id === logId);
    const parentBook = log ? this.booksService.books().find((b) => b.id === log.bookId) : undefined;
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

  async applyBulkStatus(selectedIds: ReadonlySet<string>, status: BookStatus): Promise<void> {
    await this.persistBulkUpdate(
      buildBulkStatusUpdates(this.booksService.books(), selectedIds, status)
    );
  }

  async applyBulkGenre(selectedIds: ReadonlySet<string>, rawGenre: string): Promise<void> {
    await this.persistBulkUpdate(
      buildBulkGenreUpdates(this.booksService.books(), selectedIds, rawGenre)
    );
  }

  async applyBulkShelf(selectedIds: ReadonlySet<string>, rawShelf: string): Promise<void> {
    await this.persistBulkUpdate(
      buildBulkShelfUpdates(this.booksService.books(), selectedIds, rawShelf)
    );
  }

  async applyBulkSaga(
    selectedIds: ReadonlySet<string>,
    rawSeriesName: string | null,
    seriesOptions: readonly SeriesOptionLike[]
  ): Promise<void> {
    await this.persistBulkUpdate(
      buildBulkSagaUpdates(this.booksService.books(), selectedIds, rawSeriesName, seriesOptions)
    );
  }

  async deleteSelectedBooks(selectedIds: ReadonlySet<string>): Promise<boolean> {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) {
      return false;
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
      return false;
    }
    try {
      await this.booksService.removeMany(ids, { enableUndo: true });
      return true;
    } catch (error) {
      console.error('[BooksPage] Failed to bulk delete books:', error);
      return false;
    }
  }

  private async persistBulkUpdate(updatedBooks: Book[]): Promise<void> {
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
}
