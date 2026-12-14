import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideLibrary,
  LucidePlus,
  LucideRotateCcw,
  LucideSearch,
} from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { BookDetailModalComponent } from '@features/books/components/modals/book-detail-modal/book-detail-modal';
import { BookEditModalComponent } from '@features/books/components/modals/book-edit-modal/book-edit-modal';
import { ReadingLogEditorComponent } from '@features/books/components/modals/reading-log-editor/reading-log-editor';
import { Book } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { SagaBentoCardComponent } from '../../components/saga-bento-card/saga-bento-card';
import { SagaDetailModalComponent } from '../../components/saga-detail-modal/saga-detail-modal';
import { SeriesAdvancedFiltersModalComponent } from '../../components/series-advanced-filters-modal/series-advanced-filters-modal';
import { SeriesToolbarComponent } from '../../components/series-toolbar/series-toolbar';
import { SagaAggregation } from '@domain/series/models/series.model';
import { SeriesService } from '@domain/series/services/series.service';

@Component({
  selector: 'app-series-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideDynamicIcon,
    SeriesToolbarComponent,
    SeriesAdvancedFiltersModalComponent,
    SagaBentoCardComponent,
    SagaDetailModalComponent,
    BookDetailModalComponent,
    BookEditModalComponent,
    ReadingLogEditorComponent,
  ],
  templateUrl: './series-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeriesPage {
  protected readonly seriesService = inject(SeriesService);
  protected readonly booksService = inject(BooksService);
  protected readonly i18n = inject(I18nService);

  protected readonly Library = LucideLibrary;
  protected readonly Plus = LucidePlus;
  protected readonly Search = LucideSearch;
  protected readonly RotateCcw = LucideRotateCcw;

  protected readonly sagas = this.seriesService.sagas;
  protected readonly filteredSagas = this.seriesService.filteredSagas;

  protected readonly selectedSagaNormalizedKey = signal<string | null>(null);
  private readonly selectedSagaId = signal<string | null>(null);
  protected readonly selectedSaga = computed<SagaAggregation | null>(() => {
    const key = this.selectedSagaNormalizedKey();
    const id = this.selectedSagaId();
    if (!key && !id) {
      return null;
    }
    return (
      this.sagas().find(
        (s) => (key !== null && s.normalizedKey === key) || (id !== null && s.id === id)
      ) ?? null
    );
  });
  protected readonly selectedBookForDetailId = signal<string | null>(null);
  protected readonly selectedBookForEditId = signal<string | null>(null);

  protected readonly showReadingLogEditor = signal<boolean>(false);
  protected readonly readingLogBookId = signal<string | undefined>(undefined);
  protected readonly showAdvancedFilters = signal<boolean>(false);

  protected openAdvancedFiltersModal(): void {
    this.showAdvancedFilters.set(true);
  }

  protected closeAdvancedFiltersModal(): void {
    this.showAdvancedFilters.set(false);
  }

  protected openSagaModal(saga: SagaAggregation): void {
    this.selectedSagaNormalizedKey.set(saga.normalizedKey);
    this.selectedSagaId.set(saga.id);
  }

  protected closeSagaModal(): void {
    this.selectedSagaNormalizedKey.set(null);
    this.selectedSagaId.set(null);
  }

  protected openDetailModal(bookId: string): void {
    this.selectedBookForDetailId.set(bookId);
  }

  protected closeDetailModal(): void {
    this.selectedBookForDetailId.set(null);
  }

  protected openEditModal(bookId: string): void {
    this.selectedBookForEditId.set(bookId);
  }

  protected closeEditModal(): void {
    this.selectedBookForEditId.set(null);
  }

  protected handleEditRequestedFromDetail(bookId: string): void {
    this.closeDetailModal();
    this.openEditModal(bookId);
  }

  protected openReadingLogForBook(book: Book): void {
    this.readingLogBookId.set(book.id);
    this.showReadingLogEditor.set(true);
  }

  protected closeReadingLogEditor(): void {
    this.showReadingLogEditor.set(false);
    this.readingLogBookId.set(undefined);
  }

  protected handleAddMissingVolume(payload: { seriesName: string; volumeNumber: number }): void {
    this.booksService.openCreateModal({
      seriesName: payload.seriesName,
      seriesVolumeNumber: payload.volumeNumber,
    });
  }

  protected openAddBookToSeries(): void {
    this.booksService.openCreateModal();
  }
}
