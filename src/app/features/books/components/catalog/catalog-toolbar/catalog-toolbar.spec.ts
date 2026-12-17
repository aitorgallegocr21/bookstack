import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';
import { BookStatus } from '@domain/books/models/book.model';
import {
  CatalogFilterCriteria,
  CatalogSortOption,
  CatalogViewMode,
  DEFAULT_CATALOG_FILTER_CRITERIA,
} from '../../../models/catalog-filter.model';
import { CatalogToolbarComponent, SEARCH_DEBOUNCE_MS } from './catalog-toolbar';

@Component({
  standalone: true,
  imports: [CatalogToolbarComponent],
  template: `
    <app-catalog-toolbar
      [criteria]="criteria()"
      [viewMode]="viewMode()"
      [sortOption]="sortOption()"
      [statusCounts]="statusCounts()"
      [totalBooks]="totalBooks()"
      [filteredBooksCount]="filteredBooksCount()"
      [availableFormats]="availableFormats()"
      [availableSeriesOptions]="availableSeriesOptions()"
      (criteriaChange)="onCriteriaChange($event)"
      (viewModeChange)="onViewModeChange($event)"
      (sortChange)="onSortChange($event)"
      (resetFilters)="onResetFilters()"
      (openAdvancedFilters)="onOpenAdvancedFilters()"
    />
  `,
})
class TestHostComponent {
  readonly criteria = signal<CatalogFilterCriteria>({ ...DEFAULT_CATALOG_FILTER_CRITERIA });
  readonly viewMode = signal<CatalogViewMode>('detailed');
  readonly sortOption = signal<CatalogSortOption>('recent');
  readonly statusCounts = signal<Record<BookStatus | 'all', number>>({
    all: 10,
    reading: 3,
    pending: 4,
    completed: 2,
    abandoned: 1,
    discarded: 0,
  });
  readonly totalBooks = signal<number>(10);
  readonly filteredBooksCount = signal<number>(10);
  readonly availableFormats = signal<string[]>(['Físico', 'Ebook', 'Audiolibro']);
  readonly availableSeriesOptions = signal([{ id: 's1', name: 'Cosmere', count: 3 }]);

  lastCriteriaChange: Partial<CatalogFilterCriteria> | null = null;
  lastViewModeChange: CatalogViewMode | null = null;
  lastSortChange: CatalogSortOption | null = null;
  resetFiltersCalled = false;
  openAdvancedFiltersCalled = false;

  onCriteriaChange(change: Partial<CatalogFilterCriteria>): void {
    this.lastCriteriaChange = change;
    this.criteria.update((c) => ({ ...c, ...change }));
  }

  onViewModeChange(mode: CatalogViewMode): void {
    this.lastViewModeChange = mode;
    this.viewMode.set(mode);
  }

  onSortChange(sort: CatalogSortOption): void {
    this.lastSortChange = sort;
    this.sortOption.set(sort);
  }

  onResetFilters(): void {
    this.resetFiltersCalled = true;
    this.criteria.set({ ...DEFAULT_CATALOG_FILTER_CRITERIA });
  }

  onOpenAdvancedFilters(): void {
    this.openAdvancedFiltersCalled = true;
  }
}

describe('CatalogToolbarComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render search input, view mode buttons, sort dropdown, and status chips', () => {
    const searchInput = fixture.debugElement.query(By.css('#catalog-search-input'));
    expect(searchInput).toBeTruthy();

    const sortSelect = fixture.debugElement.query(By.css('#catalog-sort-select'));
    expect(sortSelect).toBeTruthy();

    const statusChips = fixture.debugElement.queryAll(By.css('[role="tablist"] button'));
    expect(statusChips.length).toBe(6);

    const countBadges = fixture.debugElement.queryAll(
      By.css('[role="tablist"] button span.tabular-nums')
    );
    expect(countBadges.map((b) => b.nativeElement.textContent.trim())).toEqual([
      '10',
      '3',
      '4',
      '2',
      '1',
      '0',
    ]);
  });

  it('should emit criteriaChange after debounce when search query is typed and immediately when clearSearch is clicked', () => {
    vi.useFakeTimers();
    const searchInput = fixture.debugElement.query(By.css('#catalog-search-input')).nativeElement;

    searchInput.value = 'Quijote';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Clear button ('x') appears immediately via searchDraft, before debounce completes
    const clearBtn = fixture.debugElement.query(By.css('button[title="Limpiar búsqueda"]'));
    expect(clearBtn).toBeTruthy();
    expect(host.lastCriteriaChange).toBeNull();

    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    expect(host.lastCriteriaChange).toEqual({ searchQuery: 'Quijote' });

    clearBtn.nativeElement.click();
    fixture.detectChanges();

    expect(host.lastCriteriaChange).toEqual({ searchQuery: '' });
  });

  it('should emit viewModeChange when clicking mode buttons', () => {
    const modeButtons = fixture.debugElement.queryAll(
      By.css('[role="group"][aria-label="Selector de tipo de vista"] button')
    );
    expect(modeButtons.length).toBe(3);

    // Click grid
    modeButtons[0].nativeElement.click();
    fixture.detectChanges();
    expect(host.lastViewModeChange).toBe('grid');

    // Click compact
    modeButtons[2].nativeElement.click();
    fixture.detectChanges();
    expect(host.lastViewModeChange).toBe('compact');
  });

  it('should emit sortChange when selecting an option from dropdown', () => {
    const trigger = fixture.debugElement.query(By.css('#catalog-sort-select')).nativeElement;
    trigger.click();
    fixture.detectChanges();

    const opt = fixture.debugElement.query(
      By.css('#catalog-sort-select-listbox [role="option"][data-value="title-asc"]')
    ).nativeElement;
    opt.click();
    fixture.detectChanges();

    expect(host.lastSortChange).toBe('title-asc');
  });

  it('should emit criteriaChange when clicking status chips', () => {
    const statusChips = fixture.debugElement.queryAll(By.css('[role="tablist"] button'));

    // Click 'Leyendo' chip (index 1)
    statusChips[1].nativeElement.click();
    fixture.detectChanges();

    expect(host.lastCriteriaChange).toEqual({ status: 'reading' });
    expect(statusChips[1].nativeElement.getAttribute('aria-selected')).toBe('true');
  });

  it('should emit openAdvancedFilters and reflect active secondary filters badge', () => {
    const triggerButton = fixture.debugElement.query(
      By.css('button[aria-label="Abrir filtros avanzados"]')
    );
    expect(triggerButton).toBeTruthy();

    triggerButton.nativeElement.click();
    fixture.detectChanges();
    expect(host.openAdvancedFiltersCalled).toBe(true);

    // Activate two secondary filters
    host.criteria.set({
      ...DEFAULT_CATALOG_FILTER_CRITERIA,
      format: 'Ebook',
      coverFilter: 'missing-cover',
    });
    fixture.detectChanges();

    const badge = fixture.debugElement.query(
      By.css('button[aria-label="Abrir filtros avanzados"] span.rounded-full')
    );
    expect(badge).toBeTruthy();
    expect(badge.nativeElement.textContent.trim()).toBe('2');
  });

  it('should render active filter chips bar and allow 1-click individual chip dismissal and clear all', () => {
    expect(fixture.debugElement.query(By.css('[aria-label="Filtros activos"]'))).toBeNull();

    host.criteria.set({
      ...DEFAULT_CATALOG_FILTER_CRITERIA,
      genres: ['Fantasía', 'Ciencia ficción'],
      seriesId: 's1',
      coverFilter: 'missing-cover',
    });
    fixture.detectChanges();

    const chipsBar = fixture.debugElement.query(By.css('[aria-label="Filtros activos"]'));
    expect(chipsBar).toBeTruthy();

    // Should show 4 chips: Género: Fantasía, Género: Ciencia ficción, Saga: Cosmere, Sin portada
    const chipButtons = chipsBar.queryAll(By.css('button[aria-label^="Quitar filtro"]'));
    expect(chipButtons.length).toBe(4);
    expect(chipButtons.map((c) => c.nativeElement.textContent.trim())).toEqual([
      'Género: Fantasía',
      'Género: Ciencia ficción',
      'Saga: Cosmere',
      'Sin portada',
    ]);

    // Dismiss 1 genre chip
    chipButtons[0].nativeElement.click();
    fixture.detectChanges();
    expect(host.lastCriteriaChange).toEqual({ genres: ['Ciencia ficción'] });

    // Click "Limpiar todo" in chips bar
    const clearAllBtn = chipsBar
      .queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === 'Limpiar todo');
    expect(clearAllBtn).toBeTruthy();
    clearAllBtn!.nativeElement.click();
    fixture.detectChanges();

    expect(host.resetFiltersCalled).toBe(true);
  });

  it('should render contextual quick reset button when filters are active and emit criteriaChange from mobile status selector', () => {
    // Initially no quick reset button
    expect(
      fixture.debugElement.query(By.css('button[aria-label="Restablecer filtros"]'))
    ).toBeNull();

    // Activate status filter via mobile select
    const mobileSelect = fixture.debugElement.query(By.css('#catalog-mobile-status-select'))
      .nativeElement as HTMLButtonElement;
    expect(mobileSelect).toBeTruthy();

    mobileSelect.click();
    fixture.detectChanges();
    const completedOpt = fixture.debugElement.query(
      By.css('#catalog-mobile-status-select-listbox [role="option"][data-value="completed"]')
    ).nativeElement as HTMLButtonElement;
    completedOpt.click();
    fixture.detectChanges();
    expect(host.lastCriteriaChange).toEqual({ status: 'completed' });

    // Reflect active criteria in host and verify contextual reset button appears
    host.criteria.set({ ...DEFAULT_CATALOG_FILTER_CRITERIA, status: 'completed' });
    fixture.detectChanges();

    const quickResetBtn = fixture.debugElement.query(
      By.css('button[aria-label="Restablecer filtros"]')
    );
    expect(quickResetBtn).toBeTruthy();

    quickResetBtn.nativeElement.click();
    fixture.detectChanges();
    expect(host.resetFiltersCalled).toBe(true);
  });

  it('should use @container-aware status controls without overflow-x-auto clipping', () => {
    const section = fixture.debugElement.query(By.css('section')).nativeElement as HTMLElement;
    const mobileWrapper = fixture.debugElement
      .query(By.css('#catalog-mobile-status-select'))
      .nativeElement.closest('.\\@\\[760px\\]\\:hidden') as HTMLElement;
    const tablist = fixture.debugElement.query(By.css('[role="tablist"]'))
      .nativeElement as HTMLElement;

    expect(section.classList.contains('@container')).toBe(true);
    expect(mobileWrapper.classList.contains('@[760px]:hidden')).toBe(true);
    expect(tablist.classList.contains('@[760px]:flex')).toBe(true);
    expect(tablist.classList.contains('overflow-x-auto')).toBe(false);
  });

  it('should always show the filter button label without xs:inline hidden and use SlidersHorizontal icon', () => {
    const filterBtn = fixture.debugElement.query(
      By.css('button[aria-label="Abrir filtros avanzados"]')
    ).nativeElement as HTMLButtonElement;
    expect(filterBtn).toBeTruthy();

    const labelSpan = filterBtn.querySelector('span');
    expect(labelSpan).toBeTruthy();
    expect(labelSpan!.textContent?.trim()).toBe('Filtros');
    expect(labelSpan!.classList.contains('hidden')).toBe(false);
    expect(labelSpan!.classList.contains('xs:inline')).toBe(false);
  });

  it('should coalesce rapid search keystrokes, flush immediately on Enter, and cancel timer on destroy', () => {
    vi.useFakeTimers();
    const criteriaSpy = vi.spyOn(host, 'onCriteriaChange');
    const searchInput = fixture.debugElement.query(By.css('#catalog-search-input'))
      .nativeElement as HTMLInputElement;

    searchInput.value = 'E';
    searchInput.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(50);

    searchInput.value = 'Ela';
    searchInput.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(50);

    searchInput.value = 'Elantris';
    searchInput.dispatchEvent(new Event('input'));
    expect(criteriaSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    expect(criteriaSpy).toHaveBeenCalledTimes(1);
    expect(criteriaSpy).toHaveBeenLastCalledWith({ searchQuery: 'Elantris' });

    // Enter flushes immediately without waiting for debounce
    searchInput.value = 'Dune';
    searchInput.dispatchEvent(new Event('input'));
    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(criteriaSpy).toHaveBeenCalledTimes(2);
    expect(criteriaSpy).toHaveBeenLastCalledWith({ searchQuery: 'Dune' });

    // Pending timer is cancelled on destroy
    searchInput.value = 'Mistborn';
    searchInput.dispatchEvent(new Event('input'));
    fixture.destroy();
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    expect(criteriaSpy).toHaveBeenCalledTimes(2);
  });
});
