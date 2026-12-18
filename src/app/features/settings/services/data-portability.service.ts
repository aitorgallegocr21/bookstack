import { DOCUMENT, Injectable, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { BookCoverRecord } from '../../../core/models/cover-blob.model';
import { DEFAULT_SAGA_SORT } from '../../../core/models/series-preferences.model';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { CoverBlobService } from '../../../core/services/cover-blob.service';
import { CoverColorService } from '../../../core/services/cover-color.service';
import { DockPositionService } from '../../../core/services/dock-position.service';
import { StorageAdapterService } from '../../../core/services/storage-adapter.service';
import { TabSyncService } from '../../../core/services/tab-sync.service';
import { ThemeService } from '../../../core/services/theme.service';
import { UiStateService } from '../../../core/services/ui-state.service';
import {
  buildIdbCoverUrl,
  dataUrlToCoverBlob,
  extractIdbCoverBookId,
  isIdbCoverUrl,
} from '../../../core/utils/cover-blob.utils';
import {
  Book,
  DEFAULT_READING_GOALS,
  ReadingGoals,
  ReadingLog,
} from '@domain/books/models/book.model';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import {
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_VIEW_MODE,
} from '../../books/models/catalog-filter.model';
import { BookMetadataService } from '../../books/services/book-metadata.service';
import { BooksService } from '@domain/books/services/books.service';
import { CatalogFilterService } from '../../books/services/catalog-filter.service';
import { EbookStorageService } from '@domain/books/services/ebook-storage.service';
import { ReadingAnnotationsService } from '@domain/books/services/reading-annotations.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ReadingStatsService } from '@domain/books/services/reading-stats.service';
import { SeriesMetadata } from '@domain/series/models/series.model';
import { SeriesService } from '@domain/series/services/series.service';
import {
  BackupPreferences,
  BookstackBackupEnvelope,
  ExportZipOptions,
  ExternalCsvPresetId,
  ImportConflictMode,
  ImportExecutionResult,
  ImportPreviewSummary,
  PersistentStorageRequestResult,
  StorageBreakdownSummary,
} from '../models/data-portability.model';
import { isEncryptedBackupPayload } from '../schemas/backup.schema';
import {
  analyzeImportFileContent,
  buildBookstackBackupEnvelope,
  buildMergedCollections,
  computePostImportCoverageStats,
  decryptEncryptedBackupContent,
  mergeReadingAnnotations,
  mergeSeriesMetadata,
} from '../utils/backup-merge.utils';
import { parseCsvCatalog, serializeBooksToCsv } from '../utils/csv-catalog.utils';
import { exportBooksToGoodreadsCsv } from '../utils/csv-external-presets.utils';
import {
  computeStorageBreakdownSummary,
  queryStoragePersistenceStatus,
  requestNavigatorPersistentStorage,
  triggerBrowserFileDownload,
} from '../utils/storage-breakdown.utils';
import {
  analyzeZipBackupArchive,
  buildStructuredEbookZipEntries,
  buildZipBackupArchive,
  restoreStagedZipEbooks,
} from '../utils/zip-backup.utils';
import { PortabilityWorkerService } from './portability-worker.service';

interface DataSnapshot {
  books: Book[];
  readingLogs: ReadingLog[];
  annotations: ReadingAnnotation[];
  seriesMetadata: SeriesMetadata[];
  readingGoals: ReadingGoals;
  preferences: BackupPreferences;
  coverBlobs?: BookCoverRecord[];
}

export const MAX_BACKUP_FILE_BYTES = 100 * 1024 * 1024;

@Injectable({
  providedIn: 'root',
})
export class DataPortabilityService {
  private readonly document = inject(DOCUMENT);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  private readonly readingAnnotationsService = inject(ReadingAnnotationsService);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly readingStatsService = inject(ReadingStatsService);
  private readonly seriesService = inject(SeriesService);
  private readonly catalogFilterService = inject(CatalogFilterService);
  private readonly storageAdapter = inject(StorageAdapterService);
  private readonly themeService = inject(ThemeService);
  private readonly portabilityWorker = inject(PortabilityWorkerService);
  private readonly dockPositionService = inject(DockPositionService);
  private readonly appPreferencesService = inject(AppPreferencesService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly coverBlobService = inject(CoverBlobService);
  private readonly coverColorService = inject(CoverColorService);
  private readonly bookMetadataService = inject(BookMetadataService);
  private readonly uiStateService = inject(UiStateService);
  private readonly i18n = inject(I18nService);
  private readonly tabSync = inject(TabSyncService);

  async buildJsonBackupEnvelope(
    options: { includeCovers?: boolean } = {}
  ): Promise<BookstackBackupEnvelope> {
    await Promise.all([
      this.seriesService.ensureInitialized(),
      this.readingAnnotationsService.ensureInitialized(),
    ]);
    const includeCovers = options.includeCovers ?? true;
    const rawBooks = this.booksService.books();
    const books = includeCovers ? await this.hydrateIdbCoversForJson(rawBooks) : rawBooks;

    return buildBookstackBackupEnvelope({
      books,
      readingLogs: this.readingLogService.readingLogs(),
      annotations: this.readingAnnotationsService.annotations(),
      seriesMetadata: this.seriesService.metadata(),
      readingGoals: this.readingStatsService.goals(),
      includeCovers,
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
    await Promise.all([
      this.seriesService.ensureInitialized(),
      this.readingAnnotationsService.ensureInitialized(),
    ]);
    const envelope = buildBookstackBackupEnvelope({
      books: this.booksService.books(),
      readingLogs: this.readingLogService.readingLogs(),
      annotations: this.readingAnnotationsService.annotations(),
      seriesMetadata: this.seriesService.metadata(),
      readingGoals: this.readingStatsService.goals(),
      includeCovers: true,
      preferences: this.appPreferencesService.includePreferencesInBackup()
        ? this.captureCurrentPreferences()
        : undefined,
    });
    return buildZipBackupArchive(
      envelope,
      this.exportCsvCatalog(),
      options.includeEbooks
        ? {
            ensureInitialized: () => this.ebookStorage.ensureInitialized(),
            infos: () => Array.from(this.ebookStorage.ebookIndex().values()),
            getFile: (bookId) => this.ebookStorage.getFile(bookId),
          }
        : undefined,
      {
        getCover: (bookId) => this.coverBlobService.getCoverRecord(bookId),
      },
      (entries) => this.portabilityWorker.createZip(entries)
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
    return this.portabilityWorker.createZip(entries);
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
    return JSON.stringify(
      await this.portabilityWorker.encryptBackup(json, password, 'json'),
      null,
      2
    );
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
    return JSON.stringify(
      await this.portabilityWorker.encryptBackup(zipBytes, password, 'zip'),
      null,
      2
    );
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

  exportGoodreadsCsvCatalog(): string {
    return exportBooksToGoodreadsCsv(this.booksService.books());
  }

  downloadGoodreadsCsvCatalog(): void {
    this.downloadExportFile(
      this.exportGoodreadsCsvCatalog(),
      'bookstack-goodreads-export',
      'csv',
      'text/csv;charset=utf-8'
    );
  }

  parseCsvCatalog(rawCsv: string): {
    validBooks: Book[];
    invalidBooksCount: number;
    detectedSourcePreset?: ExternalCsvPresetId;
  } {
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
    const decrypted = await decryptEncryptedBackupContent(rawContent, password, (envelope, pwd) =>
      this.portabilityWorker.decryptBackup(envelope, pwd)
    );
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
    return analyzeZipBackupArchive(fileName, zipBytes, this.booksService.books(), (bytes) =>
      this.portabilityWorker.readZip(bytes)
    );
  }

  async executeImport(
    preview: ImportPreviewSummary,
    mode: ImportConflictMode,
    options: { applyPreferences?: boolean } = {}
  ): Promise<ImportExecutionResult> {
    const canStoreCoverBlobs = await this.coverBlobService.canStoreBlobs();
    const snapshot = await this.captureSnapshot(mode === 'overwrite' && canStoreCoverBlobs);
    const shouldApplyPreferences = options.applyPreferences ?? true;
    const stagedEbooks = preview.stagedEbooks ?? [];

    try {
      let idRemap = new Map<string, string>();
      let nextBooks: Book[];
      let nextLogs: ReadingLog[];
      let nextAnnotations: ReadingAnnotation[];
      let nextSeriesMetadata: SeriesMetadata[];

      if (mode === 'overwrite') {
        const stagedBookIds = new Set(stagedEbooks.map((item) => item.bookId));
        nextBooks = preview.validBooks.map((book) => {
          if (!book.ebook || stagedBookIds.has(book.id)) {
            return book;
          }
          const { ebook: _dangling, ...withoutEbook } = book;
          return withoutEbook;
        });
        const validBookIdSet = new Set(nextBooks.map((book) => book.id));
        nextLogs = preview.validReadingLogs;
        nextAnnotations = (preview.validAnnotations ?? []).filter((ann) =>
          validBookIdSet.has(ann.bookId)
        );
        nextSeriesMetadata = preview.validSeriesMetadata;
      } else {
        const merged = buildMergedCollections(
          snapshot.books,
          snapshot.readingLogs,
          preview.validBooks,
          preview.validReadingLogs
        );
        idRemap = merged.idRemap;
        nextBooks = merged.mergedBooks;
        nextLogs = merged.mergedLogs;
        const validBookIdSet = new Set(nextBooks.map((book) => book.id));
        nextAnnotations = mergeReadingAnnotations(
          snapshot.annotations,
          preview.validAnnotations ?? [],
          validBookIdSet,
          idRemap
        );
        nextSeriesMetadata = mergeSeriesMetadata(
          snapshot.seriesMetadata,
          preview.validSeriesMetadata
        );
      }

      let ebooksImported = 0;
      if (stagedEbooks.length > 0) {
        ebooksImported = await restoreStagedZipEbooks(
          stagedEbooks,
          mode,
          idRemap,
          this.ebookStorage
        );
      }

      if (canStoreCoverBlobs) {
        if (mode === 'overwrite') {
          const { books: offloadedBooks, records: coverRecords } =
            this.prepareCoverRecordsForOverwrite(nextBooks);
          nextBooks = offloadedBooks;
          const coversReplaced = await this.coverBlobService.replaceAll(coverRecords);
          if (!coversReplaced) {
            throw new Error('Failed to persist imported cover blobs.');
          }
        } else {
          const { books: offloadedBooks } =
            await this.coverBlobService.offloadBooksInlineCovers(nextBooks);
          nextBooks = offloadedBooks;
        }
      }

      if (typeof this.storageAdapter.replaceLibraryStores === 'function') {
        const storesPersisted = await this.storageAdapter.replaceLibraryStores({
          books: nextBooks,
          readingLogs: nextLogs,
          seriesMetadata: nextSeriesMetadata,
          annotations: nextAnnotations,
        });
        if (!storesPersisted) {
          throw new Error('Failed to persist imported library collections.');
        }

        await Promise.all([
          this.booksService.replaceAll(nextBooks, { skipStorageWrite: true }),
          this.readingLogService.replaceAll(nextLogs, { skipStorageWrite: true }),
          this.readingAnnotationsService.replaceAll(nextAnnotations, { skipStorageWrite: true }),
          this.seriesService.replaceAllMetadata(nextSeriesMetadata, { skipStorageWrite: true }),
        ]);
      } else {
        await this.booksService.replaceAll(nextBooks);
        await this.readingLogService.replaceAll(nextLogs);
        await this.readingAnnotationsService.replaceAll(nextAnnotations);
        await this.seriesService.replaceAllMetadata(nextSeriesMetadata);
      }

      if (mode === 'overwrite' && stagedEbooks.length === 0) {
        await this.ebookStorage.clearAll();
      }
      if (mode === 'overwrite') {
        this.coverColorService.clearCache();
      }

      const goalsRestored = preview.readingGoals
        ? this.readingStatsService.saveGoals(preview.readingGoals)
        : false;
      const preferencesRestored =
        Boolean(preview.preferences) && shouldApplyPreferences
          ? (this.applyPreferences(preview.preferences!), true)
          : false;
      const coverageStats = computePostImportCoverageStats(this.booksService.books());
      this.tabSync.notify('books');
      this.tabSync.notify('readingLogs');
      this.tabSync.notify('annotations');
      this.tabSync.notify('seriesMetadata');
      if (preferencesRestored) {
        this.tabSync.notify('preferences');
      }

      return {
        mode,
        format: preview.format,
        booksImported: preview.validBooks.length,
        logsImported: preview.validReadingLogs.length,
        annotationsImported: (preview.validAnnotations ?? []).length,
        seriesMetadataImported: preview.validSeriesMetadata.length,
        skippedRecords:
          preview.invalidBooksCount +
          preview.invalidLogsCount +
          (preview.invalidAnnotationsCount ?? 0) +
          preview.invalidSeriesMetadataCount,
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
    await this.readingAnnotationsService.clearAll();
    await this.seriesService.clearAllMetadata();
    this.readingStatsService.saveGoals({
      ...DEFAULT_READING_GOALS,
      year: new Date().getFullYear(),
    });
    this.appPreferencesService.resetToDefaults();
    this.themeService.reset();
    this.dockPositionService.reset();
    this.confirmDialogService.resetSuppressed();
    this.coverColorService.clearCache();
    this.bookMetadataService.clearSessionCache();
    this.uiStateService.resetSidebarPreference();
    try {
      this.document.defaultView?.localStorage?.removeItem('bookstack:reader-tap-hint-seen');
    } catch {
      // Ignore storage access errors in restricted environments
    }
    this.i18n.setLocale('es');
    this.catalogFilterService.setViewMode(DEFAULT_CATALOG_VIEW_MODE);
    this.catalogFilterService.setSortOption(DEFAULT_CATALOG_SORT);
    this.seriesService.setSortOption(DEFAULT_SAGA_SORT);
    this.storageAdapter.clearSagaSort();
    this.tabSync.notify('factoryReset');
  }

  async requestPersistentStorage(): Promise<PersistentStorageRequestResult> {
    return requestNavigatorPersistentStorage();
  }

  async computeStorageBreakdown(): Promise<StorageBreakdownSummary> {
    await Promise.all([
      this.seriesService.ensureInitialized(),
      this.ebookStorage.ensureInitialized(),
      this.readingAnnotationsService.ensureInitialized(),
    ]);
    const [usingIndexedDb, quotaEstimate, persistenceStatus, coverStats] = await Promise.all([
      this.storageAdapter.isUsingIndexedDb(),
      this.storageAdapter.estimateBrowserQuota(),
      queryStoragePersistenceStatus(),
      this.coverBlobService.getCoverStorageStats(),
    ]);

    let coverTintsBytes = 0;
    try {
      const rawTints = this.document.defaultView?.localStorage?.getItem('bookstack_cover_tints_v1');
      if (rawTints) {
        coverTintsBytes = new TextEncoder().encode(rawTints).byteLength;
      }
    } catch {
      coverTintsBytes = 0;
    }

    return computeStorageBreakdownSummary({
      books: this.booksService.books(),
      readingLogs: this.readingLogService.readingLogs(),
      annotations: this.readingAnnotationsService.annotations(),
      seriesMetadata: this.seriesService.metadata(),
      readingGoals: this.readingStatsService.goals(),
      preferences: this.captureCurrentPreferences(),
      coverTintsBytes,
      storedCoverBlobsBytes: coverStats.totalBytes,
      storedCoverBlobsCount: coverStats.count,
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

  private async captureSnapshot(includeCoverBlobs = false): Promise<DataSnapshot> {
    await Promise.all([
      this.seriesService.ensureInitialized(),
      this.readingAnnotationsService.ensureInitialized(),
    ]);
    const coverBlobs = includeCoverBlobs
      ? await this.coverBlobService.getAllCoverRecords()
      : undefined;
    return {
      books: [...this.booksService.books()],
      readingLogs: [...this.readingLogService.readingLogs()],
      annotations: [...this.readingAnnotationsService.annotations()],
      seriesMetadata: [...this.seriesService.metadata()],
      readingGoals: { ...this.readingStatsService.goals() },
      preferences: this.captureCurrentPreferences(),
      ...(coverBlobs ? { coverBlobs } : {}),
    };
  }

  private async restoreSnapshot(snapshot: DataSnapshot): Promise<void> {
    try {
      if (snapshot.coverBlobs) {
        await this.coverBlobService.replaceAll(snapshot.coverBlobs);
      }
      if (typeof this.storageAdapter.replaceLibraryStores === 'function') {
        await this.storageAdapter.replaceLibraryStores({
          books: snapshot.books,
          readingLogs: snapshot.readingLogs,
          seriesMetadata: snapshot.seriesMetadata,
          annotations: snapshot.annotations,
        });
        await Promise.all([
          this.booksService.replaceAll(snapshot.books, { skipStorageWrite: true }),
          this.readingLogService.replaceAll(snapshot.readingLogs, { skipStorageWrite: true }),
          this.readingAnnotationsService.replaceAll(snapshot.annotations, {
            skipStorageWrite: true,
          }),
          this.seriesService.replaceAllMetadata(snapshot.seriesMetadata, {
            skipStorageWrite: true,
          }),
        ]);
      } else {
        await this.booksService.replaceAll(snapshot.books);
        await this.readingLogService.replaceAll(snapshot.readingLogs);
        await this.readingAnnotationsService.replaceAll(snapshot.annotations);
        await this.seriesService.replaceAllMetadata(snapshot.seriesMetadata);
      }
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
      this.confirmDialogService.setSuppressedKeys(preferences.confirmSuppressions);
    }
  }

  private async hydrateIdbCoversForJson(books: readonly Book[]): Promise<Book[]> {
    const result: Book[] = [];
    for (const book of books) {
      if (isIdbCoverUrl(book.coverUrl)) {
        const targetId = extractIdbCoverBookId(book.coverUrl) ?? book.id;
        const dataUrl = await this.coverBlobService.exportCoverAsDataUrl(targetId);
        if (dataUrl) {
          result.push({ ...book, coverUrl: dataUrl });
        } else {
          const withoutMissing = { ...book };
          delete withoutMissing.coverUrl;
          result.push(withoutMissing);
        }
        continue;
      }
      result.push(book);
    }
    return result;
  }

  private prepareCoverRecordsForOverwrite(books: readonly Book[]): {
    books: Book[];
    records: BookCoverRecord[];
  } {
    const now = new Date().toISOString();
    const records: BookCoverRecord[] = [];
    const nextBooks: Book[] = [];

    for (const book of books) {
      const rawCover = book.coverUrl?.trim();
      if (rawCover && rawCover.startsWith('data:image/')) {
        const converted = dataUrlToCoverBlob(rawCover);
        if (converted) {
          records.push({
            bookId: book.id,
            blob: converted.blob,
            mimeType: converted.mimeType,
            sizeBytes: converted.blob.size,
            updatedAt: now,
          });
          nextBooks.push({ ...book, coverUrl: buildIdbCoverUrl(book.id) });
          continue;
        }
      }
      nextBooks.push(book);
    }

    return { books: nextBooks, records };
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
