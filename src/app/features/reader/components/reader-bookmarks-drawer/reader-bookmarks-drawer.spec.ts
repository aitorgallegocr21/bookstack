import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ReadingAnnotation } from '@domain/books/models/reading-annotation.model';
import {
  QuickReaderAnnotationEvent,
  ReaderBookmarksDrawerComponent,
} from './reader-bookmarks-drawer';

@Component({
  standalone: true,
  imports: [ReaderBookmarksDrawerComponent],
  template: `
    <app-reader-bookmarks-drawer
      [isOpen]="isOpen()"
      [annotations]="annotations()"
      [currentCfi]="currentCfi()"
      [canBookmarkCurrent]="canBookmarkCurrent()"
      (toggleCurrentRequested)="toggledCount = toggledCount + 1"
      (bookmarkSelected)="selectedCfi = $event"
      (bookmarkDeleted)="deletedId = $event"
      (quickAnnotationAdded)="quickAdded.push($event)"
      (closed)="closedCount = closedCount + 1"
    />
  `,
})
class HostComponent {
  readonly isOpen = signal(true);
  readonly annotations = signal<ReadingAnnotation[]>([]);
  readonly currentCfi = signal<string | null>('epubcfi(/6/4!/2/4)');
  readonly canBookmarkCurrent = signal(true);
  toggledCount = 0;
  selectedCfi: string | null = null;
  deletedId: string | null = null;
  quickAdded: QuickReaderAnnotationEvent[] = [];
  closedCount = 0;
}

describe('ReaderBookmarksDrawerComponent', () => {
  it('renders empty state and toggles current bookmark button', () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="reader-bookmarks-empty"]')).not.toBeNull();

    const toggleBtn = root.querySelector(
      '[data-testid="reader-bookmark-toggle-btn"]'
    ) as HTMLButtonElement;
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    toggleBtn.click();
    expect(fixture.componentInstance.toggledCount).toBe(1);
  });

  it('lists bookmarks, marks active CFI, switches tabs, emits jump/delete and quick-add events', () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.annotations.set([
      {
        id: 'bm-1',
        bookId: 'book-1',
        type: 'bookmark',
        cfi: 'epubcfi(/6/4!/2/4)',
        content: 'Chapter 1: Loomings',
        progressFraction: 0.14,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'bm-2',
        bookId: 'book-1',
        type: 'bookmark',
        cfi: 'epubcfi(/6/8!/2/12)',
        content: 'Chapter 4: The Counterpane',
        progressFraction: 0.42,
        createdAt: '2026-12-02T11:30:00.000Z',
        updatedAt: '2026-12-02T11:30:00.000Z',
      },
      {
        id: 'q-1',
        bookId: 'book-1',
        type: 'quote',
        cfi: 'epubcfi(/6/10!/2/2)',
        content: 'Call me Ishmael.',
        progressFraction: 0.05,
        createdAt: '2026-12-03T11:30:00.000Z',
        updatedAt: '2026-12-03T11:30:00.000Z',
      },
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="reader-bookmarks-empty"]')).toBeNull();
    expect(root.querySelector('[data-testid="reader-bookmarks-count"]')?.textContent?.trim()).toBe(
      '3'
    );

    const toggleBtn = root.querySelector(
      '[data-testid="reader-bookmark-toggle-btn"]'
    ) as HTMLButtonElement;
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    (root.querySelector('[data-testid="reader-bookmark-jump-bm-2"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.selectedCfi).toBe('epubcfi(/6/8!/2/12)');

    (
      root.querySelector('[data-testid="reader-bookmark-delete-bm-1"]') as HTMLButtonElement
    ).click();
    expect(fixture.componentInstance.deletedId).toBe('bm-1');

    (root.querySelector('[data-testid="reader-tab-quote"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="reader-bookmark-item-q-1"]')).not.toBeNull();

    const textarea = root.querySelector('#reader-quick-annotation-input') as HTMLTextAreaElement;
    textarea.value = 'Quick reader quote';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (root.querySelector('[data-testid="reader-quick-save-btn"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.quickAdded).toEqual([
      { type: 'quote', content: 'Quick reader quote' },
    ]);
  });
});
