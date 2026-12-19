import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { formatLocalizedNumber } from '../../../../../core/utils/date-formatter';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

@Component({
  selector: 'app-backlog-publishers-widget',
  standalone: true,
  imports: [],
  templateUrl: './backlog-publishers-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BacklogPublishersWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly appPreferences = inject(AppPreferencesService);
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
    const units = this.i18n.t().stats.backlogPublishers;
    if (months < 1) {
      const days = Math.max(1, Math.round(months * 30));
      return `~${days} ${units.daysUnitShort}`;
    }
    if (months < 12) {
      const roundedMonths = Number(months.toFixed(1));
      const formatted = formatLocalizedNumber(roundedMonths, this.i18n.intlLocale(), {
        maximumFractionDigits: 1,
      });
      return `~${formatted} ${units.monthsUnitShort}`;
    }
    const totalWholeMonths = Math.round(months);
    const years = Math.floor(totalWholeMonths / 12);
    const rem = totalWholeMonths % 12;
    if (rem === 0) {
      return `~${years} ${units.yearsUnitShort}`;
    }
    return `~${years} ${units.yearsUnitShort} ${rem} ${units.monthsUnitShort}`;
  });

  protected readonly estimatedHoursLabel = computed(() => {
    const backlog = this.data().backlog;
    if (backlog.estimatedReadingHours === null || backlog.estimatedReadingHours <= 0) {
      return null;
    }
    const formattedHours = formatLocalizedNumber(
      backlog.estimatedReadingHours,
      this.i18n.intlLocale(),
      { maximumFractionDigits: 1 }
    );
    const copy = this.i18n.t().stats.backlogPublishers;
    if (backlog.isHoursEstimatedFromWpm) {
      return copy.estimatedHoursFromWpm
        .replace('{hours}', formattedHours)
        .replace('{wpm}', String(this.appPreferences.readingSpeedWpm()));
    }
    return copy.estimatedHoursFromPace.replace('{hours}', formattedHours);
  });

  protected barWidthPercent(booksCount: number): number {
    return Math.min(100, Math.round((booksCount / this.maxPublisherBooks()) * 100));
  }

  protected selectPublisher(publisher: string): void {
    this.drilldown.emit({ kind: 'publisher', publisher });
  }
}
