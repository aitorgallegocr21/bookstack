import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DockPositionService } from '../../../../../core/services/dock-position.service';
import { CatalogBulkActionBarComponent } from './catalog-bulk-action-bar';

describe('CatalogBulkActionBarComponent', () => {
  const setup = (selectedCount = 2, visibleCount = 5) => {
    TestBed.configureTestingModule({
      imports: [CatalogBulkActionBarComponent],
    });
    const fixture = TestBed.createComponent(CatalogBulkActionBarComponent);
    fixture.componentRef.setInput('selectedCount', selectedCount);
    fixture.componentRef.setInput('visibleCount', visibleCount);
    fixture.componentRef.setInput('areAllVisibleSelected', false);
    fixture.componentRef.setInput('availableGenres', ['Fantasía', 'Novela']);
    fixture.componentRef.setInput('availableSeriesOptions', [
      { id: 'cosmere', name: 'Cosmere', count: 3 },
    ]);
    fixture.detectChanges();
    return fixture;
  };

  it('renders selected count and emits selectAllVisible, clearSelection, and exitSelectionMode', () => {
    const fixture = setup(2, 5);
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('[data-testid="bulk-selected-count"]')?.textContent).toContain('2');

    const selectAllSpy = vi.fn();
    const clearSpy = vi.fn();
    const exitSpy = vi.fn();
    fixture.componentInstance.selectAllVisible.subscribe(selectAllSpy);
    fixture.componentInstance.clearSelection.subscribe(clearSpy);
    fixture.componentInstance.exitSelectionMode.subscribe(exitSpy);

    (root.querySelector('[data-testid="bulk-select-all-visible"]') as HTMLButtonElement).click();
    (root.querySelector('[data-testid="bulk-clear-selection"]') as HTMLButtonElement).click();
    (root.querySelector('[data-testid="bulk-done-button"]') as HTMLButtonElement).click();

    expect(selectAllSpy).toHaveBeenCalledOnce();
    expect(clearSpy).toHaveBeenCalledOnce();
    expect(exitSpy).toHaveBeenCalledOnce();
  });

  it('emits applyStatus, applyGenre, applySaga, and deleteSelected from contextual panels', () => {
    const fixture = setup(3, 5);
    const root = fixture.nativeElement as HTMLElement;

    const statusSpy = vi.fn();
    const genreSpy = vi.fn();
    const sagaSpy = vi.fn();
    const shelfSpy = vi.fn();
    const deleteSpy = vi.fn();
    fixture.componentInstance.applyStatus.subscribe(statusSpy);
    fixture.componentInstance.applyGenre.subscribe(genreSpy);
    fixture.componentInstance.applySaga.subscribe(sagaSpy);
    fixture.componentInstance.applyShelf.subscribe(shelfSpy);
    fixture.componentInstance.deleteSelected.subscribe(deleteSpy);

    // Status panel
    (root.querySelector('[data-testid="bulk-action-status"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (
      root.querySelector('[data-testid="bulk-status-option-completed"]') as HTMLButtonElement
    ).click();
    expect(statusSpy).toHaveBeenCalledWith('completed');

    // Genre panel
    (root.querySelector('[data-testid="bulk-action-genre"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const genreInput = root.querySelector('#bulk-genre-input') as HTMLInputElement;
    genreInput.value = 'Histórica';
    genreInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (root.querySelector('[data-testid="bulk-genre-submit"]') as HTMLButtonElement).click();
    expect(genreSpy).toHaveBeenCalledWith('Histórica');

    // Saga panel
    (root.querySelector('[data-testid="bulk-action-saga"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const sagaInput = root.querySelector('#bulk-saga-input') as HTMLInputElement;
    sagaInput.value = 'Cosmere';
    sagaInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (root.querySelector('[data-testid="bulk-saga-submit"]') as HTMLButtonElement).click();
    expect(sagaSpy).toHaveBeenCalledWith('Cosmere');

    // Shelf panel
    (root.querySelector('[data-testid="bulk-action-shelf"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const shelfInput = root.querySelector('#bulk-shelf-input') as HTMLInputElement;
    shelfInput.value = 'Favoritos';
    shelfInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (root.querySelector('[data-testid="bulk-shelf-submit"]') as HTMLButtonElement).click();
    expect(shelfSpy).toHaveBeenCalledWith('Favoritos');

    // Delete button
    (root.querySelector('[data-testid="bulk-action-delete"]') as HTMLButtonElement).click();
    expect(deleteSpy).toHaveBeenCalledOnce();
  });

  it('adjusts bottom clearance based on DockPositionService mobilePosition', () => {
    const fixture = setup(1, 2);
    const dockPosition = TestBed.inject(DockPositionService);
    const bar = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="catalog-bulk-action-bar"]'
    ) as HTMLElement;

    dockPosition.setMobilePosition('bottom');
    fixture.detectChanges();
    expect(bar.className).toContain('bottom-[calc(4.75rem+env(safe-area-inset-bottom))]');

    dockPosition.setMobilePosition('top');
    fixture.detectChanges();
    expect(bar.className).toContain('bottom-[calc(0.75rem+env(safe-area-inset-bottom))]');
  });
});
