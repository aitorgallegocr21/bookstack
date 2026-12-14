import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon, LucideSearch, LucideX } from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { ReaderSearchMatch } from '../../models/reader.model';

export interface ExcerptSegments {
  before: string;
  match: string;
  after: string;
}

@Component({
  selector: 'app-reader-search-drawer',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reader-search-drawer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) .reader-drawer-panel {
        transition: none !important;
      }
    `,
  ],
})
export class ReaderSearchDrawerComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly isOpen = input<boolean>(false);
  readonly searchFn = input<
    ((query: string, signal?: AbortSignal) => AsyncIterable<ReaderSearchMatch[]>) | null
  >(null);

  readonly matchSelected = output<string>();
  readonly searchCleared = output<void>();
  readonly closed = output<void>();

  protected readonly SearchIcon = LucideSearch;
  protected readonly CloseIcon = LucideX;

  protected readonly query = signal<string>('');
  protected readonly results = signal<ReaderSearchMatch[]>([]);
  protected readonly isSearching = signal<boolean>(false);
  protected readonly hasSearched = signal<boolean>(false);

  protected readonly resultsCountLabel = computed<string>(() => {
    return this.i18n
      .t()
      .reader.searchResultsCount.replace('{count}', String(this.results().length));
  });

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private abortController: AbortController | null = null;

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        queueMicrotask(() => {
          this.searchInput()?.nativeElement.focus();
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      this.cancelPendingSearch();
    });
  }

  protected onQueryInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);

    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      this.cancelPendingSearch();
      this.results.set([]);
      this.hasSearched.set(false);
      this.isSearching.set(false);
      this.searchCleared.emit();
      return;
    }

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      void this.executeSearch(trimmed);
    }, 250);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    const trimmed = this.query().trim();
    if (trimmed.length >= 2) {
      void this.executeSearch(trimmed);
    }
  }

  protected clearQuery(): void {
    this.cancelPendingSearch();
    this.query.set('');
    this.results.set([]);
    this.hasSearched.set(false);
    this.isSearching.set(false);
    this.searchCleared.emit();
    this.searchInput()?.nativeElement.focus();
  }

  protected selectMatch(cfi: string): void {
    this.matchSelected.emit(cfi);
  }

  protected splitExcerpt(excerpt: string): ExcerptSegments {
    const trimmedQuery = this.query().trim();
    if (!trimmedQuery) {
      return { before: excerpt, match: '', after: '' };
    }
    const idx = excerpt.toLowerCase().indexOf(trimmedQuery.toLowerCase());
    if (idx === -1) {
      return { before: excerpt, match: '', after: '' };
    }
    return {
      before: excerpt.slice(0, idx),
      match: excerpt.slice(idx, idx + trimmedQuery.length),
      after: excerpt.slice(idx + trimmedQuery.length),
    };
  }

  private async executeSearch(trimmedQuery: string): Promise<void> {
    const fn = this.searchFn();
    if (!fn) {
      return;
    }

    this.cancelPendingSearch();
    const controller = new AbortController();
    this.abortController = controller;
    this.results.set([]);
    this.isSearching.set(true);
    this.hasSearched.set(true);

    try {
      for await (const batch of fn(trimmedQuery, controller.signal)) {
        if (controller.signal.aborted) {
          break;
        }
        if (batch.length > 0) {
          this.results.update((prev) => [...prev, ...batch]);
        }
      }
    } finally {
      if (this.abortController === controller) {
        this.isSearching.set(false);
        this.abortController = null;
      }
    }
  }

  private cancelPendingSearch(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}
