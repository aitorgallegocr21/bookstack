import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AnalyticsDrilldownFilter, RatingBucketItem } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

@Component({
  selector: 'app-rating-profile-widget',
  standalone: true,
  imports: [],
  templateUrl: './rating-profile-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingProfileWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly ratingSummary = this.analytics.ratingDistribution;

  protected readonly formattedAverageRating = computed(() => {
    const { averageRating, ratedBooksCount } = this.ratingSummary();
    return ratedBooksCount > 0 ? `${averageRating.toFixed(1)} / 10` : '0.0 / 10';
  });

  protected readonly criticLabel = computed(() => {
    const profile = this.ratingSummary().criticProfile;
    const comp = this.i18n.t().stats.composition;
    switch (profile) {
      case 'generous':
        return comp.criticGenerous;
      case 'balanced':
        return comp.criticBalanced;
      case 'selective':
        return comp.criticSelective;
      default:
        return null;
    }
  });

  protected selectBucket(bucket: RatingBucketItem): void {
    this.drilldown.emit({
      kind: 'rating-bucket',
      min: bucket.min,
      max: bucket.max,
      label: bucket.label,
    });
  }
}
