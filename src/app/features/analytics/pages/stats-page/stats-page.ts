import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon, LucidePlus } from '@lucide/angular';
import { I18nService } from '../../../../core/i18n/i18n.service';
import {
  ANALYTICS_WIDGET_REGISTRY,
  AnalyticsWidgetId,
  AnalyticsWidgetSpan,
} from '../../../../core/models/analytics-layout.model';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { BooksService } from '../../../books/services/books.service';
import { ActivityHeatmapWidgetComponent } from '../../components/activity-heatmap-widget/activity-heatmap-widget';
import { AnalyticsHeaderComponent } from '../../components/analytics-header/analytics-header';
import { AnalyticsKpiGridComponent } from '../../components/analytics-kpi-grid/analytics-kpi-grid';
import { AnalyticsWidgetShellComponent } from '../../components/analytics-widget-shell/analytics-widget-shell';
import { BacklogPublishersWidgetComponent } from '../../components/backlog-publishers-widget/backlog-publishers-widget';
import { GenreDistributionWidgetComponent } from '../../components/genre-distribution-widget/genre-distribution-widget';
import { GoalProjectionCardComponent } from '../../components/goal-projection-card/goal-projection-card';
import { LengthLongevityWidgetComponent } from '../../components/length-longevity-widget/length-longevity-widget';
import { LibraryCompositionSectionComponent } from '../../components/library-composition-section/library-composition-section';
import { PublicationErasWidgetComponent } from '../../components/publication-eras-widget/publication-eras-widget';
import { RatingProfileWidgetComponent } from '../../components/rating-profile-widget/rating-profile-widget';
import { ReadingHabitsSectionComponent } from '../../components/reading-habits-section/reading-habits-section';
import { ReadingVelocityChartComponent } from '../../components/reading-velocity-chart/reading-velocity-chart';
import { SagaAnalyticsWidgetComponent } from '../../components/saga-analytics-widget/saga-analytics-widget';
import { TopAuthorsWidgetComponent } from '../../components/top-authors-widget/top-authors-widget';
import { AnalyticsDrilldownFilter, AnalyticsHeatmapCell } from '../../models/analytics.model';

@Component({
  selector: 'app-stats-page',
  standalone: true,
  imports: [
    LucideDynamicIcon,
    AnalyticsHeaderComponent,
    AnalyticsWidgetShellComponent,
    AnalyticsKpiGridComponent,
    GoalProjectionCardComponent,
    ActivityHeatmapWidgetComponent,
    ReadingVelocityChartComponent,
    GenreDistributionWidgetComponent,
    TopAuthorsWidgetComponent,
    LibraryCompositionSectionComponent,
    RatingProfileWidgetComponent,
    ReadingHabitsSectionComponent,
    LengthLongevityWidgetComponent,
    PublicationErasWidgetComponent,
    SagaAnalyticsWidgetComponent,
    BacklogPublishersWidgetComponent,
  ],
  templateUrl: './stats-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsPage {
  private readonly booksService = inject(BooksService);
  private readonly uiState = inject(UiStateService);
  protected readonly appPreferences = inject(AppPreferencesService);
  protected readonly i18n = inject(I18nService);

  protected readonly Plus = LucidePlus;

  protected readonly hasBooks = computed(() => this.booksService.books().length > 0);
  protected readonly editMode = signal(false);
  protected readonly draggedWidgetId = signal<AnalyticsWidgetId | null>(null);
  protected readonly dragOverWidgetId = signal<AnalyticsWidgetId | null>(null);

  protected readonly layoutSlots = computed(() => this.appPreferences.analyticsLayout().widgets);
  protected readonly visibleWidgets = computed(() =>
    this.layoutSlots().filter((slot) => slot.visible)
  );
  protected readonly hiddenWidgets = computed(() =>
    this.layoutSlots().filter((slot) => !slot.visible)
  );
  protected readonly widgetRegistry = ANALYTICS_WIDGET_REGISTRY;

  protected readonly selectedHeatmapDay = signal<AnalyticsHeatmapCell | null>(null);
  protected readonly activeDrilldown = signal<AnalyticsDrilldownFilter | null>(null);

  protected handleOpenCreateModal(): void {
    this.uiState.openCreateModal();
  }

  protected onDrilldownSelected(filter: AnalyticsDrilldownFilter): void {
    this.activeDrilldown.set(filter);
  }

  protected onHeatmapDaySelected(cell: AnalyticsHeatmapCell): void {
    this.selectedHeatmapDay.set(cell);
  }

  protected toggleEditMode(): void {
    this.editMode.update((current) => !current);
    this.clearDragState();
  }

  protected moveWidget(id: AnalyticsWidgetId, direction: 'up' | 'down'): void {
    this.appPreferences.moveAnalyticsWidget(id, direction);
  }

  protected toggleWidgetSpan(id: AnalyticsWidgetId, currentSpan: AnalyticsWidgetSpan): void {
    const nextSpan: AnalyticsWidgetSpan = currentSpan === 'full' ? 'compact' : 'full';
    this.appPreferences.setAnalyticsWidgetSpan(id, nextSpan);
  }

  protected hideWidget(id: AnalyticsWidgetId): void {
    this.appPreferences.setAnalyticsWidgetVisible(id, false);
  }

  protected restoreWidget(id: AnalyticsWidgetId): void {
    this.appPreferences.setAnalyticsWidgetVisible(id, true);
  }

  protected onDragStartWidget(id: AnalyticsWidgetId): void {
    this.draggedWidgetId.set(id);
  }

  protected onDragEnterWidget(id: AnalyticsWidgetId): void {
    if (this.draggedWidgetId() && this.draggedWidgetId() !== id) {
      this.dragOverWidgetId.set(id);
    }
  }

  protected onDragOverWidget(id: AnalyticsWidgetId): void {
    if (this.draggedWidgetId() && this.draggedWidgetId() !== id) {
      this.dragOverWidgetId.set(id);
    }
  }

  protected onDropOnWidget(targetId: AnalyticsWidgetId): void {
    const sourceId = this.draggedWidgetId();
    this.clearDragState();
    if (!sourceId || sourceId === targetId) {
      return;
    }

    const orderedIds = this.layoutSlots().map((slot) => slot.id);
    const fromIndex = orderedIds.indexOf(sourceId);
    const toIndex = orderedIds.indexOf(targetId);
    if (fromIndex === -1 || toIndex === -1) {
      return;
    }

    const nextOrder = [...orderedIds];
    const [moved] = nextOrder.splice(fromIndex, 1);
    nextOrder.splice(toIndex, 0, moved);
    this.appPreferences.reorderAnalyticsWidgets(nextOrder);
  }

  protected onDragEndWidget(): void {
    this.clearDragState();
  }

  private clearDragState(): void {
    this.draggedWidgetId.set(null);
    this.dragOverWidgetId.set(null);
  }
}
