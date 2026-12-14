import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AnalyticsDrilldownFilter, PublicationEraKey } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

const ERA_SHORT_LABELS: Record<PublicationEraKey, string> = {
  'pre-1950': '<50',
  '1950s': '50s',
  '1960s': '60s',
  '1970s': '70s',
  '1980s': '80s',
  '1990s': '90s',
  '2000s': '00s',
  '2010s': '10s',
  '2020s+': '20s+',
};

@Component({
  selector: 'app-publication-eras-widget',
  standalone: true,
  imports: [],
  templateUrl: './publication-eras-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicationErasWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly data = this.analytics.publicationEras;

  protected readonly maxEraCount = computed(() =>
    Math.max(1, ...this.data().eras.map((item) => item.count))
  );

  protected eraShortLabel(era: PublicationEraKey): string {
    return ERA_SHORT_LABELS[era];
  }

  protected barHeightPercent(count: number): number {
    if (count === 0) {
      return 8;
    }
    return Math.max(14, Math.min(100, Math.round((count / this.maxEraCount()) * 100)));
  }

  protected selectEra(era: PublicationEraKey): void {
    this.drilldown.emit({ kind: 'era', era });
  }
}
