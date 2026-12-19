import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { StreakInfo } from '@domain/books/models/book.model';
import { resolveStreakTier } from '../../utils/streak-tier.utils';

@Component({
  selector: 'app-reading-streak-widget',
  standalone: true,
  templateUrl: './reading-streak-widget.html',
  styleUrl: './reading-streak-widget.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full w-full',
  },
})
export class ReadingStreakWidgetComponent {
  protected readonly i18n = inject(I18nService);
  private readonly appPreferences = inject(AppPreferencesService);

  readonly streakInfo = input.required<StreakInfo>();

  protected readonly streakTier = computed(() =>
    resolveStreakTier(this.streakInfo().currentStreak)
  );
  protected readonly isMotionReduced = computed(
    () => this.appPreferences.reducedMotion() === 'reduce'
  );
  protected readonly tierCopy = computed(
    () => this.i18n.t().dashboard.streakTiers[this.streakTier().id]
  );

  protected getDayLetter(key: StreakInfo['weeklyActivity'][number]['dayKey']): string {
    return this.i18n.t().dashboard.weekDays[key];
  }
}
