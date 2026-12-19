import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { LucideDynamicIcon, LucideEye, LucideEyeOff, LucideLock } from '@core/icons/lucide-icons';
import {
  ImportConflictMode,
  ImportPreviewSummary,
  ImportSourcePresetId,
} from '../../models/data-portability.model';
import { formatBytesLabel } from '../../utils/data-portability-format.utils';
import type { PendingEncryptedBackup } from '../backup-import-panel/backup-import-panel';

@Component({
  selector: 'app-import-workspace',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './import-workspace.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ImportWorkspaceComponent {
  protected readonly i18n = inject(I18nService);

  protected readonly lockIcon = LucideLock;
  protected readonly eyeIcon = LucideEye;
  protected readonly eyeOffIcon = LucideEyeOff;
  protected readonly formatBytesLabel = formatBytesLabel;

  readonly pendingEncryptedBackup = input<PendingEncryptedBackup | null>(null);
  readonly decryptPassword = input<string>('');
  readonly showDecryptPassword = input<boolean>(false);
  readonly isDecrypting = input<boolean>(false);
  readonly previewSummary = input<ImportPreviewSummary | null>(null);
  readonly conflictMode = input<ImportConflictMode>('merge');
  readonly autoEnrichOnImport = input<boolean>(true);
  readonly restorePreferences = input<boolean>(true);
  readonly isImporting = input<boolean>(false);

  readonly decryptPasswordInput = output<Event>();
  readonly toggleShowDecryptPassword = output<void>();
  readonly unlockEncryptedBackup = output<void>();
  readonly cancelEncryptedPrompt = output<void>();
  readonly conflictModeChange = output<ImportConflictMode>();
  readonly autoEnrichChange = output<Event>();
  readonly restorePreferencesChange = output<Event>();
  readonly confirmImport = output<void>();
  readonly cancelImport = output<void>();

  readonly skippedRecordsCount = computed(() => {
    const preview = this.previewSummary();
    if (!preview) {
      return 0;
    }
    return (
      preview.invalidBooksCount + preview.invalidLogsCount + preview.invalidSeriesMetadataCount
    );
  });

  readonly previewHasIncompleteOrMissing = computed(() => {
    const preview = this.previewSummary();
    if (!preview) {
      return false;
    }
    return preview.validBooks.some(
      (book) =>
        !book.coverUrl ||
        book.totalPages <= 1 ||
        !book.publicationYear ||
        !book.publisher ||
        !book.isbn
    );
  });

  readonly detectedSourcePresetLabel = computed(() => {
    const preset = this.previewSummary()?.detectedSourcePreset;
    if (!preset) {
      return null;
    }
    return this.resolvePresetLabel(preset);
  });

  formatCorruptedIntegrityDescription(paths?: string[]): string {
    const joined = paths && paths.length > 0 ? paths.join(', ') : 'backup.json';
    return this.i18n
      .t()
      .settings.portability.zipIntegrityCorruptedDescription.replace('{paths}', joined);
  }

  private resolvePresetLabel(preset: ImportSourcePresetId): string {
    const portability = this.i18n.t().settings.portability;
    switch (preset) {
      case 'goodreads':
        return portability.presetSourceGoodreads;
      case 'storygraph':
        return portability.presetSourceStorygraph;
      case 'calibre':
        return portability.presetSourceCalibre;
      case 'pawlum-book-share':
        return portability.presetSourceBookShare;
      case 'pawlum-saga-share':
        return portability.presetSourceSagaShare;
    }
  }
}
