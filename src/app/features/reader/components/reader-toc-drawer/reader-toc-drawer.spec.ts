import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReaderTocDrawerComponent } from './reader-toc-drawer';

describe('ReaderTocDrawerComponent', () => {
  let fixture: ComponentFixture<ReaderTocDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReaderTocDrawerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReaderTocDrawerComponent);
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('toc', [
      {
        label: 'Book One',
        href: 'ch1.xhtml',
        subitems: [{ label: 'Section 1.1', href: 'ch1.xhtml#s1' }],
      },
      { label: 'Book Two', href: 'ch2.xhtml' },
    ]);
    fixture.componentRef.setInput('activeHref', 'ch1.xhtml#s1');
    fixture.detectChanges();
  });

  it('renders nested TOC rows, marks the active chapter, and emits chapterSelected on click', () => {
    const selectSpy = vi.fn();
    fixture.componentInstance.chapterSelected.subscribe(selectSpy);

    const items = fixture.nativeElement.querySelectorAll(
      '[data-testid="reader-toc-item"]'
    ) as NodeListOf<HTMLButtonElement>;

    expect(items.length).toBe(3);
    expect(items[1].getAttribute('aria-current')).toBe('location');
    expect(items[0].getAttribute('aria-current')).toBeNull();

    items[2].click();
    expect(selectSpy).toHaveBeenCalledWith('ch2.xhtml');
  });

  it('shows empty state when book has no TOC and emits closed on backdrop click', () => {
    const closeSpy = vi.fn();
    fixture.componentInstance.closed.subscribe(closeSpy);
    fixture.componentRef.setInput('toc', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="reader-toc-empty"]')).not.toBeNull();

    (
      fixture.nativeElement.querySelector('[data-testid="reader-toc-backdrop"]') as HTMLElement
    ).click();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
