import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { ResolveCoverPipe } from '@shared/pipes/resolve-cover.pipe';
import { AnalyticsDrilldownFilter, TopBookRankItem } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

export type TopBooksRankingMode = 'longest' | 'highest-rated';
export type TopBooksStatusScope = 'completed' | 'all';

const DEFAULT_VISIBLE_COUNT = 10;

@Component({
  selector: 'app-top-books-ranking-widget',
  standalone: true,
  imports: [ResolveCoverPipe],
  templateUrl: './top-books-ranking-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBooksRankingWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly mode = input.required<TopBooksRankingMode>();
  readonly bookSelected = output<string>();
  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly statusScope = signal<TopBooksStatusScope>('completed');
  protected readonly expanded = signal(false);

  protected readonly isLongest = computed(() => this.mode() === 'longest');

  protected readonly sourceItems = computed<TopBookRankItem[]>(() =>
    this.isLongest() ? this.analytics.topLongestBooks() : this.analytics.topRatedBooks()
  );

  protected readonly filteredItems = computed<TopBookRankItem[]>(() => {
    const items = this.sourceItems();
    if (this.statusScope() === 'completed') {
      return items.filter((item) => item.status === 'completed');
    }
    return items;
  });

  protected readonly visibleItems = computed<TopBookRankItem[]>(() => {
    const items = this.filteredItems();
    return this.expanded() ? items : items.slice(0, DEFAULT_VISIBLE_COUNT);
  });

  protected readonly hasMoreThanTen = computed(
    () => this.filteredItems().length > DEFAULT_VISIBLE_COUNT
  );

  protected readonly titleText = computed(() => {
    const t = this.i18n.t().stats.topBooks;
    return this.isLongest() ? t.longestTitle : t.highestRatedTitle;
  });

  protected readonly subtitleText = computed(() => {
    const t = this.i18n.t().stats.topBooks;
    return this.isLongest() ? t.longestSubtitle : t.highestRatedSubtitle;
  });

  protected readonly periodLabel = computed<string | null>(() => {
    const mode = this.analytics.periodMode?.();
    if (!mode) {
      return null;
    }
    const periods = this.i18n.t().stats.periods;
    switch (mode) {
      case 'current-year':
      case 'specific-year':
        return String(this.analytics.selectedYear?.() ?? new Date().getFullYear());
      case 'last-12-months':
        return periods.last12Months;
      case 'all-time':
        return periods.allTime;
    }
  });

  protected setStatusScope(scope: TopBooksStatusScope): void {
    if (this.statusScope() === scope) {
      return;
    }
    this.statusScope.set(scope);
    this.expanded.set(false);
  }

  protected toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  protected selectBook(bookId: string): void {
    this.bookSelected.emit(bookId);
  }

  protected openFullDrilldown(): void {
    const items = this.filteredItems();
    if (items.length === 0) {
      return;
    }
    this.drilldown.emit({
      kind: 'book-ids',
      bookIds: items.map((item) => item.bookId),
      title: this.titleText(),
    });
  }

  protected formatPages(pages: number): string {
    const locale = this.i18n.locale() === 'es' ? 'es-ES' : 'en-US';
    return `${pages.toLocaleString(locale)} ${this.i18n.t().stats.topBooks.pagesShort}`;
  }

  protected formatRating(rating: number | null): string {
    return rating !== null ? rating.toFixed(1) : '0.0';
  }
}
