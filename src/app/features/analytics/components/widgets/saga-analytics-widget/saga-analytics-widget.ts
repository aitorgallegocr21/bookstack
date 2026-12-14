import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AnalyticsService } from '../../../services/analytics.service';

@Component({
  selector: 'app-saga-analytics-widget',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './saga-analytics-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SagaAnalyticsWidgetComponent {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18nService);

  protected readonly data = this.analytics.sagaAnalytics;

  protected readonly topSagas = computed(() => this.data().topSagasByPages.slice(0, 4));
}
