import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '../../../books/models/book.model';
import { BooksService } from '../../../books/services/books.service';
import { ReadingLogService } from '../../../books/services/reading-log.service';
import { AnalyticsService } from '../../services/analytics.service';
import { ReadingHabitsSectionComponent } from './reading-habits-section';

describe('ReadingHabitsSectionComponent', () => {
  let fixture: ComponentFixture<ReadingHabitsSectionComponent>;
  let analyticsService: AnalyticsService;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let logsSignal: ReturnType<typeof signal<ReadingLog[]>>;

  const createBook = (overrides: Partial<Book> & { id: string; title: string }): Book => ({
    author: 'Default Author',
    totalPages: 300,
    currentPage: 0,
    status: 'pending',
    format: 'Físico',
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
    ...overrides,
  });

  const createLog = (
    overrides: Partial<ReadingLog> & { id: string; date: string }
  ): ReadingLog => ({
    bookId: 'book-1',
    pagesRead: 25,
    createdAt: '2026-06-01T10:00:00.000Z',
    ...overrides,
  });

  const textOf = (el: Element | null): string =>
    (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    localStorage.clear();
    booksSignal = signal<Book[]>([]);
    logsSignal = signal<ReadingLog[]>([]);

    await TestBed.configureTestingModule({
      imports: [ReadingHabitsSectionComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(ReadingHabitsSectionComponent);
    fixture.detectChanges();
  });

  it('renders empty weekday sessions and empty session depth states when no activity exists', () => {
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="weekday-pace-empty-state"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="weekday-peak-badge"]')).toBeNull();
    expect(el.querySelector('[data-testid="session-depth-empty-state"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="weekday-weekend-split"]')).toBeNull();
  });

  it('renders Monday-Sunday pace bars, peak day badge, and scales bar heights relative to peak', () => {
    // 2026-06-08 is Monday, 2026-06-10 is Wednesday, 2026-06-14 is Sunday
    logsSignal.set([
      createLog({ id: 'l1', date: '2026-06-08', pagesRead: 40 }),
      createLog({ id: 'l2', date: '2026-06-10', pagesRead: 50 }),
      createLog({ id: 'l3', date: '2026-06-10', pagesRead: 30 }),
      createLog({ id: 'l4', date: '2026-06-14', pagesRead: 20 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="weekday-pace-empty-state"]')).toBeNull();

    const peakBadge = el.querySelector('[data-testid="weekday-peak-badge"]');
    expect(textOf(peakBadge)).toContain('Día estrella');
    expect(textOf(peakBadge)).toContain('X');

    const monBar = el.querySelector('[data-testid="weekday-bar-fill-mon"]') as HTMLElement;
    const tueBar = el.querySelector('[data-testid="weekday-bar-fill-tue"]') as HTMLElement;
    const wedBar = el.querySelector('[data-testid="weekday-bar-fill-wed"]') as HTMLElement;
    const sunBar = el.querySelector('[data-testid="weekday-bar-fill-sun"]') as HTMLElement;

    expect(wedBar.style.height).toBe('100%');
    expect(monBar.style.height).toBe('50%');
    expect(sunBar.style.height).toBe('25%');
    expect(tueBar.style.height).toBe('0%');
    expect(wedBar.className).toContain('bg-amber-500');
  });

  it('renders Weekday vs. Weekend split bar and 3-stat session depth metrics', () => {
    booksSignal.set([
      createBook({
        id: 'b1',
        title: 'Dune',
        author: 'Frank Herbert',
        totalPages: 688,
        currentPage: 400,
        status: 'reading',
      }),
    ]);

    // 2026-06-10 (Wed, weekday): 60 pages; 2026-06-13 (Sat, weekend): 40 pages
    // Total = 100 pages across 2 sessions -> 60% weekdays, 40% weekend, avg 50 págs/session
    logsSignal.set([
      createLog({ id: 'l1', bookId: 'b1', date: '2026-06-10', pagesRead: 60 }),
      createLog({ id: 'l2', bookId: 'b1', date: '2026-06-13', pagesRead: 40 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="session-depth-empty-state"]')).toBeNull();

    expect(textOf(el.querySelector('[data-testid="split-weekdays-label"]'))).toContain('60%');
    expect(textOf(el.querySelector('[data-testid="split-weekend-label"]'))).toContain('40%');

    const weekdaysBar = el.querySelector('[data-testid="split-weekdays-bar"]') as HTMLElement;
    const weekendBar = el.querySelector('[data-testid="split-weekend-bar"]') as HTMLElement;
    expect(weekdaysBar.style.width).toBe('60%');
    expect(weekendBar.style.width).toBe('40%');

    expect(textOf(el.querySelector('[data-testid="session-stat-avg"]'))).toContain('50 págs');
    expect(textOf(el.querySelector('[data-testid="session-stat-longest"]'))).toContain('60 págs');
    expect(textOf(el.querySelector('[data-testid="session-stat-longest"]'))).toContain('Dune');
    expect(textOf(el.querySelector('[data-testid="session-stat-longest"]'))).toContain(
      '10/06/2026'
    );
    expect(textOf(el.querySelector('[data-testid="session-stat-total"]'))).toContain('2');
  });
});
