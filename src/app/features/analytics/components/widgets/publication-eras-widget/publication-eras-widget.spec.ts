import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { PublicationErasWidgetComponent } from './publication-eras-widget';

describe('PublicationErasWidgetComponent', () => {
  let fixture: ComponentFixture<PublicationErasWidgetComponent>;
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
      imports: [PublicationErasWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(PublicationErasWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when no books have publication years', () => {
    booksSignal.set([createBook({ id: 'b1', title: 'Undated' })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="eras-empty-state"]')).not.toBeNull();
  });

  it('renders decade bars, oldest/newest highlights, and emits drilldown on click', () => {
    booksSignal.set([
      createBook({ id: 'b1', title: 'Classic 1940', publicationYear: 1940 }),
      createBook({ id: 'b2', title: 'Modern 2024', publicationYear: 2024 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="eras-histogram"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="eras-oldest"]')?.textContent).toContain('Classic 1940');
    expect(el.querySelector('[data-testid="eras-newest"]')?.textContent).toContain('Modern 2024');

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((filter) => emitted.push(filter));

    const barBtn = el.querySelector('[data-testid="era-bar-2020s+"]') as HTMLButtonElement;
    barBtn.click();

    expect(emitted).toEqual([{ kind: 'era', era: '2020s+' }]);
  });
});
