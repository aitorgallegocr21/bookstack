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
});
