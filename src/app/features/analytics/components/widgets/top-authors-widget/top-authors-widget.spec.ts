import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { TopAuthorsWidgetComponent } from './top-authors-widget';

describe('TopAuthorsWidgetComponent', () => {
  let fixture: ComponentFixture<TopAuthorsWidgetComponent>;
  let analyticsService: AnalyticsService;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let logsSignal: ReturnType<typeof signal<ReadingLog[]>>;

  const createBook = (overrides: Partial<Book> & { id: string; title: string }): Book => ({
    author: 'Default Author',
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
      imports: [TopAuthorsWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(TopAuthorsWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when no authors exist in period', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="top-authors-empty-state"]')).not.toBeNull();
  });

  it('ranks top 6 authors across Books, Pages, and Rating modes and emits drilldown', () => {
    booksSignal.set([
      createBook({
        id: 'b1',
        title: 'B1',
        author: 'Author One With A Very Long Name That Truncates',
        totalPages: 200,
        currentPage: 200,
        rating: 7,
      }),
      createBook({
        id: 'b2',
        title: 'B2',
        author: 'Author One With A Very Long Name That Truncates',
        totalPages: 200,
        currentPage: 200,
        rating: 7,
      }),
      createBook({
        id: 'b3',
        title: 'B3',
        author: 'Pages Giant',
        totalPages: 1200,
        currentPage: 1200,
        rating: 6,
      }),
      createBook({
        id: 'b4',
        title: 'B4',
        author: 'Top Critic',
        totalPages: 150,
        currentPage: 150,
        rating: 9.8,
      }),
      createBook({
        id: 'b5',
        title: 'B5',
        author: 'Author Four',
        totalPages: 100,
        currentPage: 100,
      }),
      createBook({
        id: 'b6',
        title: 'B6',
        author: 'Author Five',
        totalPages: 100,
        currentPage: 100,
      }),
      createBook({
        id: 'b7',
        title: 'B7',
        author: 'Author Six',
        totalPages: 100,
        currentPage: 100,
      }),
      createBook({
        id: 'b8',
        title: 'B8',
        author: 'Author Seven',
        totalPages: 100,
        currentPage: 100,
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('[data-testid^="top-author-item-"]');
    expect(items.length).toBe(6);
    expect(textOf(items[0])).toContain('Author One');
    expect(items[0].querySelector('.truncate')).not.toBeNull();

    // Pages mode -> Pages Giant first
    (el.querySelector('[data-testid="authors-mode-pages"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(textOf(el.querySelector('[data-testid="top-author-item-0"]'))).toContain('Pages Giant');

    // Rating mode -> Top Critic first
    (el.querySelector('[data-testid="authors-mode-rating"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const topRatedBtn = el.querySelector('[data-testid="top-author-item-0"]') as HTMLButtonElement;
    expect(textOf(topRatedBtn)).toContain('Top Critic');

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((f) => emitted.push(f));
    topRatedBtn.click();
    expect(emitted).toEqual([{ kind: 'author', author: 'Top Critic' }]);
  });
});
