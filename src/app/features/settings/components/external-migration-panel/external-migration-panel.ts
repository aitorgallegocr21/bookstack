import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import {
  LucideArrowLeftRight,
  LucideDownload,
  LucideDynamicIcon,
  LucideUpload,
} from '@core/icons/lucide-icons';
import { ExternalCsvPresetId } from '../../models/data-portability.model';
import { DataPortabilityService } from '../../services/data-portability.service';

@Component({
  selector: 'app-external-migration-panel',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './external-migration-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'external-migration',
    'data-setting-id': 'external-migration',
    class: 'block',
  },
})
export class ExternalMigrationPanelComponent {
  protected readonly i18n = inject(I18nService);
  private readonly dataPortability = inject(DataPortabilityService);

  readonly arrowLeftRightIcon = LucideArrowLeftRight;
  readonly downloadIcon = LucideDownload;
  readonly uploadIcon = LucideUpload;

  readonly requestCsvImport = output<ExternalCsvPresetId>();
  readonly statusChange = output<string>();
  readonly errorChange = output<string>();
  readonly clearFeedback = output<void>();

  readonly isExportingGoodreadsCsv = signal(false);

  triggerExternalImport(preset: ExternalCsvPresetId): void {
    this.clearFeedback.emit();
    this.requestCsvImport.emit(preset);
  }

  exportGoodreadsCsv(): void {
    this.clearFeedback.emit();
    this.isExportingGoodreadsCsv.set(true);
    try {
      this.dataPortability.downloadGoodreadsCsvCatalog();
      this.statusChange.emit(this.i18n.t().settings.portability.exportSuccessGoodreadsCsv);
    } catch {
      this.errorChange.emit(this.i18n.t().settings.portability.exportErrorGeneric);
    } finally {
      this.isExportingGoodreadsCsv.set(false);
    }
  }
}
