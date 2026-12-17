import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { SagaAggregation } from '@domain/series/models/series.model';
import { SeriesService } from '@domain/series/services/series.service';
import { AnalyticsService } from '../../../services/analytics.service';
import { SagaAnalyticsWidgetComponent } from './saga-analytics-widget';

describe('SagaAnalyticsWidgetComponent', () => {
  let fixture: ComponentFixture<SagaAnalyticsWidgetComponent>;
  let sagasSignal: ReturnType<typeof signal<SagaAggregation[]>>;

  beforeEach(async () => {
    localStorage.clear();
    sagasSignal = signal<SagaAggregation[]>([]);

    await TestBed.configureTestingModule({
      imports: [SagaAnalyticsWidgetComponent],
      providers: [
        provideRouter([]),
        AnalyticsService,
        { provide: BooksService, useValue: { books: signal<Book[]>([]).asReadonly() } },
        {
          provide: ReadingLogService,
          useValue: { readingLogs: signal<ReadingLog[]>([]).asReadonly() },
        },
        { provide: SeriesService, useValue: { sagas: sagasSignal.asReadonly() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SagaAnalyticsWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when no sagas exist', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="sagas-empty-state"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="explore-sagas-link"]')).not.toBeNull();
  });

  it('renders saga KPIs and top 4 sagas sorted by pages read', () => {
    sagasSignal.set(
      Array.from({ length: 5 }, (_, idx) => ({
        id: `saga-${idx + 1}`,
        normalizedKey: `saga-${idx + 1}`,
        name: `Saga ${idx + 1}`,
        authors: ['Author'],
        books: [],
        timelineSlots: [],
        ownedCount: 3,
        totalTargetVolumes: 3,
        completedCount: idx === 0 ? 3 : 1,
        readingCount: 0,
        pendingCount: idx === 0 ? 0 : 2,
        abandonedCount: 0,
        discardedCount: 0,
        isDropped: false,
        missingVolumes: [],
        totalPages: 900,
        readPages: 900 - idx * 100,
        progressPercent: idx === 0 ? 100 : 33,
        averageRating: 8,
        totalReadingMinutes: 120,
        nextBookToRead: null,
        statusCategory: idx === 0 ? 'completed' : 'reading',
        bentoScale: 'medium',
        lastActivityAt: '2026-03-10T10:00:00.000Z',
      }))
    );
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="sagas-kpi-grid"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-testid^="saga-row-"]').length).toBe(4);
    expect(el.querySelector('[data-testid="saga-row-saga-1"]')?.textContent).toContain('Saga 1');

    const sagaLink = el.querySelector(
      '[data-testid="saga-link-saga-1"]'
    ) as HTMLAnchorElement | null;
    expect(sagaLink).not.toBeNull();
    expect(sagaLink?.getAttribute('href')).toContain('/series?saga=saga-1');
  });
});
