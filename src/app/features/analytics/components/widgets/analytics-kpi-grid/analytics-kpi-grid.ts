import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { formatLocalizedNumber } from '../../../../../core/utils/date-formatter';
import { AnalyticsDeltaBadge } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

export interface KpiDeltaPill {
  label: string;
  toneClass: string;
}

@Component({
  selector: 'app-analytics-kpi-grid',
  standalone: true,
  templateUrl: './analytics-kpi-grid.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class AnalyticsKpiGridComponent {
  private readonly analyticsService = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  protected readonly kpi = this.analyticsService.kpiSummary;
  protected readonly showTimeMetrics = this.analyticsService.showTimeMetrics;

  protected readonly formattedPagesRead = computed(() =>
    formatLocalizedNumber(this.kpi().pagesRead, this.i18n.intlLocale())
  );

  protected readonly formattedReadingTime = computed(() => {
    const totalMinutes = Math.max(0, Math.round(this.kpi().totalTimeMinutes));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const t = this.i18n.t().stats.kpis;
    return `${hours}${t.hoursShort} ${minutes}${t.minutesShort}`;
  });

  protected readonly formattedAverageRating = computed(() => {
    const rating = this.kpi().averageRating;
    if (rating <= 0) {
      return '— / 10';
    }
    const formatted = formatLocalizedNumber(rating, this.i18n.intlLocale(), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${formatted} / 10`;
  });

  private readonly previousYearLabel = computed<number | null>(() => {
    const mode = this.analyticsService.periodMode();
    if (mode === 'current-year') {
      return this.analyticsService.referenceDate().getFullYear() - 1;
    }
    if (mode === 'specific-year') {
      return this.analyticsService.selectedYear() - 1;
    }
    return null;
  });

  protected readonly completedBooksDelta = computed<KpiDeltaPill | null>(() =>
    this.buildDeltaPill(this.kpi().deltas?.completedBooks)
  );

  protected readonly pagesReadDelta = computed<KpiDeltaPill | null>(() =>
    this.buildDeltaPill(this.kpi().deltas?.pagesRead)
  );

  protected readonly averageRatingDelta = computed<KpiDeltaPill | null>(() =>
    this.buildDeltaPill(this.kpi().deltas?.averageRating)
  );

  protected readonly activeDaysDelta = computed<KpiDeltaPill | null>(() =>
    this.buildDeltaPill(this.kpi().deltas?.activeDaysCount)
  );

  private buildDeltaPill(badge: AnalyticsDeltaBadge | undefined): KpiDeltaPill | null {
    if (!badge || badge.deltaPercent === null) {
      return null;
    }

    const sign = badge.deltaPercent > 0 ? '+' : '';
    const prevYear = this.previousYearLabel();
    const vsSuffix = prevYear !== null ? ` ${this.i18n.t().stats.kpis.vsLabel} ${prevYear}` : '';

    const toneClass =
      badge.direction === 'up'
        ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
        : badge.direction === 'down'
          ? 'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300'
          : 'border-subtle bg-surface-subtle text-ink-secondary';

    return {
      label: `${sign}${badge.deltaPercent}%${vsSuffix}`,
      toneClass,
    };
  }
}
