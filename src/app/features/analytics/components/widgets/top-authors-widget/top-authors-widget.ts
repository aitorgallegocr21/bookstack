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

export type TopAuthorsMode = 'books' | 'pages' | 'rating';

const MAX_AUTHORS = 6;

@Component({
  selector: 'app-top-authors-widget',
  standalone: true,
  imports: [],
  templateUrl: './top-authors-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopAuthorsWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly mode = signal<TopAuthorsMode>('books');
  protected readonly allAuthors = this.analytics.authorRankings;

  protected readonly rankedAuthors = computed(() => {
    const currentMode = this.mode();
    const list = [...this.allAuthors()];

    if (currentMode === 'pages') {
      return list
        .sort((a, b) => b.pagesRead - a.pagesRead || b.booksCount - a.booksCount)
        .slice(0, MAX_AUTHORS);
    }

    if (currentMode === 'rating') {
      return list
        .filter((a) => a.ratedBooksCount >= 1)
        .sort((a, b) => b.averageRating - a.averageRating || b.booksCount - a.booksCount)
        .slice(0, MAX_AUTHORS);
    }

    return list.slice(0, MAX_AUTHORS);
  });

  protected readonly maxMetricValue = computed(() => {
    const list = this.rankedAuthors();
    if (list.length === 0) {
      return 1;
    }
    const currentMode = this.mode();
    if (currentMode === 'pages') {
      return Math.max(1, ...list.map((a) => a.pagesRead));
    }
    if (currentMode === 'rating') {
      return 10;
    }
    return Math.max(1, ...list.map((a) => a.booksCount));
  });

  protected setMode(mode: TopAuthorsMode): void {
    this.mode.set(mode);
  }

  protected barWidthPercent(booksCount: number, pagesRead: number, averageRating: number): number {
    const max = this.maxMetricValue();
    const currentMode = this.mode();
    const value =
      currentMode === 'pages' ? pagesRead : currentMode === 'rating' ? averageRating : booksCount;
    return Math.min(100, Math.round((value / max) * 100));
  }

  protected selectAuthor(author: string): void {
    this.drilldown.emit({ kind: 'author', author });
  }
}
