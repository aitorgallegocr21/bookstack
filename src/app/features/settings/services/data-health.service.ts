import { computed, inject, Injectable } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { Book } from '../../books/models/book.model';
import { BooksService } from '../../books/services/books.service';
import { ReadingLogService } from '../../books/services/reading-log.service';
import {
  extractYearFromIsoPrefix,
  suggestCorrectedYear,
} from '../../books/utils/temporal-bounds.utils';
import { SeriesService } from '../../series/services/series.service';
import { normalizeSeriesKey } from '../../series/utils/series.utils';
import {
  DataHealthIssue,
  DataHealthIssueCategory,
  DataHealthReport,
} from '../models/data-health.model';
import {
  collectBookIssues,
  collectDuplicateBookIssues,
  collectFragmentedSagaIssues,
  collectReadingLogIssues,
  computeHealthScore,
  interpolateHealthTemplate,
  replaceIsoYearPrefix,
} from '../utils/data-health-analyzers.utils';

@Injectable({ providedIn: 'root' })
export class DataHealthService {
  private readonly booksService = inject(BooksService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly seriesService = inject(SeriesService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly i18n = inject(I18nService);

  readonly report = computed<DataHealthReport>(() => {
    const books = this.booksService.books();
    const logs = this.readingLogService.readingLogs();
    const seriesMetadata = this.seriesService.metadata();
    const t = this.i18n.t().settings.dataHealth;

    const booksById = new Map<string, Book>(books.map((book) => [book.id, book]));
    const metadataByKey = new Map(seriesMetadata.map((item) => [item.normalizedKey, item]));

    const issuesByCategory: Record<DataHealthIssueCategory, DataHealthIssue[]> = {
      'temporal-anomaly': [],
      'progress-mismatch': [],
      'duplicate-book': [],
      'fragmented-saga': [],
    };

    collectBookIssues(books, t, issuesByCategory);
    collectReadingLogIssues(logs, booksById, t, issuesByCategory['temporal-anomaly']);
    collectDuplicateBookIssues(books, t, issuesByCategory['duplicate-book']);
    collectFragmentedSagaIssues(books, metadataByKey, t, issuesByCategory['fragmented-saga']);

    const allIssues: DataHealthIssue[] = [
      ...issuesByCategory['temporal-anomaly'],
      ...issuesByCategory['progress-mismatch'],
      ...issuesByCategory['duplicate-book'],
      ...issuesByCategory['fragmented-saga'],
    ];

    const autoFixableCount = allIssues.filter((issue) => issue.canAutoFix).length;

    return {
      totalIssuesCount: allIssues.length,
      autoFixableCount,
      healthScorePercent: computeHealthScore(allIssues),
      issuesByCategory,
      allIssues,
    };
  });

  async applyIssueFix(issueId: string): Promise<boolean> {
    const issue = this.report().allIssues.find((item) => item.id === issueId);
    if (!issue) {
      return false;
    }

    if (issue.category === 'duplicate-book') {
      return this.confirmAndFixDuplicateIssue(issue);
    }

    if (!issue.canAutoFix) {
      return false;
    }

    return this.executeIssueFix(issue);
  }

  async applyAllAutoFixes(): Promise<number> {
    const autoFixable = this.report().allIssues.filter((issue) => issue.canAutoFix);
    if (autoFixable.length === 0) {
      return 0;
    }

    const t = this.i18n.t().settings.dataHealth;
    const confirmed = await this.confirmDialogService.confirm({
      title: interpolateHealthTemplate(t.confirmFixAllTitle, { count: autoFixable.length }),
      message: t.confirmFixAllMessage,
      confirmLabel: t.confirmFixAllAction,
      cancelLabel: t.cancelAction,
      severity: 'info',
    });

    if (!confirmed) {
      return 0;
    }

    let fixedCount = 0;
    for (const issue of autoFixable) {
      const fixed = await this.executeIssueFix(issue);
      if (fixed) {
        fixedCount++;
      }
    }

    return fixedCount;
  }

  private async confirmAndFixDuplicateIssue(issue: DataHealthIssue): Promise<boolean> {
    if (issue.affectedBookIds.length < 2) {
      return false;
    }

    const keeperId = issue.affectedBookIds[0];
    const duplicateIds = issue.affectedBookIds.slice(1);
    const keeper = this.booksService.books().find((b) => b.id === keeperId);
    if (!keeper) {
      return false;
    }

    const t = this.i18n.t().settings.dataHealth;
    const confirmed = await this.confirmDialogService.confirm({
      title: t.confirmDuplicateTitle,
      message: interpolateHealthTemplate(t.confirmDuplicateMessage, {
        keeper: keeper.title,
        count: duplicateIds.length,
      }),
      confirmLabel: t.confirmDuplicateAction,
      cancelLabel: t.cancelAction,
      severity: 'warning',
    });

    if (!confirmed) {
      return false;
    }

    for (const dupId of duplicateIds) {
      await this.booksService.remove(dupId);
    }

    return true;
  }

  private async executeIssueFix(issue: DataHealthIssue): Promise<boolean> {
    const colonIndex = issue.id.indexOf(':');
    if (colonIndex < 0) {
      return false;
    }

    const prefix = issue.id.slice(0, colonIndex);
    const targetKey = issue.id.slice(colonIndex + 1);
    const now = new Date().toISOString();

    switch (prefix) {
      case 'temporal-book-pubyear': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        if (!book || typeof book.publicationYear !== 'number') {
          return false;
        }
        const correctedYear = suggestCorrectedYear(book.publicationYear);
        await this.booksService.update(book.id, {
          ...book,
          publicationYear: correctedYear,
          updatedAt: now,
        });
        return true;
      }

      case 'temporal-book-startdate': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        const year = extractYearFromIsoPrefix(book?.startDate);
        if (!book || !book.startDate || year === null) {
          return false;
        }
        const correctedYear = suggestCorrectedYear(year);
        await this.booksService.update(book.id, {
          ...book,
          startDate: replaceIsoYearPrefix(book.startDate, correctedYear),
          updatedAt: now,
        });
        return true;
      }

      case 'temporal-book-enddate': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        const year = extractYearFromIsoPrefix(book?.endDate);
        if (!book || !book.endDate || year === null) {
          return false;
        }
        const correctedYear = suggestCorrectedYear(year);
        await this.booksService.update(book.id, {
          ...book,
          endDate: replaceIsoYearPrefix(book.endDate, correctedYear),
          updatedAt: now,
        });
        return true;
      }

      case 'temporal-book-inverted': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        if (!book || !book.startDate || !book.endDate) {
          return false;
        }
        await this.booksService.update(book.id, {
          ...book,
          startDate: book.endDate,
          endDate: book.startDate,
          updatedAt: now,
        });
        return true;
      }

      case 'temporal-log-date': {
        const log = this.readingLogService.readingLogs().find((l) => l.id === targetKey);
        const year = extractYearFromIsoPrefix(log?.date);
        if (!log || year === null) {
          return false;
        }
        const correctedYear = suggestCorrectedYear(year);
        await this.readingLogService.update(log.id, {
          ...log,
          date: replaceIsoYearPrefix(log.date, correctedYear),
        });
        return true;
      }

      case 'progress-completed-pages': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        if (!book) {
          return false;
        }
        await this.booksService.update(book.id, {
          ...book,
          currentPage: book.totalPages,
          updatedAt: now,
        });
        return true;
      }

      case 'progress-pending-progress': {
        const book = this.booksService.books().find((b) => b.id === targetKey);
        if (!book) {
          return false;
        }
        await this.booksService.update(book.id, {
          ...book,
          status: 'reading',
          updatedAt: now,
        });
        return true;
      }

      case 'saga-fragmented-name': {
        const canonicalName = issue.suggestedValueLabel?.trim();
        if (!canonicalName) {
          return false;
        }
        const affectedBooks = this.booksService
          .books()
          .filter(
            (b) =>
              b.series?.name &&
              normalizeSeriesKey(b.series.name) === targetKey &&
              b.series.name !== canonicalName
          );
        if (affectedBooks.length === 0) {
          return false;
        }
        const updatedBooks: Book[] = affectedBooks
          .filter((book): book is Book & { series: NonNullable<Book['series']> } =>
            Boolean(book.series)
          )
          .map((book) => ({
            ...book,
            series: {
              ...book.series,
              name: canonicalName,
            },
            updatedAt: now,
          }));
        return this.booksService.updateMany(updatedBooks);
      }

      default:
        return false;
    }
  }
}
