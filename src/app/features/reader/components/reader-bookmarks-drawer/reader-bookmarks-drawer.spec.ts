import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { EbookBookmark } from '../../../books/models/ebook.model';
import { ReaderBookmarksDrawerComponent } from './reader-bookmarks-drawer';

@Component({
  standalone: true,
  imports: [ReaderBookmarksDrawerComponent],
  template: `
    <app-reader-bookmarks-drawer
      [isOpen]="isOpen()"
      [bookmarks]="bookmarks()"
      [currentCfi]="currentCfi()"
      [canBookmarkCurrent]="canBookmarkCurrent()"
      (toggleCurrentRequested)="toggledCount = toggledCount + 1"
      (bookmarkSelected)="selectedCfi = $event"
      (bookmarkDeleted)="deletedId = $event"
      (closed)="closedCount = closedCount + 1"
    />
  `,
})
class HostComponent {
  readonly isOpen = signal(true);
  readonly bookmarks = signal<EbookBookmark[]>([]);
  readonly currentCfi = signal<string | null>('epubcfi(/6/4!/2/4)');
  readonly canBookmarkCurrent = signal(true);
  toggledCount = 0;
  selectedCfi: string | null = null;
  deletedId: string | null = null;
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

  it('lists bookmarks, marks active CFI, emits jump and delete events', () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.bookmarks.set([
      {
        id: 'bm-1',
        cfi: 'epubcfi(/6/4!/2/4)',
        label: 'Chapter 1: Loomings',
        progressFraction: 0.14,
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'bm-2',
        cfi: 'epubcfi(/6/8!/2/12)',
        label: 'Chapter 4: The Counterpane',
        progressFraction: 0.42,
        createdAt: '2026-12-02T11:30:00.000Z',
      },
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="reader-bookmarks-empty"]')).toBeNull();
    expect(root.querySelector('[data-testid="reader-bookmarks-count"]')?.textContent?.trim()).toBe(
      '2'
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
  });
});
