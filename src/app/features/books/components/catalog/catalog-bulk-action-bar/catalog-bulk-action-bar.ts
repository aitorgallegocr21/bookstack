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
  LucideCheck,
  LucideDynamicIcon,
  LucideLayers,
  LucideLibrary,
  LucidePlus,
  LucideTrash2,
  LucideX,
} from '../../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { DockPositionService } from '../../../../../core/services/dock-position.service';
import { BookStatus } from '@domain/books/models/book.model';
import { UiSelectComponent, UiSelectOption } from '@shared/components/ui-select/ui-select';
import { SeriesFilterOption } from '../../modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal';

export type BulkActionPanel = 'status' | 'genre' | 'saga' | 'shelf' | null;

@Component({
  selector: 'app-catalog-bulk-action-bar',
  standalone: true,
  imports: [LucideDynamicIcon, UiSelectComponent],
  templateUrl: './catalog-bulk-action-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class CatalogBulkActionBarComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly dockPosition = inject(DockPositionService);

  readonly selectedCount = input.required<number>();
  readonly visibleCount = input.required<number>();
  readonly areAllVisibleSelected = input<boolean>(false);
  readonly availableSeriesOptions = input<SeriesFilterOption[]>([]);
  readonly availableGenres = input<string[]>([]);
  readonly availableShelves = input<string[]>([]);

  readonly selectAllVisible = output<void>();
  readonly clearSelection = output<void>();
  readonly exitSelectionMode = output<void>();
  readonly applyStatus = output<BookStatus>();
  readonly applyGenre = output<string>();
  readonly applySaga = output<string | null>();
  readonly applyShelf = output<string>();
  readonly deleteSelected = output<void>();

  protected readonly Check = LucideCheck;
  protected readonly Bookmark = LucideBookmark;
  protected readonly Layers = LucideLayers;
  protected readonly Library = LucideLibrary;
  protected readonly Plus = LucidePlus;
  protected readonly Trash2 = LucideTrash2;
  protected readonly X = LucideX;

  protected readonly statusOptions: readonly BookStatus[] = [
    'reading',
    'pending',
    'completed',
    'abandoned',
    'discarded',
  ];

  protected readonly activePanel = signal<BulkActionPanel>(null);
  protected readonly genreDraft = signal<string>('');
  protected readonly sagaDraft = signal<string>('');
  protected readonly shelfDraft = signal<string>('');

  protected readonly quickGenreSuggestions = computed(() => this.availableGenres().slice(0, 8));
  protected readonly quickShelfSuggestions = computed(() => this.availableShelves().slice(0, 8));

  protected readonly selectedCountLabel = computed(() => {
    const count = this.selectedCount();
    const bulk = this.i18n.t().catalog.bulk;
    return count === 1
      ? bulk.selectedCountSingle
      : bulk.selectedCount.replace('{count}', String(count));
  });

  protected readonly selectAllVisibleLabel = computed(() => {
    return this.i18n
      .t()
      .catalog.bulk.selectAllVisible.replace('{count}', String(this.visibleCount()));
  });

  protected readonly positionClasses = computed(() => {
    const mobileBottom =
      this.dockPosition.mobilePosition() === 'bottom'
        ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))]'
        : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))]';
    const desktopBottom =
      this.dockPosition.desktopPosition() === 'bottom' ? 'md:bottom-24' : 'md:bottom-6';
    return `${mobileBottom} ${desktopBottom}`;
  });

  protected togglePanel(panel: Exclude<BulkActionPanel, null>): void {
    if (this.selectedCount() === 0) {
      return;
    }
    this.activePanel.update((current) => (current === panel ? null : panel));
  }

  protected closePanel(): void {
    this.activePanel.set(null);
  }

  protected onSelectStatus(status: BookStatus): void {
    this.applyStatus.emit(status);
    this.activePanel.set(null);
  }

  protected onGenreInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    this.genreDraft.set(inputEl?.value ?? '');
  }

  protected submitGenre(rawGenre?: string): void {
    const trimmed = (rawGenre ?? this.genreDraft()).trim();
    if (!trimmed) {
      return;
    }
    this.applyGenre.emit(trimmed);
    this.genreDraft.set('');
    this.activePanel.set(null);
  }

  protected readonly sagaSelectOptions = computed<readonly UiSelectOption[]>(() => [
    { value: '', label: this.i18n.t().catalog.bulk.sagaSelectLabel },
    ...this.availableSeriesOptions().map((series) => ({
      value: series.name,
      label: series.name,
    })),
  ]);

  protected onSagaSelectChange(value: string): void {
    if (value) {
      this.sagaDraft.set(value);
    }
  }

  protected onSagaInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    this.sagaDraft.set(inputEl?.value ?? '');
  }

  protected submitSaga(): void {
    const trimmed = this.sagaDraft().trim();
    if (!trimmed) {
      return;
    }
    this.applySaga.emit(trimmed);
    this.sagaDraft.set('');
    this.activePanel.set(null);
  }

  protected clearSaga(): void {
    this.applySaga.emit(null);
    this.sagaDraft.set('');
    this.activePanel.set(null);
  }

  protected onShelfInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    this.shelfDraft.set(inputEl?.value ?? '');
  }

  protected submitShelf(rawShelf?: string): void {
    const trimmed = (rawShelf ?? this.shelfDraft()).trim();
    if (!trimmed) {
      return;
    }
    this.applyShelf.emit(trimmed);
    this.shelfDraft.set('');
    this.activePanel.set(null);
  }

  protected onDeleteClick(): void {
    this.activePanel.set(null);
    this.deleteSelected.emit();
  }
}
