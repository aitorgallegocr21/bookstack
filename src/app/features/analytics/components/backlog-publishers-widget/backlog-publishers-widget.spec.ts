import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '../../../books/models/book.model';
import { BooksService } from '../../../books/services/books.service';
import { ReadingLogService } from '../../../books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../models/analytics.model';
import { AnalyticsService } from '../../services/analytics.service';
import { BacklogPublishersWidgetComponent } from './backlog-publishers-widget';

describe('BacklogPublishersWidgetComponent', () => {
  let fixture: ComponentFixture<BacklogPublishersWidgetComponent>;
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
      imports: [BacklogPublishersWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(BacklogPublishersWidgetComponent);
    fixture.detectChanges();
  });

  it('hides top publishers section when no books have a publisher', () => {
    booksSignal.set([
      createBook({
        id: 'tbr-1',
        title: 'Pending Book',
        status: 'pending',
        totalPages: 400,
        currentPage: 0,
        endDate: undefined,
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="backlog-section"]')?.textContent).toContain('400');
    expect(el.querySelector('[data-testid="backlog-eta"]')?.textContent?.trim()).toBe('—');
    expect(el.querySelector('[data-testid="top-publishers-section"]')).toBeNull();
  });

  it('displays TBR clear-time forecast and emits publisher drilldown', () => {
    booksSignal.set([
      createBook({
        id: 'read-1',
        title: 'Read Book',
        publisher: 'Minotauro',
        totalPages: 1200,
        currentPage: 1200,
        endDate: '2026-03-10',
      }),
      createBook({
        id: 'tbr-1',
        title: 'Pending Book',
        status: 'pending',
        totalPages: 300,
        currentPage: 0,
        endDate: undefined,
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="backlog-eta"]')?.textContent?.trim()).not.toBe('—');
    expect(el.querySelector('[data-testid="top-publishers-section"]')).not.toBeNull();

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((filter) => emitted.push(filter));

    const pubBtn = el.querySelector('[data-testid="publisher-row-Minotauro"]') as HTMLButtonElement;
    pubBtn.click();

    expect(emitted).toEqual([{ kind: 'publisher', publisher: 'Minotauro' }]);
  });
});
