import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UiSelectComponent, UiSelectOption } from './ui-select';

@Component({
  imports: [UiSelectComponent],
  template: `
    <div class="wrapper">
      <app-ui-select
        [id]="id()"
        [name]="name()"
        [options]="options()"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [ariaLabel]="'Test select'"
        [testId]="'test-select'"
        (valueChange)="onValueChange($event)"
      />
      <button type="button" data-testid="outside-btn">Outside</button>
    </div>
  `,
})
class TestHostComponent {
  readonly id = signal<string | undefined>('custom-select');
  readonly name = signal<string | undefined>('customSelect');
  readonly options = signal<readonly UiSelectOption[]>([
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta', disabled: true },
    { value: 'g', label: 'Gamma', group: 'Greek' },
    { value: 'd', label: 'Delta', group: 'Greek' },
  ]);
  readonly value = signal('a');
  readonly placeholder = signal<string | undefined>('Choose one');
  readonly disabled = signal(false);

  onValueChange = vi.fn((next: string) => {
    this.value.set(next);
  });
}

describe('UiSelectComponent', () => {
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
    vi.restoreAllMocks();
  });

  function getTrigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('[data-testid="test-select"]');
  }

  function getListbox(): HTMLElement | null {
    return fixture.nativeElement.querySelector('[role="listbox"]');
  }

  function getOptions(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('[role="option"]'));
  }

  it('renders selected option label and hidden input when name is provided', () => {
    const trigger = getTrigger();
    expect(trigger.textContent).toContain('Alpha');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    const hidden = fixture.nativeElement.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden).not.toBeNull();
    expect(hidden.name).toBe('customSelect');
    expect(hidden.value).toBe('a');
  });

  it('renders placeholder when no option matches current value', () => {
    host.value.set('missing');
    fixture.detectChanges();

    expect(getTrigger().textContent).toContain('Choose one');
  });

  it('opens listbox on trigger click, selects option, and closes', () => {
    getTrigger().click();
    fixture.detectChanges();

    expect(getListbox()).not.toBeNull();
    expect(getTrigger().getAttribute('aria-expanded')).toBe('true');

    const options = getOptions();
    expect(options).toHaveLength(4);
    expect(options[1].disabled).toBe(true);

    options[2].click();
    fixture.detectChanges();

    expect(host.onValueChange).toHaveBeenCalledWith('g');
    expect(host.value()).toBe('g');
    expect(getListbox()).toBeNull();
    expect(getTrigger().textContent).toContain('Gamma');
  });

  it('does not emit valueChange when clicking disabled or already-selected option', () => {
    getTrigger().click();
    fixture.detectChanges();

    const options = getOptions();
    options[1].click();
    expect(host.onValueChange).not.toHaveBeenCalled();

    options[0].click();
    fixture.detectChanges();
    expect(host.onValueChange).not.toHaveBeenCalled();
    expect(getListbox()).toBeNull();
  });

  it('closes on outside click', () => {
    getTrigger().click();
    fixture.detectChanges();
    expect(getListbox()).not.toBeNull();

    const outsideBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="outside-btn"]'
    );
    outsideBtn.click();
    fixture.detectChanges();

    expect(getListbox()).toBeNull();
  });

  it('supports keyboard navigation (ArrowDown, ArrowUp, Home, End, Enter, Escape) skipping disabled options', () => {
    const trigger = getTrigger();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(getListbox()).not.toBeNull();

    // Active is 'a' (index 0). ArrowDown skips disabled 'b' (index 1) -> 'g' (index 2).
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe('custom-select-opt-2');

    // End -> 'd' (index 3)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe('custom-select-opt-3');

    // Home -> 'a' (index 0)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe('custom-select-opt-0');

    // ArrowUp wraps to 'd' (index 3)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe('custom-select-opt-3');

    // Enter selects 'd'
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(host.onValueChange).toHaveBeenCalledWith('d');
    expect(getListbox()).toBeNull();

    // Open again and Escape closes while stopping propagation
    trigger.click();
    fixture.detectChanges();
    const escEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    const stopSpy = vi.spyOn(escEvent, 'stopPropagation');
    trigger.dispatchEvent(escEvent);
    fixture.detectChanges();
    expect(stopSpy).toHaveBeenCalled();
    expect(getListbox()).toBeNull();
  });

  it('supports type-ahead selection', () => {
    const trigger = getTrigger();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    fixture.detectChanges();

    expect(host.onValueChange).toHaveBeenCalledWith('g');
  });

  it('renders group headers when options define group', () => {
    getTrigger().click();
    fixture.detectChanges();

    const headers = fixture.nativeElement.querySelectorAll('[role="presentation"]');
    expect(headers).toHaveLength(1);
    expect(headers[0].textContent.trim()).toBe('Greek');
  });

  it('flips dropdown upward when bottom space is tight (< 240px) and top space is larger', () => {
    const trigger = getTrigger();
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 680,
      bottom: 724,
      left: 0,
      right: 200,
      width: 200,
      height: 44,
      x: 0,
      y: 680,
      toJSON: () => ({}),
    } as DOMRect);

    trigger.click();
    fixture.detectChanges();

    const listbox = getListbox()!;
    expect(listbox.className).toContain('bottom-full');
  });

  it('grants a spacious desktop max-height (> 240px, up to 384px) when viewport space permits', () => {
    const trigger = getTrigger();
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1280);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(900);
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 120,
      bottom: 164,
      left: 0,
      right: 200,
      width: 200,
      height: 44,
      x: 0,
      y: 120,
      toJSON: () => ({}),
    } as DOMRect);

    trigger.click();
    fixture.detectChanges();

    const listbox = getListbox()!;
    expect(listbox.className).not.toContain('max-h-60');
    expect(listbox.className).toContain('top-full');
    expect(listbox.style.maxHeight).toBe('384px');
  });

  it('accounts for mobile dock clearance on 375x667 and flips upward or clamps max-height', () => {
    host.options.set(
      Array.from({ length: 12 }, (_, idx) => ({
        value: `opt-${idx}`,
        label: `Option ${idx + 1}`,
      }))
    );
    fixture.detectChanges();

    const trigger = getTrigger();
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(375);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(667);
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 460,
      bottom: 504,
      left: 16,
      right: 216,
      width: 200,
      height: 44,
      x: 16,
      y: 460,
      toJSON: () => ({}),
    } as DOMRect);

    trigger.click();
    fixture.detectChanges();

    const listbox = getListbox()!;
    // availableBelow = 667 - 88 - 504 - 10 = 65; availableAbove = 460 - 16 - 10 = 434
    expect(listbox.className).toContain('bottom-full');
    expect(listbox.style.maxHeight).toBe('384px');

    // Recompute on window resize when top space becomes tighter too
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 230,
      bottom: 274,
      left: 16,
      right: 216,
      width: 200,
      height: 44,
      x: 16,
      y: 230,
      toJSON: () => ({}),
    } as DOMRect);
    // At 375x520: availableBelow = 520 - 88 - 274 - 10 = 148; availableAbove = 230 - 16 - 10 = 204
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(520);
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();

    const resizedListbox = getListbox()!;
    expect(resizedListbox.className).toContain('bottom-full');
    expect(resizedListbox.style.maxHeight).toBe('204px');
  });

  it('does not open when disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();

    getTrigger().click();
    fixture.detectChanges();

    expect(getListbox()).toBeNull();
  });
});
