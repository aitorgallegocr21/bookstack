import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UiStateService } from '../../../../../core/services/ui-state.service';
import { Book } from '@domain/books/models/book.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { AnalyticsDrilldownModalComponent } from './analytics-drilldown-modal';

describe('AnalyticsDrilldownModalComponent', () => {
  const sampleBooks: Book[] = [
    {
      id: 'b1',
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'completed',
      totalPages: 412,
      currentPage: 412,
      rating: 5,
      genre: ['Sci-Fi'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  const mockUiState = {
    acquireScrollLock: vi.fn(),
    releaseScrollLock: vi.fn(),
  };

  beforeEach(async () => {
    mockUiState.acquireScrollLock.mockClear();
    mockUiState.releaseScrollLock.mockClear();

    await TestBed.configureTestingModule({
      imports: [AnalyticsDrilldownModalComponent],
      providers: [
        provideRouter([]),
        {
          provide: UiStateService,
          useValue: mockUiState,
        },
        {
          provide: AnalyticsService,
          useValue: {
            getDrilldownBooks: vi.fn().mockReturnValue(sampleBooks),
          },
        },
      ],
    }).compileComponents();
  });

  it('acquires scroll lock on init and releases it on destroy', () => {
    const fixture = TestBed.createComponent(AnalyticsDrilldownModalComponent);
    fixture.componentRef.setInput('filter', { kind: 'genre', genre: 'Sci-Fi' });
    fixture.detectChanges();

    expect(mockUiState.acquireScrollLock).toHaveBeenCalledTimes(1);

    fixture.destroy();
    expect(mockUiState.releaseScrollLock).toHaveBeenCalledTimes(1);
  });

  it('renders matching books and catalog link', () => {
    const fixture = TestBed.createComponent(AnalyticsDrilldownModalComponent);
    fixture.componentRef.setInput('filter', { kind: 'genre', genre: 'Sci-Fi' });
    fixture.detectChanges();

    const heading = fixture.nativeElement.querySelector(
      '[data-testid="analytics-drilldown-heading"]'
    ) as HTMLElement;
    expect(heading.textContent).toContain('Sci-Fi');
    expect(heading.textContent).toContain('1');

    const bookItem = fixture.nativeElement.querySelector(
      '[data-testid="drilldown-book-item-b1"]'
    ) as HTMLButtonElement | null;
    expect(bookItem).toBeTruthy();
    expect(bookItem?.textContent).toContain('Dune');

    const catalogLink = fixture.nativeElement.querySelector(
      '[data-testid="drilldown-open-catalog-link"]'
    );
    expect(catalogLink).toBeTruthy();
  });

  it('emits closed on Escape key press', () => {
    const fixture = TestBed.createComponent(AnalyticsDrilldownModalComponent);
    fixture.componentRef.setInput('filter', { kind: 'genre', genre: 'Sci-Fi' });
    const closedSpy = vi.fn();
    fixture.componentInstance.closed.subscribe(closedSpy);
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(closedSpy).toHaveBeenCalledTimes(1);
  });
});
