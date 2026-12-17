import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  LucideCheck,
  LucideDynamicIcon,
  LucideRotateCcw,
  LucideSlidersHorizontal,
  LucideSparkles,
} from '../../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import {
  ANALYTICS_BUILTIN_PRESETS,
  AnalyticsBuiltinPresetId,
} from '../../../../../core/models/analytics-layout.model';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { AnalyticsPeriodMode } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { UiSelectComponent, UiSelectOption } from '@shared/components/ui-select/ui-select';

@Component({
  selector: 'app-analytics-header',
  standalone: true,
  imports: [LucideDynamicIcon, UiSelectComponent],
  templateUrl: './analytics-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class AnalyticsHeaderComponent {
  private readonly analyticsService = inject(AnalyticsService);
  protected readonly appPreferences = inject(AppPreferencesService);
  protected readonly i18n = inject(I18nService);

  protected readonly SlidersHorizontal = LucideSlidersHorizontal;
  protected readonly Check = LucideCheck;
  protected readonly RotateCcw = LucideRotateCcw;
  protected readonly Sparkles = LucideSparkles;

  readonly editMode = input<boolean>(false);
  readonly showExportCard = input<boolean>(false);

  readonly editModeToggle = output<void>();
  readonly exportCard = output<void>();

  protected readonly periodMode = this.analyticsService.periodMode;
  protected readonly selectedYear = this.analyticsService.selectedYear;
  protected readonly availableYears = this.analyticsService.availableYears;
  protected readonly currentReferenceYear = computed(() =>
    this.analyticsService.referenceDate().getFullYear()
  );

  protected readonly activePreset = computed(() => this.appPreferences.analyticsLayout().preset);

  protected readonly presetOptions = computed(() => {
    const labels = this.i18n.t().stats.layout.presets;
    const map: Record<AnalyticsBuiltinPresetId, string> = {
      editorial: labels.editorial,
      minimalist: labels.minimalist,
      'deep-data': labels.deepData,
    };
    return ANALYTICS_BUILTIN_PRESETS.map((id) => ({ id, label: map[id] }));
  });

  protected readonly yearSelectOptions = computed<readonly UiSelectOption[]>(() =>
    this.availableYears().map((year) => ({
      value: String(year),
      label: String(year),
    }))
  );

  protected setPeriodMode(mode: AnalyticsPeriodMode): void {
    this.analyticsService.setPeriodMode(mode);
  }

  protected onYearSelectChange(value: string): void {
    const year = Number(value);
    if (Number.isFinite(year)) {
      this.analyticsService.selectYear(year);
    }
  }

  protected applyPreset(preset: AnalyticsBuiltinPresetId): void {
    this.appPreferences.applyAnalyticsPreset(preset);
  }

  protected resetLayout(): void {
    this.appPreferences.resetAnalyticsLayout();
  }
}
