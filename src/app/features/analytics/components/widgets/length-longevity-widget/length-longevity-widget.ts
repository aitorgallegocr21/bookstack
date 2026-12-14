import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AnalyticsDrilldownFilter, LengthBucketKey } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

@Component({
  selector: 'app-length-longevity-widget',
  standalone: true,
  imports: [],
  templateUrl: './length-longevity-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LengthLongevityWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();
  readonly bookSelected = output<string>();

  protected readonly data = this.analytics.lengthAndLongevity;

  protected readonly hasAnyBooks = computed(() =>
    this.data().lengthBuckets.some((bucket) => bucket.count > 0)
  );

  protected readonly maxBucketCount = computed(() =>
    Math.max(1, ...this.data().lengthBuckets.map((bucket) => bucket.count))
  );

  protected bucketLabel(key: LengthBucketKey): string {
    const labels = this.i18n.t().stats.lengthLongevity;
    switch (key) {
      case 'short':
        return labels.shortBucket;
      case 'medium':
        return labels.mediumBucket;
      case 'long':
        return labels.longBucket;
      case 'epic':
        return labels.epicBucket;
    }
  }

  protected barWidthPercent(count: number): number {
    return Math.min(100, Math.round((count / this.maxBucketCount()) * 100));
  }

  protected selectBucket(bucket: LengthBucketKey): void {
    this.drilldown.emit({ kind: 'length-bucket', bucket });
  }

  protected selectBook(bookId: string): void {
    this.bookSelected.emit(bookId);
  }
}
