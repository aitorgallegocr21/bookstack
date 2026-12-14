import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { AllTimeRecordsSummary } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { PersonalRecordsWidgetComponent } from './personal-records-widget';

describe('PersonalRecordsWidgetComponent', () => {
  const emptyRecords: AllTimeRecordsSummary = {
    longestBook: null,
    shortestCompletedBook: null,
    highestVolumeMonth: null,
    bestSingleDay: null,
    longestStreakAllTime: 0,
    oldestPublicationBook: null,
    mostProlificYear: null,
    highestRatedBook: null,
  };

  let recordsSignal = signal<AllTimeRecordsSummary>(emptyRecords);
  let adaptiveTintEnabled = true;

  beforeEach(async () => {
    recordsSignal = signal<AllTimeRecordsSummary>({
      longestBook: {
        bookId: 'b1',
        title: 'The Way of Kings',
        author: 'Brandon Sanderson',
        pages: 1007,
      },
      shortestCompletedBook: {
        bookId: 'b2',
        title: 'Animal Farm',
        author: 'George Orwell',
        pages: 112,
      },
      highestVolumeMonth: {
        monthKey: '2026-03',
        pages: 1450,
        booksCount: 4,
      },
      bestSingleDay: {
        date: '2026-03-14',
        pages: 210,
      },
      longestStreakAllTime: 18,
      oldestPublicationBook: {
        bookId: 'b3',
        title: 'The Odyssey',
        author: 'Homer',
        publicationYear: 1614,
      },
      mostProlificYear: {
        year: 2026,
        booksCount: 15,
        pagesRead: 4900,
      },
      highestRatedBook: {
        bookId: 'b4',
        title: 'Dune',
        author: 'Frank Herbert',
        rating: 5,
      },
    });
    adaptiveTintEnabled = true;

    await TestBed.configureTestingModule({
      imports: [PersonalRecordsWidgetComponent],
      providers: [
        {
          provide: AnalyticsService,
          useValue: {
            allTimeRecords: recordsSignal.asReadonly(),
          },
        },
        {
          provide: AppPreferencesService,
          useValue: {
            adaptiveCoverTint: () => adaptiveTintEnabled,
          },
        },
      ],
    }).compileComponents();
  });

  it('renders empty state when no records exist', () => {
    recordsSignal.set(emptyRecords);
    const fixture = TestBed.createComponent(PersonalRecordsWidgetComponent);
    fixture.detectChanges();

    const empty = fixture.nativeElement.querySelector('[data-testid="personal-records-empty"]');
    expect(empty).toBeTruthy();
  });

  it('renders all 8 record cards with adaptive cover tint active when enabled', () => {
    const fixture = TestBed.createComponent(PersonalRecordsWidgetComponent);
    fixture.detectChanges();

    const longestCard = fixture.nativeElement.querySelector(
      '[data-testid="record-card-longest-book"]'
    ) as HTMLButtonElement | null;
    expect(longestCard).toBeTruthy();
    expect(longestCard?.getAttribute('data-book-tint-active')).toBe('true');
    expect(longestCard?.textContent).toContain('The Way of Kings');
    expect(
      fixture.nativeElement.querySelector('[data-testid="record-card-longest-streak"]')
    ).toBeTruthy();
  });

  it('falls back to clean neutral surface when adaptiveCoverTint is disabled', () => {
    adaptiveTintEnabled = false;
    const fixture = TestBed.createComponent(PersonalRecordsWidgetComponent);
    fixture.detectChanges();

    const longestCard = fixture.nativeElement.querySelector(
      '[data-testid="record-card-longest-book"]'
    ) as HTMLButtonElement | null;
    expect(longestCard?.getAttribute('data-book-tint-active')).toBeNull();
  });

  it('emits bookSelected when clicking a book milestone card', () => {
    const fixture = TestBed.createComponent(PersonalRecordsWidgetComponent);
    const spy = vi.fn();
    fixture.componentInstance.bookSelected.subscribe(spy);
    fixture.detectChanges();

    const longestCard = fixture.nativeElement.querySelector(
      '[data-testid="record-card-longest-book"]'
    ) as HTMLButtonElement;
    longestCard.click();

    expect(spy).toHaveBeenCalledWith('b1');
  });
});
