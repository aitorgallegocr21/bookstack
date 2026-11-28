import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { AnalyticsDrilldownFilter } from '../../models/analytics.model';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-backlog-publishers-widget',
  standalone: true,
  imports: [],
  templateUrl: './backlog-publishers-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BacklogPublishersWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly data = this.analytics.backlogAndPublishers;

  protected readonly topPublishers = computed(() => this.data().topPublishers.slice(0, 5));

  protected readonly maxPublisherBooks = computed(() =>
    Math.max(1, ...this.topPublishers().map((item) => item.booksCount))
  );

  protected readonly clearTimeDisplay = computed(() => {
    const months = this.data().backlog.estimatedMonthsToClear;
    if (months === null || months <= 0) {
      return null;
    }
    const isEs = this.i18n.locale() === 'es';
    if (months < 12) {
      return isEs ? `~${months} m` : `~${months} mo`;
    }
    const years = Math.floor(months / 12);
    const rem = months % 12;
    if (rem === 0) {
      return isEs ? `~${years} a` : `~${years}y`;
    }
    return isEs ? `~${years} a ${rem} m` : `~${years}y ${rem}m`;
  });

  protected barWidthPercent(booksCount: number): number {
    return Math.min(100, Math.round((booksCount / this.maxPublisherBooks()) * 100));
  }

  protected selectPublisher(publisher: string): void {
    this.drilldown.emit({ kind: 'publisher', publisher });
  }
}
