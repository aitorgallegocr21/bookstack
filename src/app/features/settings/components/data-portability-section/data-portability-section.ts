import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { getDateTimeFormatter } from '../../../../core/utils/date-formatter';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { BooksService } from '../../../books/services/books.service';
import { EbookStorageService } from '../../../books/services/ebook-storage.service';
import { ReadingLogService } from '../../../books/services/reading-log.service';
import {
  ImportConflictMode,
  ImportExecutionResult,
  ImportPreviewSummary,
} from '../../models/data-portability.model';
import { CoverEnrichmentService } from '../../services/cover-enrichment.service';
import { DataPortabilityService } from '../../services/data-portability.service';
import {
  BACKUP_MIN_PASSWORD_LENGTH,
  BackupCryptoError,
  isWebCryptoAvailable,
} from '../../utils/backup-crypto.utils';
import { evaluatePassphraseStrength } from '../../utils/passphrase-strength.utils';

const MAX_BACKUP_FILE_BYTES = 100 * 1024 * 1024;

interface PendingEncryptedBackup {
  fileName: string;
  rawContent: string;
}

@Component({
  selector: 'app-data-portability-section',
  standalone: true,
  templateUrl: './data-portability-section.html',
  styles: [
    `
      .passphrase-meter-fill {
        transition:
          width 200ms ease-out,
          background-color 200ms ease-out;
      }

      :host-context(html[data-reduced-motion='reduce']) .passphrase-meter-fill {
        transition: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .passphrase-meter-fill {
          transition: none;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class DataPortabilitySectionComponent {
  private readonly dataPortabilityService = inject(DataPortabilityService);
  private readonly coverEnrichmentService = inject(CoverEnrichmentService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  private readonly readingLogService = inject(ReadingLogService);
  protected readonly appPreferences = inject(AppPreferencesService);
  protected readonly i18n = inject(I18nService);

  readonly dataChanged = output<void>();
  readonly requestCoverEnrichment = output<void>();

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly previewSummary = signal<ImportPreviewSummary | null>(null);
  readonly pendingEncryptedBackup = signal<PendingEncryptedBackup | null>(null);
  readonly decryptPassword = signal<string>('');
  readonly showDecryptPassword = signal<boolean>(false);
  readonly isDecrypting = signal<boolean>(false);
  readonly conflictMode = signal<ImportConflictMode>('merge');
  readonly autoEnrichOnImport = signal<boolean>(true);
  readonly restorePreferences = signal<boolean>(true);
  readonly isImporting = signal<boolean>(false);
  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly lastImportResult = signal<ImportExecutionResult | null>(null);

  readonly encryptionEnabled = signal<boolean>(false);
  readonly exportPassword = signal<string>('');
  readonly exportConfirmPassword = signal<string>('');
  readonly showExportPassword = signal<boolean>(false);
  readonly showExportConfirmPassword = signal<boolean>(false);
  readonly isExporting = signal<boolean>(false);
  readonly includeEbooksInZip = signal<boolean>(false);

  readonly ebookCount = this.ebookStorage.fileCount;
  readonly ebookTotalBytes = this.ebookStorage.totalBytes;
  readonly formattedEbookSize = computed(() => this.formatBytesLabel(this.ebookTotalBytes()));
  readonly includeEbooksLabel = computed(() =>
    this.i18n
      .t()
      .settings.portability.includeEbooksInZipLabel.replace('{count}', String(this.ebookCount()))
      .replace('{size}', this.formattedEbookSize())
  );

  readonly webCryptoSupported = isWebCryptoAvailable();
  readonly minPasswordLength = BACKUP_MIN_PASSWORD_LENGTH;

  readonly passphraseEvaluation = computed(() => evaluatePassphraseStrength(this.exportPassword()));
  readonly passwordStrength = computed(() => this.passphraseEvaluation().level);
  readonly passphraseLevelLabel = computed(() => {
    const portability = this.i18n.t().settings.portability;
    switch (this.passphraseEvaluation().level) {
      case 'strong':
        return portability.encryptionStrengthStrong;
      case 'good':
        return portability.encryptionStrengthGood;
      case 'fair':
        return portability.encryptionStrengthFair;
      default:
        return portability.encryptionStrengthWeak;
    }
  });
  readonly passphraseHintLabels = computed(() => {
    const hintsDict = this.i18n.t().settings.portability.passphraseHints;
    return this.passphraseEvaluation()
      .hints.slice(0, 2)
      .map((hint) => hintsDict[hint]);
  });
  readonly passwordsMismatch = computed(
    () =>
      this.exportConfirmPassword().length > 0 &&
      this.exportPassword() !== this.exportConfirmPassword()
  );
  readonly isExportPasswordValid = computed(
    () =>
      !this.encryptionEnabled() ||
      (this.webCryptoSupported &&
        this.exportPassword().length >= BACKUP_MIN_PASSWORD_LENGTH &&
        this.exportPassword() === this.exportConfirmPassword())
  );

  readonly formattedLastBackupDate = computed(() => {
    const raw = this.appPreferences.lastBackupExportedAt();
    if (!raw) {
      return this.i18n.t().settings.portability.lastBackupNever;
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return this.i18n.t().settings.portability.lastBackupNever;
    }
    const locale = this.i18n.locale() === 'en' ? 'en-US' : 'es-ES';
    return getDateTimeFormatter(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsed);
  });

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

  toggleEncryptionEnabled(): void {
    const next = !this.encryptionEnabled();
    this.encryptionEnabled.set(next);
    if (!next) {
      this.clearExportPasswordState();
    }
    this.errorMessage.set(null);
  }

  onExportPasswordInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.exportPassword.set(input?.value ?? '');
  }

  onExportConfirmPasswordInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.exportConfirmPassword.set(input?.value ?? '');
  }

  toggleShowExportPassword(): void {
    this.showExportPassword.update((v) => !v);
  }

  toggleShowExportConfirmPassword(): void {
    this.showExportConfirmPassword.update((v) => !v);
  }

  onDecryptPasswordInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.decryptPassword.set(input?.value ?? '');
  }

  toggleShowDecryptPassword(): void {
    this.showDecryptPassword.update((v) => !v);
  }

  toggleIncludeEbooksInZip(): void {
    this.includeEbooksInZip.update((v) => !v);
  }

  async onExportZip(): Promise<void> {
    const includeEbooks = this.includeEbooksInZip() && this.ebookCount() > 0;
    await this.runExport({
      encryptedSuccessMessage: this.i18n.t().settings.portability.exportSuccessEncryptedZip,
      plainSuccessMessage: this.i18n.t().settings.portability.exportSuccessZip,
      encryptedExport: (password) =>
        includeEbooks
          ? this.dataPortabilityService.downloadEncryptedZipBackup(password, {
              includeEbooks: true,
            })
          : this.dataPortabilityService.downloadEncryptedZipBackup(password),
      plainExport: () =>
        includeEbooks
          ? this.dataPortabilityService.downloadZipBundle({ includeEbooks: true })
          : this.dataPortabilityService.downloadZipBundle(),
    });
  }

  async onExportStructuredEbooksZip(): Promise<void> {
    if (this.ebookCount() === 0 || this.isExporting()) {
      return;
    }

    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.isExporting.set(true);

    try {
      await this.dataPortabilityService.downloadStructuredEbooksZip();
      this.statusMessage.set(this.i18n.t().settings.portability.exportSuccessEbookLibrary);
    } catch {
      this.errorMessage.set(this.i18n.t().settings.portability.exportErrorGeneric);
    } finally {
      this.isExporting.set(false);
    }
  }

  async onExportJson(): Promise<void> {
    await this.runExport({
      encryptedSuccessMessage: this.i18n.t().settings.portability.exportSuccessEncryptedJson,
      plainSuccessMessage: this.i18n.t().settings.portability.exportSuccessJson,
      encryptedExport: (password) =>
        this.dataPortabilityService.downloadEncryptedJsonBackup(password, { includeCovers: true }),
      plainExport: () => this.dataPortabilityService.downloadJsonBackup(),
    });
  }

  async onExportLightJson(): Promise<void> {
    await this.runExport({
      encryptedSuccessMessage: this.i18n.t().settings.portability.exportSuccessEncryptedJson,
      plainSuccessMessage: this.i18n.t().settings.portability.exportSuccessLightJson,
      encryptedExport: (password) =>
        this.dataPortabilityService.downloadEncryptedJsonBackup(password, {
          includeCovers: false,
        }),
      plainExport: () => this.dataPortabilityService.downloadLightweightJsonBackup(),
    });
  }

  private async runExport(options: {
    encryptedSuccessMessage: string;
    plainSuccessMessage: string;
    encryptedExport: (password: string) => Promise<void>;
    plainExport: () => Promise<void>;
  }): Promise<void> {
    this.errorMessage.set(null);
    this.lastImportResult.set(null);

    if (this.encryptionEnabled()) {
      const password = this.validateExportPassword();
      if (!password) {
        return;
      }
      this.isExporting.set(true);
      try {
        await options.encryptedExport(password);
        this.statusMessage.set(options.encryptedSuccessMessage);
      } catch {
        this.errorMessage.set(this.i18n.t().settings.portability.encryptionUnavailableError);
      } finally {
        this.isExporting.set(false);
        this.clearExportPasswordState();
      }
      return;
    }

    this.isExporting.set(true);
    try {
      await options.plainExport();
      this.statusMessage.set(options.plainSuccessMessage);
    } catch {
      this.errorMessage.set(this.i18n.t().settings.portability.exportErrorGeneric);
    } finally {
      this.isExporting.set(false);
    }
  }

  onExportCsv(): void {
    this.errorMessage.set(null);
    this.lastImportResult.set(null);
    this.dataPortabilityService.downloadCsvCatalog();
    this.statusMessage.set(this.i18n.t().settings.portability.exportSuccessCsv);
  }

  triggerFilePicker(): void {
    this.fileInput()?.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.lastImportResult.set(null);
    this.pendingEncryptedBackup.set(null);
    this.decryptPassword.set('');
    this.showDecryptPassword.set(false);

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      this.previewSummary.set(null);
      this.errorMessage.set(this.i18n.t().settings.portability.importErrorInvalidFile);
      this.resetFileInput();
      return;
    }

    try {
      const isZipFile = await this.isZipArchiveFile(file);

      if (isZipFile) {
        const preview = await this.dataPortabilityService.analyzeImportZipFile(
          file.name,
          new Uint8Array(await this.readFileAsArrayBuffer(file))
        );
        this.applyParsedPreview(preview);
        return;
      }

      const rawText = await this.readFileAsText(file);
      if (this.dataPortabilityService.detectEncryptedBackup(rawText)) {
        this.previewSummary.set(null);
        this.pendingEncryptedBackup.set({ fileName: file.name, rawContent: rawText });
        return;
      }

      const preview = this.dataPortabilityService.analyzeImportFile(file.name, rawText);
      this.applyParsedPreview(preview);
    } catch {
      this.previewSummary.set(null);
      this.errorMessage.set(this.i18n.t().settings.portability.importErrorInvalidFile);
    } finally {
      this.resetFileInput();
    }
  }

  async unlockEncryptedBackup(): Promise<void> {
    const pending = this.pendingEncryptedBackup();
    const password = this.decryptPassword();
    if (!pending || !password || this.isDecrypting()) {
      return;
    }

    this.isDecrypting.set(true);
    this.errorMessage.set(null);

    try {
      const preview = await this.dataPortabilityService.decryptBackupFile(
        pending.fileName,
        pending.rawContent,
        password
      );
      this.pendingEncryptedBackup.set(null);
      this.decryptPassword.set('');
      this.showDecryptPassword.set(false);
      this.applyParsedPreview(preview);
    } catch (err) {
      if (err instanceof BackupCryptoError && err.code === 'UNSUPPORTED_FORMAT') {
        this.errorMessage.set(this.i18n.t().settings.portability.decryptErrorUnsupportedFormat);
      } else {
        this.errorMessage.set(this.i18n.t().settings.portability.decryptErrorInvalidPassword);
      }
    } finally {
      this.isDecrypting.set(false);
    }
  }

  cancelEncryptedPrompt(): void {
    this.pendingEncryptedBackup.set(null);
    this.decryptPassword.set('');
    this.showDecryptPassword.set(false);
    this.errorMessage.set(null);
  }

  private applyParsedPreview(preview: ImportPreviewSummary): void {
    if (preview.validBooks.length === 0 && preview.validReadingLogs.length === 0) {
      this.previewSummary.set(null);
      this.errorMessage.set(this.i18n.t().settings.portability.importErrorNoValidRecords);
      return;
    }

    this.previewSummary.set(preview);
    this.conflictMode.set('merge');
    this.autoEnrichOnImport.set(true);
    this.restorePreferences.set(true);
  }

  private validateExportPassword(): string | null {
    if (!this.webCryptoSupported) {
      this.errorMessage.set(this.i18n.t().settings.portability.encryptionUnavailableError);
      return null;
    }
    const password = this.exportPassword();
    if (password.length < BACKUP_MIN_PASSWORD_LENGTH) {
      this.errorMessage.set(this.i18n.t().settings.portability.encryptionMinLengthHint);
      return null;
    }
    if (password !== this.exportConfirmPassword()) {
      this.errorMessage.set(this.i18n.t().settings.portability.encryptionMismatchError);
      return null;
    }
    return password;
  }

  private clearExportPasswordState(): void {
    this.exportPassword.set('');
    this.exportConfirmPassword.set('');
    this.showExportPassword.set(false);
    this.showExportConfirmPassword.set(false);
  }

  setConflictMode(mode: ImportConflictMode): void {
    this.conflictMode.set(mode);
  }

  onAutoEnrichChange(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.autoEnrichOnImport.set(Boolean(input?.checked));
  }

  onRestorePreferencesChange(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.restorePreferences.set(Boolean(input?.checked));
  }

  toggleIncludePreferencesInBackup(): void {
    const current = this.appPreferences.includePreferencesInBackup();
    this.appPreferences.updatePreferences({ includePreferencesInBackup: !current });
  }

  async confirmImport(): Promise<void> {
    const preview = this.previewSummary();
    if (!preview || this.isImporting() || preview.integrityStatus === 'corrupted') {
      return;
    }

    const existingBooksCount = this.booksService.books().length;
    if (this.conflictMode() === 'overwrite' && existingBooksCount > 0) {
      const t = this.i18n.t();
      const existingLogsCount = this.readingLogService.readingLogs().length;
      const confirmed = await this.confirmDialogService.confirm({
        title: t.settings.portability.confirmOverwriteTitle,
        message: t.settings.portability.confirmOverwriteMessage,
        confirmLabel: t.settings.portability.confirmOverwriteAction,
        cancelLabel: t.confirmDialog.cancel,
        severity: 'danger',
        entityPreview: {
          title: t.settings.portability.confirmOverwritePreviewTitle,
          subtitle: t.settings.portability.confirmOverwritePreviewSubtitle
            .replace('{books}', String(existingBooksCount))
            .replace('{logs}', String(existingLogsCount)),
        },
      });
      if (!confirmed) {
        return;
      }
    }

    this.isImporting.set(true);
    this.errorMessage.set(null);
    this.statusMessage.set(null);

    try {
      const result = await this.dataPortabilityService.executeImport(preview, this.conflictMode(), {
        applyPreferences: this.restorePreferences(),
      });
      const shouldAutoEnrich =
        this.autoEnrichOnImport() &&
        (result.incompleteMetadataCount > 0 || result.missingCoversCount > 0);
      this.previewSummary.set(null);
      this.conflictMode.set('merge');
      this.lastImportResult.set(result);
      this.statusMessage.set(this.i18n.t().settings.portability.importSuccessMessage);
      this.dataChanged.emit();
      if (shouldAutoEnrich) {
        this.requestCoverEnrichment.emit();
        void this.coverEnrichmentService.runIntegralEnrichment();
      }
    } catch {
      this.errorMessage.set(this.i18n.t().settings.portability.importErrorExecution);
    } finally {
      this.isImporting.set(false);
    }
  }

  cancelImport(): void {
    if (this.isImporting()) {
      return;
    }
    this.previewSummary.set(null);
    this.conflictMode.set('merge');
    this.errorMessage.set(null);
    this.resetFileInput();
  }

  dismissStatus(): void {
    this.statusMessage.set(null);
    this.lastImportResult.set(null);
  }

  onRequestCoverEnrichment(): void {
    this.requestCoverEnrichment.emit();
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }

  private resetFileInput(): void {
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  private async readFileAsText(file: File): Promise<string> {
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error ?? new Error('Unable to read file'));
      reader.readAsText(file);
    });
  }

  private async isZipArchiveFile(file: File): Promise<boolean> {
    if (
      file.name.toLowerCase().endsWith('.zip') ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed'
    ) {
      return true;
    }

    if (file.size >= 4 && typeof file.slice === 'function') {
      const header = new Uint8Array(await this.readFileAsArrayBuffer(file.slice(0, 4)));
      return (
        header.length >= 4 &&
        header[0] === 0x50 &&
        header[1] === 0x4b &&
        header[2] === 0x03 &&
        header[3] === 0x04
      );
    }

    return false;
  }

  formatCorruptedIntegrityDescription(paths?: string[]): string {
    const joined = paths && paths.length > 0 ? paths.join(', ') : 'backup.json';
    return this.i18n
      .t()
      .settings.portability.zipIntegrityCorruptedDescription.replace('{paths}', joined);
  }

  formatBytesLabel(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) {
      return '0 B';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  private async readFileAsArrayBuffer(file: Blob): Promise<ArrayBuffer> {
    if (typeof file.arrayBuffer === 'function') {
      return file.arrayBuffer();
    }
    return new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result);
        } else {
          reject(new Error('Unable to read binary file'));
        }
      };
      reader.onerror = () => reject(reader.error ?? new Error('Unable to read binary file'));
      reader.readAsArrayBuffer(file);
    });
  }
}
