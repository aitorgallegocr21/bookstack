import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { formatLocalizedNumber } from '../../../../../core/utils/date-formatter';
import { AnalyticsTrendMetric, AnalyticsTrendPoint } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

export type VelocityViewMode = 'bars' | 'cumulative';

export interface VelocityBarViewModel {
  point: AnalyticsTrendPoint;
  value: number;
  heightPercent: number;
  isZero: boolean;
  formattedValue: string;
  ariaLabel: string;
}

export interface VelocityCumulativePointViewModel {
  point: AnalyticsTrendPoint;
  bucketValue: number;
  cumulativeValue: number;
  xPercent: number;
  yPercent: number;
  heightPercent: number;
  formattedCumulative: string;
  ariaLabel: string;
}

@Component({
  selector: 'app-reading-velocity-chart',
  standalone: true,
  templateUrl: './reading-velocity-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class ReadingVelocityChartComponent {
  protected readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);
  private readonly appPreferences = inject(AppPreferencesService);

  protected readonly selectedBucketKey = signal<string | null>(null);
  protected readonly viewMode = signal<VelocityViewMode>('bars');
  protected readonly reducedMotion = this.appPreferences.reducedMotion;
  protected readonly activeMetric = this.analytics.effectiveTrendMetric;

  protected readonly metricOptions = computed<
    readonly {
      key: AnalyticsTrendMetric;
      labelKey: 'pagesMetric' | 'booksMetric' | 'timeMetric';
    }[]
  >(() => {
    const labelMap: Record<AnalyticsTrendMetric, 'pagesMetric' | 'booksMetric' | 'timeMetric'> = {
      pages: 'pagesMetric',
      books: 'booksMetric',
      time: 'timeMetric',
    };
    return this.analytics.availableTrendMetrics().map((key) => ({
      key,
      labelKey: labelMap[key],
    }));
  });

  protected readonly totalValue = computed(() => {
    const metric = this.activeMetric();
    return this.analytics
      .trendPoints()
      .reduce((sum, point) => sum + this.getPointMetricValue(point, metric), 0);
  });

  protected readonly averageValue = computed(() => {
    const points = this.analytics.trendPoints();
    if (points.length === 0) {
      return 0;
    }
    return this.totalValue() / points.length;
  });

  protected readonly maxValue = computed(() => {
    const metric = this.activeMetric();
    let max = 0;
    for (const point of this.analytics.trendPoints()) {
      const value = this.getPointMetricValue(point, metric);
      if (value > max) {
        max = value;
      }
    }
    return max;
  });

  protected readonly averageHeightPercent = computed(() => {
    const max = this.maxValue();
    const avg = this.averageValue();
    if (max <= 0 || avg <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(2, Math.round((avg / max) * 100)));
  });

  protected readonly hasActivity = computed(() => this.totalValue() > 0);

  protected readonly formattedTotal = computed(() =>
    this.formatMetricValue(this.totalValue(), this.activeMetric(), false)
  );

  protected readonly formattedAverage = computed(() =>
    this.formatMetricValue(this.averageValue(), this.activeMetric(), true)
  );

  protected readonly bars = computed<VelocityBarViewModel[]>(() => {
    const metric = this.activeMetric();
    const max = this.maxValue();
    const dict = this.i18n.t().stats.velocity;

    return this.analytics.trendPoints().map((point) => {
      const value = this.getPointMetricValue(point, metric);
      const isZero = value <= 0;
      const heightPercent =
        max > 0 && value > 0 ? Math.min(100, Math.max(6, Math.round((value / max) * 100))) : 0;
      const formattedValue = this.formatMetricValue(value, metric, false);
      const ariaLabel = `${point.label}: ${this.formatInteger(point.pages)} ${dict.pagesUnit}, ${this.formatInteger(point.books)} ${dict.booksUnit}, ${this.formatDuration(point.timeMinutes)}`;

      return {
        point,
        value,
        heightPercent,
        isZero,
        formattedValue,
        ariaLabel,
      };
    });
  });

  protected readonly movingAveragePolyline = computed<string>(() => {
    const barItems = this.bars();
    const max = this.maxValue();
    if (!this.hasActivity() || barItems.length < 2 || max <= 0) {
      return '';
    }

    const n = barItems.length;
    const coords: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const start = Math.max(0, i - 2);
      let sum = 0;
      for (let j = start; j <= i; j += 1) {
        sum += barItems[j].value;
      }
      const ma = sum / (i - start + 1);
      const x = ((i + 0.5) / n) * 100;
      const y = 100 - Math.min(100, Math.max(0, (ma / max) * 100));
      coords.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }
    return coords.join(' ');
  });

  protected readonly annualTargetValue = computed<number | null>(() => {
    const mode = this.analytics.periodMode();
    const projection = this.analytics.goalProjection();
    const isTargetYear =
      mode === 'current-year' ||
      (mode === 'specific-year' && this.analytics.selectedYear() === projection.year);

    if (!isTargetYear) {
      return null;
    }

    const metric = this.activeMetric();
    if (metric === 'pages' && projection.targetPages > 0) {
      return projection.targetPages;
    }
    if (metric === 'books' && projection.targetBooks > 0) {
      return projection.targetBooks;
    }
    return null;
  });

  protected readonly cumulativeMaxValue = computed<number>(() => {
    const total = this.totalValue();
    const target = this.annualTargetValue() ?? 0;
    return Math.max(total, target);
  });

  protected readonly cumulativePoints = computed<VelocityCumulativePointViewModel[]>(() => {
    const points = this.analytics.trendPoints();
    const metric = this.activeMetric();
    const max = this.cumulativeMaxValue();
    const n = points.length;
    if (n === 0) {
      return [];
    }

    let running = 0;
    return points.map((point, index) => {
      const bucketValue = this.getPointMetricValue(point, metric);
      running += bucketValue;
      const xPercent = n === 1 ? 50 : (index / (n - 1)) * 100;
      const heightPercent = max > 0 ? Math.min(92, (running / max) * 92) : 0;
      const yPercent = 100 - heightPercent;
      const formattedCumulative = this.formatMetricValue(running, metric, false);
      const ariaLabel = `${point.label}: ${formattedCumulative} (${this.formatMetricValue(bucketValue, metric, false)})`;

      return {
        point,
        bucketValue,
        cumulativeValue: running,
        xPercent,
        yPercent,
        heightPercent,
        formattedCumulative,
        ariaLabel,
      };
    });
  });

  protected readonly cumulativeLinePoints = computed<string>(() =>
    this.cumulativePoints()
      .map((pt) => `${pt.xPercent.toFixed(2)},${pt.yPercent.toFixed(2)}`)
      .join(' ')
  );

  protected readonly cumulativeAreaPath = computed<string>(() => {
    const pts = this.cumulativePoints();
    if (pts.length === 0) {
      return '';
    }
    const first = pts[0];
    const last = pts[pts.length - 1];
    const lineSegments = pts
      .map(
        (pt, index) =>
          `${index === 0 ? 'M' : 'L'} ${pt.xPercent.toFixed(2)},${pt.yPercent.toFixed(2)}`
      )
      .join(' ');
    return `${lineSegments} L ${last.xPercent.toFixed(2)},100 L ${first.xPercent.toFixed(2)},100 Z`;
  });

  protected readonly annualTargetPercent = computed<number | null>(() => {
    const target = this.annualTargetValue();
    const max = this.cumulativeMaxValue();
    if (target === null || max <= 0) {
      return null;
    }
    return Math.min(96, Math.max(4, Math.round((target / max) * 92)));
  });

  protected readonly formattedAnnualTarget = computed<string>(() => {
    const target = this.annualTargetValue();
    if (target === null) {
      return '';
    }
    return this.formatMetricValue(target, this.activeMetric(), false);
  });

  protected readonly selectedPoint = computed<AnalyticsTrendPoint | null>(() => {
    const points = this.analytics.trendPoints();
    if (points.length === 0) {
      return null;
    }

    const activeKey = this.selectedBucketKey();
    if (activeKey) {
      const matched = points.find((point) => point.key === activeKey);
      if (matched) {
        return matched;
      }
    }

    const metric = this.activeMetric();
    for (let index = points.length - 1; index >= 0; index -= 1) {
      if (this.getPointMetricValue(points[index], metric) > 0) {
        return points[index];
      }
    }

    return points[points.length - 1];
  });

  protected selectMetric(metric: AnalyticsTrendMetric): void {
    this.analytics.setTrendMetric(metric);
  }

  protected setViewMode(mode: VelocityViewMode): void {
    this.viewMode.set(mode);
  }

  protected selectBucket(key: string): void {
    this.selectedBucketKey.set(key);
  }

  protected formatInteger(value: number): string {
    return formatLocalizedNumber(Math.round(value), this.i18n.intlLocale(), {
      maximumFractionDigits: 0,
    });
  }

  protected formatDuration(totalMinutes: number): string {
    const kpis = this.i18n.t().stats.kpis;
    const velocity = this.i18n.t().stats.velocity;
    const rounded = Math.round(totalMinutes);
    if (rounded < 60) {
      return `${this.formatInteger(rounded)} ${velocity.minutesUnit}`;
    }
    const hours = Math.floor(rounded / 60);
    const minutes = rounded % 60;
    if (minutes === 0) {
      return `${this.formatInteger(hours)}${kpis.hoursShort}`;
    }
    return `${this.formatInteger(hours)}${kpis.hoursShort} ${minutes}${kpis.minutesShort}`;
  }

  private getPointMetricValue(point: AnalyticsTrendPoint, metric: AnalyticsTrendMetric): number {
    switch (metric) {
      case 'pages':
        return point.pages;
      case 'books':
        return point.books;
      case 'time':
        return point.timeMinutes;
    }
  }

  private formatMetricValue(
    value: number,
    metric: AnalyticsTrendMetric,
    allowDecimals: boolean
  ): string {
    const velocity = this.i18n.t().stats.velocity;

    if (metric === 'time') {
      return this.formatDuration(value);
    }

    const formattedNumber = formatLocalizedNumber(
      allowDecimals ? value : Math.round(value),
      this.i18n.intlLocale(),
      {
        maximumFractionDigits: allowDecimals ? 1 : 0,
      }
    );

    return metric === 'pages'
      ? `${formattedNumber} ${velocity.pagesUnit}`
      : `${formattedNumber} ${velocity.booksUnit}`;
  }
}
