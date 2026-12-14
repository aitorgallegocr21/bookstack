import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

export type GenreMetricMode = 'books' | 'pages' | 'rating';

const DEFAULT_VISIBLE_GENRES = 8;

@Component({
  selector: 'app-genre-distribution-widget',
  standalone: true,
  imports: [],
  templateUrl: './genre-distribution-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenreDistributionWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly metricMode = signal<GenreMetricMode>('books');
  protected readonly showAll = signal(false);

  protected readonly genres = this.analytics.genreDistribution;

  protected readonly rankedGenres = computed(() => {
    const mode = this.metricMode();
    const list = [...this.genres()];

    if (mode === 'pages') {
      return list.sort((a, b) => b.pagesRead - a.pagesRead || b.booksCount - a.booksCount);
    }

    if (mode === 'rating') {
      return list
        .filter((item) => item.ratedBooksCount > 0)
        .sort((a, b) => b.averageRating - a.averageRating || b.booksCount - a.booksCount);
    }

    return list;
  });

  protected readonly visibleGenres = computed(() => {
    const list = this.rankedGenres();
    return this.showAll() ? list : list.slice(0, DEFAULT_VISIBLE_GENRES);
  });

  protected readonly hasMoreGenres = computed(
    () => this.rankedGenres().length > DEFAULT_VISIBLE_GENRES
  );

  protected readonly maxMetricValue = computed(() => {
    const list = this.rankedGenres();
    if (list.length === 0) {
      return 1;
    }
    const mode = this.metricMode();
    if (mode === 'pages') {
      return Math.max(1, ...list.map((g) => g.pagesRead));
    }
    if (mode === 'rating') {
      return 10;
    }
    return Math.max(1, ...list.map((g) => g.booksCount));
  });

  protected setMetricMode(mode: GenreMetricMode): void {
    this.metricMode.set(mode);
  }

  protected toggleShowAll(): void {
    this.showAll.update((v) => !v);
  }

  protected barWidthPercent(booksCount: number, pagesRead: number, averageRating: number): number {
    const max = this.maxMetricValue();
    const mode = this.metricMode();
    const value = mode === 'pages' ? pagesRead : mode === 'rating' ? averageRating : booksCount;
    return Math.min(100, Math.round((value / max) * 100));
  }

  protected selectGenre(genre: string): void {
    this.drilldown.emit({ kind: 'genre', genre });
  }
}
