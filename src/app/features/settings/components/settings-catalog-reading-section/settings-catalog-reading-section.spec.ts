import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { StorageAdapterService } from '../../../../core/services/storage-adapter.service';
import { CatalogFilterService } from '../../../books/services/catalog-filter.service';
import { SettingsCatalogReadingSectionComponent } from './settings-catalog-reading-section';

describe('SettingsCatalogReadingSectionComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SettingsCatalogReadingSectionComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should update default catalog view mode and sort order via CatalogFilterService', () => {
    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    const catalogFilter = TestBed.inject(CatalogFilterService);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const viewSelect = root.querySelector('#settings-default-view') as HTMLButtonElement;
    viewSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-default-view-listbox [role="option"][data-value="compact"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(catalogFilter.viewMode()).toBe('compact');

    const sortSelect = root.querySelector('#settings-default-sort') as HTMLButtonElement;
    sortSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-default-sort-listbox [role="option"][data-value="rating-desc"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(catalogFilter.sortOption()).toBe('rating-desc');
  });

  it('should toggle card visibility, book defaults, and reading time tracking without retired quickPageStep control', () => {
    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    const appPreferences = TestBed.inject(AppPreferencesService);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-setting-id="pref-quick-page-step"]')).toBeNull();

    const actionsSwitch = root.querySelector(
      '[data-testid="toggle-card-actions"]'
    ) as HTMLButtonElement;
    expect(actionsSwitch.getAttribute('role')).toBe('switch');
    expect(actionsSwitch.getAttribute('aria-checked')).toBe('true');
    actionsSwitch.click();
    fixture.detectChanges();
    expect(appPreferences.showCardQuickActions()).toBe(false);
    expect(actionsSwitch.getAttribute('aria-checked')).toBe('false');

    const progressSwitch = root.querySelector(
      '[data-testid="toggle-card-progress"]'
    ) as HTMLButtonElement;
    progressSwitch.click();
    fixture.detectChanges();
    expect(appPreferences.showCardProgressBar()).toBe(false);

    const formatSelect = root.querySelector('#settings-default-format') as HTMLButtonElement;
    formatSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-default-format-listbox [role="option"][data-value="ebook"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(appPreferences.defaultBookFormat()).toBe('ebook');

    const statusSelect = root.querySelector('#settings-default-status') as HTMLButtonElement;
    statusSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-default-status-listbox [role="option"][data-value="reading"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(appPreferences.defaultBookStatus()).toBe('reading');

    const trackTimeSwitch = root.querySelector(
      '[data-testid="toggle-track-reading-time"]'
    ) as HTMLButtonElement;
    trackTimeSwitch.click();
    fixture.detectChanges();
    expect(appPreferences.trackReadingTime()).toBe(false);
  });

  it('should toggle individual confirmation prompts and restore all suppressed confirmations', () => {
    const storage = TestBed.inject(StorageAdapterService);
    storage.setConfirmSuppressed('deleteReadingLog', true);

    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    const confirmDialogService = TestBed.inject(ConfirmDialogService);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const deleteToggle = root.querySelector(
      '[data-testid="toggle-confirm-deleteReadingLog"]'
    ) as HTMLButtonElement;
    const unlinkToggle = root.querySelector(
      '[data-testid="toggle-confirm-unlinkSagaBook"]'
    ) as HTMLButtonElement;

    expect(deleteToggle.getAttribute('aria-checked')).toBe('false');
    expect(unlinkToggle.getAttribute('aria-checked')).toBe('true');

    unlinkToggle.click();
    fixture.detectChanges();
    expect(confirmDialogService.isSuppressed('unlinkSagaBook')).toBe(true);

    const resetBtn = root.querySelector(
      '[data-testid="reset-suppressed-confirms-btn"]'
    ) as HTMLButtonElement;
    expect(resetBtn).not.toBeNull();
    resetBtn.click();
    fixture.detectChanges();

    expect(confirmDialogService.suppressedKeys()).toEqual([]);
    expect(root.querySelector('[data-testid="reset-suppressed-confirms-btn"]')).toBeNull();
  });

  it('should switch analytics layout presets and reset to editorial default', () => {
    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    const appPreferences = TestBed.inject(AppPreferencesService);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const presetSelect = root.querySelector(
      '[data-testid="analytics-preset-select"]'
    ) as HTMLButtonElement;

    expect(presetSelect.getAttribute('data-value')).toBe('editorial');
    expect(root.querySelector('[data-testid="reset-analytics-layout-btn"]')).toBeNull();

    presetSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-analytics-preset-listbox [role="option"][data-value="minimalist"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(appPreferences.analyticsLayout().preset).toBe('minimalist');
    const resetBtn = root.querySelector(
      '[data-testid="reset-analytics-layout-btn"]'
    ) as HTMLButtonElement;
    expect(resetBtn).not.toBeNull();

    resetBtn.click();
    fixture.detectChanges();

    expect(appPreferences.analyticsLayout().preset).toBe('editorial');
    expect(root.querySelector('[data-testid="reset-analytics-layout-btn"]')).toBeNull();
  });

  it('should update eBook policies and default reader appearance controls', () => {
    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    const appPreferences = TestBed.inject(AppPreferencesService);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;

    const mergeSelect = root.querySelector(
      '[data-testid="ebook-merge-policy-select"]'
    ) as HTMLButtonElement;
    mergeSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-ebook-merge-policy-listbox [role="option"][data-value="never"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(appPreferences.ebookMetadataMergePolicy()).toBe('never');

    const preservePagesBtn = root.querySelector(
      '[data-testid="toggle-ebook-preserve-physical-pages"]'
    ) as HTMLButtonElement;
    preservePagesBtn.click();
    fixture.detectChanges();
    expect(appPreferences.ebookPreservePhysicalPages()).toBe(false);

    const autoLogBtn = root.querySelector(
      '[data-testid="toggle-ebook-auto-log-sessions"]'
    ) as HTMLButtonElement;
    autoLogBtn.click();
    fixture.detectChanges();
    expect(appPreferences.ebookAutoLogSessions()).toBe(false);

    const themeSelect = root.querySelector(
      '[data-testid="reader-theme-select"]'
    ) as HTMLButtonElement;
    themeSelect.click();
    fixture.detectChanges();
    (
      root.querySelector(
        '#settings-reader-theme-listbox [role="option"][data-value="night"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(appPreferences.readerPreferences().theme).toBe('night');

    const fontSizeInput = root.querySelector(
      '[data-testid="reader-font-size-range"]'
    ) as HTMLInputElement;
    fontSizeInput.value = '22';
    fontSizeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(appPreferences.readerPreferences().fontSizePx).toBe(22);

    const resetReaderBtn = root.querySelector(
      '[data-testid="reset-reader-preferences-btn"]'
    ) as HTMLButtonElement;
    resetReaderBtn.click();
    fixture.detectChanges();
    expect(appPreferences.readerPreferences().theme).toBe('paper');
    expect(appPreferences.readerPreferences().fontSizePx).toBe(18);
  });

  it('should apply semantic CSS design tokens for section rhythm, card padding, and select label gaps', () => {
    const fixture = TestBed.createComponent(SettingsCatalogReadingSectionComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.classList.contains('gap-[var(--space-section-gap)]')).toBe(true);

    const sections = Array.from(root.querySelectorAll('section'));
    expect(sections.length).toBeGreaterThan(0);
    for (const section of sections) {
      expect(section.classList.contains('p-[var(--space-card-padding)]')).toBe(true);
      expect(section.classList.contains('rounded-[var(--radius-card)]')).toBe(true);
      expect(section.classList.contains('gap-[var(--space-group-gap)]')).toBe(true);
    }

    const themeLabel = root.querySelector('#settings-reader-theme-label') as HTMLElement;
    expect(themeLabel.parentElement?.classList.contains('gap-[var(--space-field-gap)]')).toBe(true);
  });
});
