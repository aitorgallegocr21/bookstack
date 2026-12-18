import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  LucideBookmark,
  LucideIconComponent,
  LucideSlidersHorizontal,
} from '@core/icons/lucide-icons';
import { I18nService } from '@core/i18n/i18n.service';
import { normalizeShelfKey } from '@domain/books/utils/tag-normalization.utils';

export interface ShelfFrequencyItem {
  readonly tag: string;
  readonly count: number;
}

@Component({
  selector: 'app-catalog-shelves-strip',
  imports: [LucideIconComponent],
  templateUrl: './catalog-shelves-strip.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-w-0',
  },
})
export class CatalogShelvesStripComponent {
  protected readonly i18n = inject(I18nService);

  readonly shelves = input<readonly ShelfFrequencyItem[]>([]);
  readonly selectedShelves = input<readonly string[]>([]);
  readonly showManageButton = input<boolean>(false);

  readonly shelfToggled = output<string>();
  readonly clearShelves = output<void>();
  readonly manageRequested = output<void>();

  protected readonly Bookmark = LucideBookmark;
  protected readonly SlidersHorizontal = LucideSlidersHorizontal;

  protected readonly selectedShelfKeys = computed(
    () => new Set(this.selectedShelves().map((shelf) => normalizeShelfKey(shelf)))
  );

  protected readonly hasActiveSelection = computed(() => this.selectedShelves().length > 0);

  protected isShelfSelected(tag: string): boolean {
    return this.selectedShelfKeys().has(normalizeShelfKey(tag));
  }
}
