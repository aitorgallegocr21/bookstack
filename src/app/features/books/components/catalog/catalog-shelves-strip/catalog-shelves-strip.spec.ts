import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nService } from '@core/i18n/i18n.service';
import { CatalogShelvesStripComponent } from './catalog-shelves-strip';

describe('CatalogShelvesStripComponent', () => {
  let fixture: ComponentFixture<CatalogShelvesStripComponent>;
  let component: CatalogShelvesStripComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogShelvesStripComponent],
      providers: [I18nService],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogShelvesStripComponent);
    component = fixture.componentInstance;
  });

  it('renders shelf chips with counts and aria-pressed state (case-insensitive match)', () => {
    fixture.componentRef.setInput('shelves', [
      { tag: 'Favoritos', count: 4 },
      { tag: 'Firmados', count: 2 },
    ]);
    fixture.componentRef.setInput('selectedShelves', ['favoritos']);
    fixture.detectChanges();

    const chips = fixture.nativeElement.querySelectorAll(
      '[data-testid="shelves-strip-chip"]'
    ) as NodeListOf<HTMLButtonElement>;
    expect(chips.length).toBe(2);
    expect(chips[0].textContent).toContain('Favoritos');
    expect(chips[0].textContent).toContain('4');
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('emits shelfToggled when a chip is clicked', () => {
    const toggledSpy = vi.fn();
    component.shelfToggled.subscribe(toggledSpy);

    fixture.componentRef.setInput('shelves', [{ tag: 'Favoritos', count: 3 }]);
    fixture.detectChanges();

    const chip = fixture.nativeElement.querySelector(
      '[data-testid="shelves-strip-chip"]'
    ) as HTMLButtonElement;
    chip.click();

    expect(toggledSpy).toHaveBeenCalledWith('Favoritos');
  });

  it('shows clear pill only when at least one shelf is selected and emits clearShelves', () => {
    const clearSpy = vi.fn();
    component.clearShelves.subscribe(clearSpy);

    fixture.componentRef.setInput('shelves', [{ tag: 'Favoritos', count: 3 }]);
    fixture.componentRef.setInput('selectedShelves', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="shelves-strip-clear"]')).toBeNull();

    fixture.componentRef.setInput('selectedShelves', ['Favoritos']);
    fixture.detectChanges();
    const clearBtn = fixture.nativeElement.querySelector(
      '[data-testid="shelves-strip-clear"]'
    ) as HTMLButtonElement | null;
    expect(clearBtn).not.toBeNull();
    clearBtn?.click();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });

  it('hides manage button by default and emits manageRequested when enabled', () => {
    const manageSpy = vi.fn();
    component.manageRequested.subscribe(manageSpy);

    fixture.componentRef.setInput('shelves', [{ tag: 'Favoritos', count: 1 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="shelves-strip-manage"]')).toBeNull();

    fixture.componentRef.setInput('showManageButton', true);
    fixture.detectChanges();
    const manageBtn = fixture.nativeElement.querySelector(
      '[data-testid="shelves-strip-manage"]'
    ) as HTMLButtonElement | null;
    expect(manageBtn).not.toBeNull();
    manageBtn?.click();
    expect(manageSpy).toHaveBeenCalledTimes(1);
  });
});
