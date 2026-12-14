import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { LengthLongevityWidgetComponent } from './length-longevity-widget';

describe('LengthLongevityWidgetComponent', () => {
  let fixture: ComponentFixture<LengthLongevityWidgetComponent>;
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

  beforeEach(async () => {
    localStorage.clear();
    booksSignal = signal<Book[]>([]);
    logsSignal = signal<ReadingLog[]>([]);

    await TestBed.configureTestingModule({
      imports: [LengthLongevityWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(LengthLongevityWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when no books have valid page counts', () => {
    booksSignal.set([createBook({ id: 'b0', title: 'Zero Pages', totalPages: 0, currentPage: 0 })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="length-empty-state"]')).not.toBeNull();
  });

  it('renders length buckets, longevity highlights, and emits drilldown on click', () => {
    booksSignal.set([
      createBook({
        id: 'b1',
        title: 'Quick Novella',
        totalPages: 180,
        currentPage: 180,
        startDate: '2026-03-01',
        endDate: '2026-03-03',
        rating: 8,
      }),
      createBook({
        id: 'b2',
        title: 'Grand Epic',
        totalPages: 820,
        currentPage: 820,
        startDate: '2026-02-01',
        endDate: '2026-02-21',
        rating: 9.5,
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="length-buckets-list"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="longevity-fastest"]')?.textContent).toContain(
      'Quick Novella'
    );
    expect(el.querySelector('[data-testid="longevity-slowest"]')?.textContent).toContain(
      'Grand Epic'
    );

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((filter) => emitted.push(filter));

    const epicBtn = el.querySelector('[data-testid="length-bucket-epic"]') as HTMLButtonElement;
    epicBtn.click();

    expect(emitted).toEqual([{ kind: 'length-bucket', bucket: 'epic' }]);
  });

  it('shows graceful note when completed books lack startDate', () => {
    booksSignal.set([createBook({ id: 'b3', title: 'No Start', totalPages: 320 })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="longevity-no-dates"]')).not.toBeNull();
  });
});
