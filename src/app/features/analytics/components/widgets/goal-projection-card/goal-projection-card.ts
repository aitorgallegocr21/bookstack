import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { LucideDynamicIcon, LucidePencil } from '@core/icons/lucide-icons';
import { AppPreferencesService } from '@core/services/app-preferences.service';
import { UiStateService } from '@core/services/ui-state.service';
import { formatLocalizedNumber } from '@core/utils/date-formatter';
import { ReadingStatsService } from '@domain/books/services/reading-stats.service';
import {
  AnnualGoalEditorModalComponent,
  AnnualGoalSavePayload,
  AnnualGoalValues,
} from '@shared/components/annual-goal-editor-modal/annual-goal-editor-modal';
import { AnalyticsService } from '../../../services/analytics.service';

interface GoalStatusPill {
  label: string;
  toneClass: string;
}

@Component({
  selector: 'app-goal-projection-card',
  standalone: true,
  imports: [LucideDynamicIcon, AnnualGoalEditorModalComponent],
  templateUrl: './goal-projection-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class GoalProjectionCardComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly readingStats = inject(ReadingStatsService);
  private readonly uiState = inject(UiStateService);
  protected readonly i18n = inject(I18nService);

  protected readonly PencilIcon = LucidePencil;
  protected readonly projection = this.analytics.goalProjection;
  protected readonly reducedMotion = this.appPreferences.reducedMotion;
  protected readonly isEditModalOpen = signal<boolean>(false);

  protected readonly editableGoals = computed<AnnualGoalValues>(() => {
    const g = this.readingStats.goals();
    return {
      year: g.year,
      targetBooks: g.targetBooks > 0 ? g.targetBooks : 12,
      targetPages: g.targetPages > 0 ? g.targetPages : 3000,
    };
  });

  protected readonly hasAnyGoal = computed(() => {
    const p = this.projection();
    return p.targetBooks > 0 || p.targetPages > 0;
  });

  protected readonly allTargetsReached = computed(() => {
    const p = this.projection();
    const booksDone = p.targetBooks <= 0 || p.currentBooks >= p.targetBooks;
    const pagesDone = p.targetPages <= 0 || p.currentPages >= p.targetPages;
    return this.hasAnyGoal() && booksDone && pagesDone;
  });

  protected readonly booksStatus = computed<GoalStatusPill>(() => {
    const p = this.projection();
    const gp = this.i18n.t().stats.goalProjection;

    if (p.targetBooks > 0 && p.currentBooks >= p.targetBooks) {
      return {
        label: gp.completed,
        toneClass: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    }

    if (p.booksAheadOrBehind > 0) {
      const diff = this.formatNumber(p.booksAheadOrBehind, 1);
      return {
        label: `${gp.aheadBy} ${diff} ${gp.booksUnit}`,
        toneClass: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    }

    if (p.onTrackBooks || p.booksAheadOrBehind === 0) {
      return {
        label: gp.onTrack,
        toneClass: 'border-accent/30 bg-accent-soft text-accent-soft-text',
      };
    }

    const diff = this.formatNumber(Math.abs(p.booksAheadOrBehind), 1);
    return {
      label: `${gp.behindBy} ${diff} ${gp.booksUnit}`,
      toneClass: 'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300',
    };
  });

  protected readonly pagesStatus = computed<GoalStatusPill>(() => {
    const p = this.projection();
    const gp = this.i18n.t().stats.goalProjection;

    if (p.targetPages > 0 && p.currentPages >= p.targetPages) {
      return {
        label: gp.completed,
        toneClass: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    }

    if (p.pagesAheadOrBehind > 0) {
      const diff = this.formatNumber(p.pagesAheadOrBehind, 0);
      return {
        label: `${gp.aheadBy} ${diff} ${gp.pagesUnit}`,
        toneClass: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    }

    if (p.onTrackPages || p.pagesAheadOrBehind === 0) {
      return {
        label: gp.onTrack,
        toneClass: 'border-accent/30 bg-accent-soft text-accent-soft-text',
      };
    }

    const diff = this.formatNumber(Math.abs(p.pagesAheadOrBehind), 0);
    return {
      label: `${gp.behindBy} ${diff} ${gp.pagesUnit}`,
      toneClass: 'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300',
    };
  });

  protected readonly formattedCurrentPages = computed(() =>
    this.formatNumber(this.projection().currentPages, 0)
  );

  protected readonly formattedTargetPages = computed(() =>
    this.formatNumber(this.projection().targetPages, 0)
  );

  protected readonly formattedProjectedBooks = computed(() =>
    this.formatNumber(this.projection().projectedBooks, 0)
  );

  protected readonly formattedProjectedPages = computed(() =>
    this.formatNumber(this.projection().projectedPages, 0)
  );

  protected readonly formattedRequiredPagesPerDay = computed(() =>
    this.formatNumber(this.projection().requiredPagesPerDay, 0)
  );

  protected openEditModal(): void {
    this.isEditModalOpen.set(true);
  }

  protected closeEditModal(): void {
    this.isEditModalOpen.set(false);
  }

  protected onGoalsSaved(updated: AnnualGoalSavePayload): void {
    const saved = this.readingStats.saveGoals(updated);
    this.closeEditModal();
    if (saved) {
      this.uiState.showToast(this.i18n.t().stats.goalProjection.goalsUpdatedToast);
    }
  }

  private formatNumber(value: number, maxDecimals: number): string {
    return formatLocalizedNumber(value, this.i18n.intlLocale(), {
      maximumFractionDigits: maxDecimals,
    });
  }
}
