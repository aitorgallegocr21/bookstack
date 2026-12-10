import { DOCUMENT, Injectable, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { DockPositionService } from '../../../core/services/dock-position.service';
import { StorageAdapterService } from '../../../core/services/storage-adapter.service';
import { ThemeService } from '../../../core/services/theme.service';
import {
  Book,
  DEFAULT_READING_GOALS,
  ReadingGoals,
  ReadingLog,
} from '../../books/models/book.model';
import {
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_VIEW_MODE,
} from '../../books/models/catalog-filter.model';
import { BooksService } from '../../books/services/books.service';
import { CatalogFilterService } from '../../books/services/catalog-filter.service';
import { EbookStorageService } from '../../books/services/ebook-storage.service';
import { ReadingLogService } from '../../books/services/reading-log.service';
import { ReadingStatsService } from '../../books/services/reading-stats.service';
import { SeriesMetadata } from '../../series/models/series.model';
import { SeriesService } from '../../series/services/series.service';
import {
  BackupPreferences,
  BookstackBackupEnvelope,
  ExportZipOptions,
  ImportConflictMode,
  ImportExecutionResult,
  ImportPreviewSummary,
  PersistentStorageRequestResult,
  StorageBreakdownSummary,
} from '../models/data-portability.model';
import { isEncryptedBackupPayload } from '../schemas/backup.schema';
import { encryptBackupPayload } from '../utils/backup-crypto.utils';
import {
  analyzeImportFileContent,
  buildBookstackBackupEnvelope,
  buildMergedCollections,
  computePostImportCoverageStats,
  decryptEncryptedBackupContent,
  mergeSeriesMetadata,
} from '../utils/backup-merge.utils';
import { parseCsvCatalog, serializeBooksToCsv } from '../utils/csv-catalog.utils';
import {
  computeStorageBreakdownSummary,
  queryStoragePersistenceStatus,
  requestNavigatorPersistentStorage,
  triggerBrowserFileDownload,
} from '../utils/storage-breakdown.utils';
import { createZipArchive } from '../utils/zip-archive.utils';
import {
  analyzeZipBackupArchive,
  buildStructuredEbookZipEntries,
  buildZipBackupArchive,
  restoreStagedZipEbooks,
} from '../utils/zip-backup.utils';

interface DataSnapshot {
  books: Book[];
  readingLogs: ReadingLog[];
  seriesMetadata: SeriesMetadata[];
  readingGoals: ReadingGoals;
  preferences: BackupPreferences;
}

export const MAX_BACKUP_FILE_BYTES = 100 * 1024 * 1024;

@Injectable({
  providedIn: 'root',
})
export class DataPortabilityService {
  private readonly document = inject(DOCUMENT);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly readingStatsService = inject(ReadingStatsService);
  private readonly seriesService = inject(SeriesService);
  private readonly catalogFilterService = inject(CatalogFilterService);
  private readonly storageAdapter = inject(StorageAdapterService);
  private readonly themeService = inject(ThemeService);
  private readonly dockPositionService = inject(DockPositionService);
  private readonly appPreferencesService = inject(AppPreferencesService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly i18n = inject(I18nService);

  async buildJsonBackupEnvelope(
    options: { includeCovers?: boolean } = {}
  ): Promise<BookstackBackupEnvelope> {
    await this.seriesService.ensureInitialized();
    return buildBookstackBackupEnvelope({
      books: this.booksService.books(),
      readingLogs: this.readingLogService.readingLogs(),
      seriesMetadata: this.seriesService.metadata(),
      readingGoals: this.readingStatsService.goals(),
      includeCovers: options.includeCovers ?? true,
      preferences: this.appPreferencesService.includePreferencesInBackup()
        ? this.captureCurrentPreferences()
        : undefined,
    });
  }

  async exportJsonBackup(options: { includeCovers?: boolean } = {}): Promise<string> {
    return JSON.stringify(await this.buildJsonBackupEnvelope(options), null, 2);
  }

  async downloadJsonBackup(): Promise<void> {
    this.downloadExportFile(
      await this.exportJsonBackup({ includeCovers: true }),
      'bookstack-backup-full',
      'json',
      'application/json;charset=utf-8'
    );
  }

  async downloadLightweightJsonBackup(): Promise<void> {
    this.downloadExportFile(
      await this.exportJsonBackup({ includeCovers: false }),
      'bookstack-backup-light',
      'json',
      'application/json;charset=utf-8'
    );
  }

  async exportZipBundle(options: ExportZipOptions = {}): Promise<Uint8Array> {
    const envelope = await this.buildJsonBackupEnvelope({ includeCovers: true });
    return buildZipBackupArchive(
      envelope,
      this.exportCsvCatalog(),
      options.includeEbooks
        ? {
            ensureInitialized: () => this.ebookStorage.ensureInitialized(),
            infos: () => Array.from(this.ebookStorage.ebookIndex().values()),
            getFile: (bookId) => this.ebookStorage.getFile(bookId),
          }
        : undefined
    );
  }

  async downloadZipBundle(options: ExportZipOptions = {}): Promise<void> {
    this.downloadExportFile(
      await this.exportZipBundle(options),
      'bookstack-bundle',
      'zip',
      'application/zip'
    );
  }

  async exportStructuredEbooksZip(): Promise<Uint8Array> {
    await this.ebookStorage.ensureInitialized();
    const entries = await buildStructuredEbookZipEntries(
      Array.from(this.ebookStorage.ebookIndex().values()),
      this.booksService.books(),
      {
        unknownAuthorLabel: this.i18n.t().settings.portability.unknownAuthorFallback,
        untitledBookLabel: this.i18n.t().settings.portability.untitledBookFallback,
      },
      (bookId) => this.ebookStorage.getFile(bookId)
    );
    return createZipArchive(entries);
  }

  async downloadStructuredEbooksZip(): Promise<void> {
    this.downloadExportFile(
      await this.exportStructuredEbooksZip(),
      'bookstack-ebooks-library',
      'zip',
      'application/zip',
      false
    );
  }

  async exportEncryptedJsonBackup(
    password: string,
    options: { includeCovers?: boolean } = {}
  ): Promise<string> {
    const json = await this.exportJsonBackup(options);
    return JSON.stringify(await encryptBackupPayload(json, password, 'json'), null, 2);
  }

  async downloadEncryptedJsonBackup(
    password: string,
    options: { includeCovers?: boolean } = {}
  ): Promise<void> {
    this.downloadExportFile(
      await this.exportEncryptedJsonBackup(password, options),
      'bookstack-backup-encrypted',
      'enc.json',
      'application/json;charset=utf-8'
    );
  }

  async exportEncryptedZipBackup(
    password: string,
    options: ExportZipOptions = {}
  ): Promise<string> {
    const zipBytes = await this.exportZipBundle(options);
    return JSON.stringify(await encryptBackupPayload(zipBytes, password, 'zip'), null, 2);
  }

  async downloadEncryptedZipBackup(
    password: string,
    options: ExportZipOptions = {}
  ): Promise<void> {
    this.downloadExportFile(
      await this.exportEncryptedZipBackup(password, options),
      'bookstack-bundle-encrypted',
      'enc.json',
      'application/json;charset=utf-8'
    );
  }

  exportCsvCatalog(): string {
    return serializeBooksToCsv(this.booksService.books());
  }

  downloadCsvCatalog(): void {
    this.downloadExportFile(
      this.exportCsvCatalog(),
      'bookstack-catalog',
      'csv',
      'text/csv;charset=utf-8'
    );
  }

  parseCsvCatalog(rawCsv: string): { validBooks: Book[]; invalidBooksCount: number } {
    return parseCsvCatalog(rawCsv);
  }

  detectEncryptedBackup(rawContent: string): boolean {
    try {
      return isEncryptedBackupPayload(JSON.parse(rawContent));
    } catch {
      return false;
    }
  }

  async decryptBackupFile(
    fileName: string,
    rawContent: string,
    password: string
  ): Promise<ImportPreviewSummary> {
    if (rawContent.length > MAX_BACKUP_FILE_BYTES) {
      throw new Error(`Backup file exceeds maximum allowed size (${MAX_BACKUP_FILE_BYTES} bytes).`);
    }
    const decrypted = await decryptEncryptedBackupContent(rawContent, password);
    if (decrypted.payloadType === 'zip') {
      return this.analyzeImportZipFile(fileName, decrypted.bytes);
    }
    return this.analyzeImportFile(fileName, decrypted.text ?? '');
  }

  analyzeImportFile(fileName: string, rawContent: string): ImportPreviewSummary {
    if (rawContent.length > MAX_BACKUP_FILE_BYTES) {
      throw new Error(`Backup file exceeds maximum allowed size (${MAX_BACKUP_FILE_BYTES} bytes).`);
    }
    return analyzeImportFileContent(fileName, rawContent, this.booksService.books());
  }

  async analyzeImportZipFile(
    fileName: string,
    zipBytes: Uint8Array
  ): Promise<ImportPreviewSummary> {
    if (zipBytes.byteLength > MAX_BACKUP_FILE_BYTES) {
      throw new Error(
        `ZIP backup file exceeds maximum allowed size (${MAX_BACKUP_FILE_BYTES} bytes).`
      );
    }
    return analyzeZipBackupArchive(fileName, zipBytes, this.booksService.books());
  }

  async executeImport(
    preview: ImportPreviewSummary,
    mode: ImportConflictMode,
    options: { applyPreferences?: boolean } = {}
  ): Promise<ImportExecutionResult> {
    const snapshot = await this.captureSnapshot();
    const shouldApplyPreferences = options.applyPreferences ?? true;

    try {
      let idRemap = new Map<string, string>();
      if (mode === 'overwrite') {
        await this.booksService.replaceAll(preview.validBooks);
        await this.readingLogService.replaceAll(preview.validReadingLogs);
        await this.seriesService.replaceAllMetadata(preview.validSeriesMetadata);
      } else {
        const merged = buildMergedCollections(
          snapshot.books,
          snapshot.readingLogs,
          preview.validBooks,
          preview.validReadingLogs
        );
        idRemap = merged.idRemap;
        const mergedSeriesMetadata = mergeSeriesMetadata(
          snapshot.seriesMetadata,
          preview.validSeriesMetadata
        );
        await this.booksService.replaceAll(merged.mergedBooks);
        await this.readingLogService.replaceAll(merged.mergedLogs);
        await this.seriesService.replaceAllMetadata(mergedSeriesMetadata);
      }

      const ebooksImported = await restoreStagedZipEbooks(
        preview.stagedEbooks ?? [],
        mode,
        idRemap,
        this.ebookStorage
      );
      const goalsRestored = preview.readingGoals
        ? this.readingStatsService.saveGoals(preview.readingGoals)
        : false;
      const preferencesRestored =
        Boolean(preview.preferences) && shouldApplyPreferences
          ? (this.applyPreferences(preview.preferences!), true)
          : false;
      const coverageStats = computePostImportCoverageStats(this.booksService.books());

      return {
        mode,
        format: preview.format,
        booksImported: preview.validBooks.length,
        logsImported: preview.validReadingLogs.length,
        seriesMetadataImported: preview.validSeriesMetadata.length,
        skippedRecords:
          preview.invalidBooksCount + preview.invalidLogsCount + preview.invalidSeriesMetadataCount,
        goalsRestored,
        preferencesRestored,
        ...coverageStats,
        ebooksImported,
      };
    } catch (error) {
      await this.restoreSnapshot(snapshot);
      throw error;
    }
  }

  async clearReadingSessionsOnly(): Promise<void> {
    await this.readingLogService.clearAll();
  }

  async factoryResetAllData(): Promise<void> {
    await this.booksService.clearAll();
    await this.readingLogService.clearAll();
    await this.seriesService.clearAllMetadata();
    this.readingStatsService.saveGoals({
      ...DEFAULT_READING_GOALS,
      year: new Date().getFullYear(),
    });
    this.i18n.setLocale('es');
    this.catalogFilterService.setViewMode(DEFAULT_CATALOG_VIEW_MODE);
    this.catalogFilterService.setSortOption(DEFAULT_CATALOG_SORT);
  }

  async requestPersistentStorage(): Promise<PersistentStorageRequestResult> {
    return requestNavigatorPersistentStorage();
  }

  async computeStorageBreakdown(): Promise<StorageBreakdownSummary> {
    await Promise.all([
      this.seriesService.ensureInitialized(),
      this.ebookStorage.ensureInitialized(),
    ]);
    const [usingIndexedDb, quotaEstimate, persistenceStatus] = await Promise.all([
      this.storageAdapter.isUsingIndexedDb(),
      this.storageAdapter.estimateBrowserQuota(),
      queryStoragePersistenceStatus(),
    ]);

    return computeStorageBreakdownSummary({
      books: this.booksService.books(),
      readingLogs: this.readingLogService.readingLogs(),
      seriesMetadata: this.seriesService.metadata(),
      readingGoals: this.readingStatsService.goals(),
      preferences: this.captureCurrentPreferences(),
      ebookFilesBytes: this.ebookStorage.totalBytes(),
      ebookFilesCount: this.ebookStorage.fileCount(),
      usingIndexedDb,
      quotaEstimate,
      persistenceStatus,
      indexedDbInfo: this.storageAdapter.getDatabaseDiagnostics(),
    });
  }

  private captureCurrentPreferences(): BackupPreferences {
    return {
      locale: this.i18n.locale(),
      theme: this.themeService.themeMode(),
      accent: this.themeService.accent(),
      desktopDockPosition: this.dockPositionService.desktopPosition(),
      mobileDockPosition: this.dockPositionService.mobilePosition(),
      catalogViewMode: this.catalogFilterService.viewMode(),
      catalogSort: this.catalogFilterService.sortOption(),
      appPreferences: { ...this.appPreferencesService.preferences() },
      confirmSuppressions: [...this.confirmDialogService.suppressedKeys()],
    };
  }

  private async captureSnapshot(): Promise<DataSnapshot> {
    await this.seriesService.ensureInitialized();
    return {
      books: [...this.booksService.books()],
      readingLogs: [...this.readingLogService.readingLogs()],
      seriesMetadata: [...this.seriesService.metadata()],
      readingGoals: { ...this.readingStatsService.goals() },
      preferences: this.captureCurrentPreferences(),
    };
  }

  private async restoreSnapshot(snapshot: DataSnapshot): Promise<void> {
    try {
      await this.booksService.replaceAll(snapshot.books);
      await this.readingLogService.replaceAll(snapshot.readingLogs);
      await this.seriesService.replaceAllMetadata(snapshot.seriesMetadata);
      this.readingStatsService.saveGoals(snapshot.readingGoals);
      this.applyPreferences(snapshot.preferences);
    } catch (rollbackError) {
      console.error('[DataPortabilityService] Snapshot rollback failed:', rollbackError);
    }
  }

  private applyPreferences(preferences: BackupPreferences): void {
    if (preferences.locale) this.i18n.setLocale(preferences.locale);
    if (preferences.theme) this.themeService.setTheme(preferences.theme);
    if (preferences.accent) this.themeService.setAccent(preferences.accent);
    if (preferences.desktopDockPosition) {
      this.dockPositionService.setDesktopPosition(preferences.desktopDockPosition);
    }
    if (preferences.mobileDockPosition) {
      this.dockPositionService.setMobilePosition(preferences.mobileDockPosition);
    }
    if (preferences.catalogViewMode) {
      this.catalogFilterService.setViewMode(preferences.catalogViewMode);
    }
    if (preferences.catalogSort) this.catalogFilterService.setSortOption(preferences.catalogSort);
    if (preferences.appPreferences) {
      this.appPreferencesService.updatePreferences(preferences.appPreferences);
    }
    if (preferences.confirmSuppressions) {
      this.confirmDialogService.resetSuppressed();
      for (const key of preferences.confirmSuppressions) {
        this.confirmDialogService.setSuppressed(key, true);
      }
    }
  }

  private downloadExportFile(
    content: string | Uint8Array,
    prefix: string,
    extension: string,
    mimeType: string,
    markBackup = true
  ): void {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerBrowserFileDownload(this.document, content, `${prefix}-${stamp}.${extension}`, mimeType);
    if (markBackup) {
      this.appPreferencesService.markBackupExported();
    }
  }
}
