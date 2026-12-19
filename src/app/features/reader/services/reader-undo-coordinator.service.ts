import { Injectable, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { UndoHistoryService } from '@core/services/undo-history.service';
import { Book } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReaderLocationState } from '../models/reader.model';
import { projectFractionWithAnchors } from '../utils/reader-progress.utils';

export interface ReaderUndoApplyContext {
  applyState: (
    bookId: string,
    targetLocation: ReaderLocationState,
    targetBook: Book
  ) => Promise<void>;
}

/**
 * Component-scoped coordinator that debounces reader page-turn movements
 * into single undo/redo entries and guards against feedback loops.
 */
@Injectable()
export class ReaderUndoCoordinatorService {
  private readonly booksService = inject(BooksService);
  private readonly undoHistory = inject(UndoHistoryService);
  private readonly i18n = inject(I18nService);

  private isApplyingHistoryNavigation = false;
  private pendingStartLocation: ReaderLocationState | null = null;
  private pendingStartBook: Book | null = null;
  private pendingEndLocation: ReaderLocationState | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  consumeHistoryNavigationFlag(): boolean {
    if (!this.isApplyingHistoryNavigation) {
      return false;
    }
    this.isApplyingHistoryNavigation = false;
    return true;
  }

  markApplyingHistoryNavigation(): void {
    this.isApplyingHistoryNavigation = true;
  }

  schedule(
    bookBeforeMove: Book,
    prevLocation: ReaderLocationState,
    nextLocation: ReaderLocationState,
    ctx: ReaderUndoApplyContext
  ): void {
    if (!this.pendingStartLocation || !this.pendingStartBook) {
      this.pendingStartLocation = prevLocation;
      this.pendingStartBook = bookBeforeMove;
    }
    this.pendingEndLocation = nextLocation;

    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.commit(ctx);
    }, 1200);
  }

  clear(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.pendingStartLocation = null;
    this.pendingStartBook = null;
    this.pendingEndLocation = null;
  }

  private commit(ctx: ReaderUndoApplyContext): void {
    const startLoc = this.pendingStartLocation;
    const startBook = this.pendingStartBook;
    const endLoc = this.pendingEndLocation;
    this.pendingStartLocation = null;
    this.pendingStartBook = null;
    this.pendingEndLocation = null;

    if (!startLoc || !startBook || !endLoc) {
      return;
    }

    const fromPage = projectFractionWithAnchors(
      startLoc.fraction,
      startBook.totalPages,
      startBook.ebook?.pageAnchors
    );
    const toPage = projectFractionWithAnchors(
      endLoc.fraction,
      startBook.totalPages,
      startBook.ebook?.pageAnchors
    );
    const label =
      startBook.totalPages > 0 && fromPage !== toPage
        ? this.i18n
            .t()
            .undo.readerProgressPages.replace('{from}', String(fromPage))
            .replace('{to}', String(toPage))
        : this.i18n
            .t()
            .undo.readerProgressPercent.replace(
              '{from}',
              String(Math.round(startLoc.fraction * 100))
            )
            .replace('{to}', String(Math.round(endLoc.fraction * 100)));

    this.undoHistory.record({
      label,
      undo: async () => {
        await ctx.applyState(startBook.id, startLoc, startBook);
      },
      redo: async () => {
        const latest = (await this.booksService.getById(startBook.id)) ?? startBook;
        const endProjected = projectFractionWithAnchors(
          endLoc.fraction,
          latest.totalPages,
          latest.ebook?.pageAnchors
        );
        const targetBook: Book = {
          ...latest,
          currentPage: endProjected,
          ebook: latest.ebook
            ? {
                ...latest.ebook,
                ...(endLoc.cfi ? { lastCfi: endLoc.cfi } : {}),
                progressFraction: endLoc.fraction,
              }
            : latest.ebook,
          updatedAt: new Date().toISOString(),
        };
        await ctx.applyState(startBook.id, endLoc, targetBook);
      },
    });
  }
}
