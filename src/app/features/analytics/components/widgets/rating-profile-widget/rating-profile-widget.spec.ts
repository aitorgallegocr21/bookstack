import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { RatingProfileWidgetComponent } from './rating-profile-widget';

describe('RatingProfileWidgetComponent', () => {
  let fixture: ComponentFixture<RatingProfileWidgetComponent>;
  let analyticsService: AnalyticsService;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let logsSignal: ReturnType<typeof signal<ReadingLog[]>>;

  const createBook = (overrides: Partial<Book> & { id: string; title: string }): Book => ({
    author: 'Author',
    totalPages: 300,
    currentPage: 300,
    status: 'completed',
    format: 'Físico',
    endDate: '2026-03-10',
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-03-10T10:00:00.000Z',
    ...overrides,
  });

  const textOf = (el: Element | null): string =>
    (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    localStorage.clear();
    booksSignal = signal<Book[]>([]);
    logsSignal = signal<ReadingLog[]>([]);

    await TestBed.configureTestingModule({
      imports: [RatingProfileWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(RatingProfileWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when no rated books exist and hides critic badge below 3 rated books', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="ratings-empty-state"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="critic-profile-badge"]')).toBeNull();

    booksSignal.set([
      createBook({ id: 'b1', title: 'B1', rating: 9 }),
      createBook({ id: 'b2', title: 'B2', rating: 8 }),
    ]);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="ratings-empty-state"]')).toBeNull();
    expect(el.querySelector('[data-testid="critic-profile-badge"]')).toBeNull();
  });

  it('displays mean, median, critic profile badge when >= 3 rated books, and emits drilldown on bucket click', () => {
    booksSignal.set([
      createBook({ id: 'b1', title: 'B1', rating: 9.5 }),
      createBook({ id: 'b2', title: 'B2', rating: 9 }),
      createBook({ id: 'b3', title: 'B3', rating: 8.5 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="critic-profile-badge"]')).not.toBeNull();
    expect(textOf(el.querySelector('[data-testid="rating-mean-value"]'))).toBe('9.0');
    expect(textOf(el.querySelector('[data-testid="rating-median-value"]'))).toBe('9.0');
    expect(textOf(el.querySelector('[data-testid="rating-count-value"]'))).toBe('3');

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((f) => emitted.push(f));
    (el.querySelector('[data-testid="rating-bucket-9–10"]') as HTMLButtonElement).click();
    expect(emitted).toEqual([{ kind: 'rating-bucket', min: 9, max: 10, label: '9–10' }]);
  });
});
