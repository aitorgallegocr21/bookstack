import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ImportPreviewSummary } from '../../models/data-portability.model';
import { CoverEnrichmentService } from '../../services/cover-enrichment.service';
import { DataPortabilityService } from '../../services/data-portability.service';
import { BackupImportPanelComponent } from './backup-import-panel';

function buildPreview(): ImportPreviewSummary {
  return {
    format: 'json',
    fileName: 'bookstack-backup.json',
    validBooks: [
      {
        id: 'book-1',
        title: 'Dune',
        author: 'Frank Herbert',
        status: 'reading',
        totalPages: 500,
        currentPage: 120,
        format: 'physical',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    validReadingLogs: [],
    validSeriesMetadata: [],
    readingGoals: null,
    preferences: null,
    hasPreferences: false,
    duplicateBooksCount: 0,
    newBooksCount: 1,
    invalidBooksCount: 0,
    invalidLogsCount: 0,
    invalidSeriesMetadataCount: 0,
  };
}

describe('BackupImportPanelComponent', () => {
  let fixture: ComponentFixture<BackupImportPanelComponent>;
  let component: BackupImportPanelComponent;
  let dataPortabilitySpy: {
    detectEncryptedBackup: ReturnType<typeof vi.fn>;
    decryptBackupFile: ReturnType<typeof vi.fn>;
    analyzeImportFile: ReturnType<typeof vi.fn>;
    analyzeImportZipFile: ReturnType<typeof vi.fn>;
    executeImport: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    dataPortabilitySpy = {
      detectEncryptedBackup: vi.fn().mockReturnValue(true),
      decryptBackupFile: vi.fn().mockResolvedValue(buildPreview()),
      analyzeImportFile: vi.fn().mockReturnValue(buildPreview()),
      analyzeImportZipFile: vi.fn().mockResolvedValue(buildPreview()),
      executeImport: vi.fn().mockResolvedValue({
        booksImported: 1,
        logsImported: 0,
        seriesMetadataImported: 0,
        preferencesApplied: false,
        incompleteMetadataCount: 0,
        missingCoversCount: 0,
        missingCoversWithIsbnCount: 0,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [BackupImportPanelComponent],
      providers: [
        { provide: DataPortabilityService, useValue: dataPortabilitySpy },
        {
          provide: CoverEnrichmentService,
          useValue: { runIntegralEnrichment: vi.fn().mockResolvedValue(undefined) },
        },
        {
          provide: ConfirmDialogService,
          useValue: { confirm: vi.fn().mockResolvedValue(true) },
        },
        { provide: BooksService, useValue: { books: signal([]) } },
        { provide: ReadingLogService, useValue: { readingLogs: signal([]) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BackupImportPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('prompts for password on encrypted backup files and unlocks preview', async () => {
    const encryptedFile = {
      name: 'backup.enc.json',
      type: 'application/json',
      size: 128,
      text: vi.fn().mockResolvedValue('{"encrypted":true}'),
    } as unknown as File;

    await component.onFileSelected({
      target: { files: [encryptedFile] },
    } as unknown as Event);
    fixture.detectChanges();

    expect(component.pendingEncryptedBackup()).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="encrypted-backup-prompt"]')
    ).not.toBeNull();

    component.decryptPassword.set('secret-passphrase');
    await component.unlockEncryptedBackup();
    fixture.detectChanges();

    expect(dataPortabilitySpy.decryptBackupFile).toHaveBeenCalledWith(
      'backup.enc.json',
      '{"encrypted":true}',
      'secret-passphrase'
    );
    expect(component.pendingEncryptedBackup()).toBeNull();
    expect(component.previewSummary()).not.toBeNull();
  });

  it('updates conflict mode and emits importCompleted + dataChanged on confirmImport', async () => {
    const completedSpy = vi.fn();
    const dataChangedSpy = vi.fn();
    component.importCompleted.subscribe(completedSpy);
    component.dataChanged.subscribe(dataChangedSpy);

    component.previewSummary.set(buildPreview());
    component.setConflictMode('overwrite');
    fixture.detectChanges();

    expect(component.conflictMode()).toBe('overwrite');

    await component.confirmImport();

    expect(dataPortabilitySpy.executeImport).toHaveBeenCalledWith(
      expect.objectContaining({ fileName: 'bookstack-backup.json' }),
      'overwrite',
      { applyPreferences: true }
    );
    expect(completedSpy).toHaveBeenCalledTimes(1);
    expect(dataChangedSpy).toHaveBeenCalledTimes(1);
    expect(component.previewSummary()).toBeNull();
    expect(component.conflictMode()).toBe('merge');
  });

  it('supports drag-and-drop file analysis on the dropzone', async () => {
    dataPortabilitySpy.detectEncryptedBackup.mockReturnValue(false);
    const csvPreview: ImportPreviewSummary = {
      ...buildPreview(),
      format: 'csv',
      fileName: 'goodreads_library_export.csv',
      detectedSourcePreset: 'goodreads',
    };
    dataPortabilitySpy.analyzeImportFile.mockReturnValue(csvPreview);

    const dropEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        files: [
          {
            name: 'goodreads_library_export.csv',
            type: 'text/csv',
            size: 64,
            text: vi.fn().mockResolvedValue('Title,Author\nDune,Frank Herbert'),
          },
        ],
      },
    } as unknown as DragEvent;

    component.onDragOver(dropEvent);
    expect(component.isDragOver()).toBe(true);

    component.onDragLeave(dropEvent);
    expect(component.isDragOver()).toBe(false);

    await component.onDrop(dropEvent);
    fixture.detectChanges();

    expect(component.previewSummary()?.detectedSourcePreset).toBe('goodreads');
    const sourceBadge = fixture.nativeElement.querySelector(
      '[data-testid="import-preview-source-preset"]'
    ) as HTMLElement | null;
    expect(sourceBadge).not.toBeNull();
    expect(sourceBadge?.textContent).toContain('Goodreads CSV');
  });
});
