import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReaderHudComponent } from './reader-hud';

describe('ReaderHudComponent', () => {
  let fixture: ComponentFixture<ReaderHudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReaderHudComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReaderHudComponent);
    fixture.componentRef.setInput('bookTitle', 'Dune');
    fixture.componentRef.setInput('chapterLabel', 'Chapter 1');
    fixture.componentRef.setInput('fraction', 0.25);
    fixture.componentRef.setInput('totalPages', 400);
    fixture.componentRef.setInput('pagesPerHour', 60);
    fixture.componentRef.setInput('isReady', true);
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
  });

  it('displays book title, chapter, progress percentage, projected page, and remaining time', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Dune');
    expect(el.textContent).toContain('Chapter 1');
    expect(el.querySelector('[data-testid="reader-progress-badge"]')?.textContent?.trim()).toBe(
      '25%'
    );
    expect(el.querySelector('[data-testid="reader-page-projection"]')?.textContent).toContain(
      '100 / 400'
    );
    // 300 pages left at 60 pages/h => 5 hours 0 min
    expect(el.querySelector('[data-testid="reader-remaining-time"]')?.textContent).toContain('5');
  });

  it('hides bars with pointer-events-none and aria-hidden when visible is false', () => {
    fixture.componentRef.setInput('visible', false);
    fixture.detectChanges();

    const topBar = fixture.nativeElement.querySelector(
      '[data-testid="reader-hud-top"]'
    ) as HTMLElement;
    const bottomBar = fixture.nativeElement.querySelector(
      '[data-testid="reader-hud-bottom"]'
    ) as HTMLElement;

    expect(topBar.getAttribute('aria-hidden')).toBe('true');
    expect(topBar.className).toContain('pointer-events-none');
    expect(bottomBar.getAttribute('aria-hidden')).toBe('true');
    expect(bottomBar.className).toContain('pointer-events-none');
  });

  it('shows live scrub preview while dragging and emits scrubCommitted on change', () => {
    const scrubSpy = vi.fn();
    fixture.componentInstance.scrubCommitted.subscribe(scrubSpy);
    fixture.componentRef.setInput('toc', [
      { label: 'Part I', href: 'part1.xhtml' },
      { label: 'Part II', href: 'part2.xhtml' },
    ]);
    fixture.detectChanges();

    const scrubber = fixture.nativeElement.querySelector(
      '[data-testid="reader-scrubber"]'
    ) as HTMLInputElement;
    scrubber.value = '750';
    scrubber.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const preview = fixture.nativeElement.querySelector('[data-testid="reader-scrub-preview"]');
    expect(preview?.textContent).toContain('75%');
    expect(preview?.textContent).toContain('Part II');

    scrubber.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(scrubSpy).toHaveBeenCalledWith(0.75);
    expect(fixture.nativeElement.querySelector('[data-testid="reader-scrub-preview"]')).toBeNull();
  });

  it('emits drawerToggled, layoutModeToggled, and columnSpreadToggled actions', () => {
    const drawerSpy = vi.fn();
    const layoutSpy = vi.fn();
    const columnsSpy = vi.fn();
    fixture.componentInstance.drawerToggled.subscribe(drawerSpy);
    fixture.componentInstance.layoutModeToggled.subscribe(layoutSpy);
    fixture.componentInstance.columnSpreadToggled.subscribe(columnsSpy);

    (
      fixture.nativeElement.querySelector('[data-testid="reader-toc-btn"]') as HTMLButtonElement
    ).click();
    (
      fixture.nativeElement.querySelector('[data-testid="reader-search-btn"]') as HTMLButtonElement
    ).click();
    (
      fixture.nativeElement.querySelector(
        '[data-testid="reader-layout-toggle-btn"]'
      ) as HTMLButtonElement
    ).click();
    (
      fixture.nativeElement.querySelector(
        '[data-testid="reader-columns-toggle-btn"]'
      ) as HTMLButtonElement
    ).click();

    expect(drawerSpy).toHaveBeenNthCalledWith(1, 'toc');
    expect(drawerSpy).toHaveBeenNthCalledWith(2, 'search');
    expect(layoutSpy).toHaveBeenCalledTimes(1);
    expect(columnsSpy).toHaveBeenCalledTimes(1);
  });

  it('emits hudToggleRequested from hide-hud button and renders floating show-hud button when hidden', () => {
    const toggleSpy = vi.fn();
    fixture.componentInstance.hudToggleRequested.subscribe(toggleSpy);

    const hideBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-hide-hud-btn"]'
    ) as HTMLButtonElement | null;
    expect(hideBtn).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="reader-show-hud-btn"]')).toBeNull();

    hideBtn?.click();
    expect(toggleSpy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('visible', false);
    fixture.detectChanges();

    const showBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-show-hud-btn"]'
    ) as HTMLButtonElement | null;
    expect(showBtn).not.toBeNull();

    showBtn?.click();
    expect(toggleSpy).toHaveBeenCalledTimes(2);
  });

  it('keeps bookmarks button visible on mobile viewports without hidden sm:inline-flex', () => {
    const bookmarksBtn = fixture.nativeElement.querySelector(
      '[data-testid="reader-bookmarks-btn"]'
    ) as HTMLButtonElement | null;
    expect(bookmarksBtn).not.toBeNull();
    expect(bookmarksBtn?.className).not.toContain('hidden');
    expect(bookmarksBtn?.className).toContain('inline-flex');
  });

  it('renders minimal hairline progress bar and percentage label only when !visible() && isReady()', () => {
    expect(
      fixture.nativeElement.querySelector('[data-testid="reader-minimal-progress-bar"]')
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="reader-minimal-progress-label"]')
    ).toBeNull();

    fixture.componentRef.setInput('visible', false);
    fixture.componentRef.setInput('isReady', false);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-testid="reader-minimal-progress-bar"]')
    ).toBeNull();

    fixture.componentRef.setInput('isReady', true);
    fixture.detectChanges();

    const bar = fixture.nativeElement.querySelector(
      '[data-testid="reader-minimal-progress-bar"]'
    ) as HTMLElement | null;
    const label = fixture.nativeElement.querySelector(
      '[data-testid="reader-minimal-progress-label"]'
    ) as HTMLElement | null;
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute('aria-valuenow')).toBe('25');
    expect(label?.textContent?.trim()).toBe('25%');
  });

  it('shows approximate projected page tooltip and falls back to % only when totalPages is 0', () => {
    const el = fixture.nativeElement as HTMLElement;
    const projection = el.querySelector(
      '[data-testid="reader-page-projection"]'
    ) as HTMLElement | null;
    expect(projection?.textContent).toContain('~');
    expect(projection?.getAttribute('title')).toBeTruthy();

    fixture.componentRef.setInput('totalPages', 0);
    fixture.componentRef.setInput('fraction', 0.42);
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="reader-progress-badge"]')?.textContent?.trim()).toBe(
      '42%'
    );
    expect(el.querySelector('[data-testid="reader-page-projection"]')).toBeNull();
    expect(el.querySelector('[data-testid="reader-remaining-time"]')).toBeNull();
  });
});
