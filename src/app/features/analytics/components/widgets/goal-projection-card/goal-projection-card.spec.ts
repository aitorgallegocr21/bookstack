import { signal } from '@angular/core';
import { ComponentFixture, DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Book, ReadingGoals, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { ReadingStatsService } from '@domain/books/services/reading-stats.service';
import { AnalyticsService } from '../../../services/analytics.service';
import { GoalProjectionCardComponent } from './goal-projection-card';

describe('GoalProjectionCardComponent', () => {
  let fixture: ComponentFixture<GoalProjectionCardComponent>;
  let analyticsService: AnalyticsService;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let logsSignal: ReturnType<typeof signal<ReadingLog[]>>;
  let goalsSignal: ReturnType<typeof signal<ReadingGoals>>;
  let saveGoalsMock: ReturnType<typeof vi.fn>;

  const createBook = (overrides: Partial<Book> & { id: string; title: string }): Book => ({
    author: 'Default Author',
    totalPages: 300,
    currentPage: 0,
    status: 'completed',
    format: 'Físico',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    ...overrides,
  });

  const createLog = (
    overrides: Partial<ReadingLog> & { id: string; bookId: string; date: string; pagesRead: number }
  ): ReadingLog => ({
    createdAt: `${overrides.date}T10:00:00.000Z`,
    ...overrides,
  });

  const textOf = (el: Element | null): string =>
    (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    localStorage.clear();
    booksSignal = signal<Book[]>([]);
    logsSignal = signal<ReadingLog[]>([]);
    goalsSignal = signal<ReadingGoals>({ year: 2026, targetBooks: 24, targetPages: 7300 });
    saveGoalsMock = vi.fn((next: ReadingGoals) => {
      goalsSignal.set(next);
      return true;
    });

    await TestBed.configureTestingModule({
      imports: [GoalProjectionCardComponent],
      deferBlockBehavior: DeferBlockBehavior.Playthrough,
      providers: [
        provideRouter([]),
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
        {
          provide: ReadingStatsService,
          useValue: { goals: goalsSignal.asReadonly(), saveGoals: saveGoalsMock },
        },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    // Mid-year: ~50% elapsed (day 182 of 365)
    analyticsService.setReferenceDate(new Date('2026-07-01T12:00:00'));

    fixture = TestBed.createComponent(GoalProjectionCardComponent);
    fixture.detectChanges();
  });

  it('renders a configure goals CTA when both targetBooks and targetPages are 0', () => {
    goalsSignal.set({ year: 2026, targetBooks: 0, targetPages: 0 });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="goal-projection-empty-cta"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="goal-projection-books"]')).toBeNull();
    expect(el.querySelector('[data-testid="goal-projection-pages"]')).toBeNull();
  });

  it('shows ahead status and year-end forecast when pace exceeds expected progress', () => {
    booksSignal.set(
      Array.from({ length: 16 }, (_, idx) =>
        createBook({
          id: `b-${idx}`,
          title: `Book ${idx}`,
          endDate: '2026-06-10',
        })
      )
    );
    logsSignal.set([createLog({ id: 'l-1', bookId: 'b-0', date: '2026-06-10', pagesRead: 300 })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(textOf(el.querySelector('[data-testid="goal-projection-books-status"]'))).toContain(
      'Adelantado por'
    );
    expect(textOf(el.querySelector('[data-testid="goal-projection-pages-status"]'))).toContain(
      'Adelantado por'
    );
    expect(textOf(el.querySelector('[data-testid="goal-projection-forecast"]'))).toContain('~');
    expect(el.querySelector('[data-testid="goal-projection-required-pace"]')).not.toBeNull();
  });

  it('shows behind status and required daily pace when behind schedule', () => {
    booksSignal.set([createBook({ id: 'b-1', title: 'Book 1', endDate: '2026-02-10' })]);
    logsSignal.set([createLog({ id: 'l-1', bookId: 'b-1', date: '2026-02-10', pagesRead: 300 })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(textOf(el.querySelector('[data-testid="goal-projection-books-status"]'))).toContain(
      'Por detrás por'
    );
    expect(textOf(el.querySelector('[data-testid="goal-projection-pages-status"]'))).toContain(
      'Por detrás por'
    );
    expect(textOf(el.querySelector('[data-testid="goal-projection-required-pace"]'))).toContain(
      'págs/día'
    );
  });

  it('shows completed status and target-reached banner when both annual targets are met', () => {
    goalsSignal.set({ year: 2026, targetBooks: 2, targetPages: 500 });
    booksSignal.set([
      createBook({
        id: 'b-1',
        title: 'Book 1',
        totalPages: 300,
        currentPage: 300,
        endDate: '2026-03-01',
      }),
      createBook({
        id: 'b-2',
        title: 'Book 2',
        totalPages: 300,
        currentPage: 300,
        endDate: '2026-05-01',
      }),
    ]);
    logsSignal.set([createLog({ id: 'l-1', bookId: 'b-1', date: '2026-03-01', pagesRead: 600 })]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(textOf(el.querySelector('[data-testid="goal-projection-books-status"]'))).toContain(
      'Completado'
    );
    expect(textOf(el.querySelector('[data-testid="goal-projection-pages-status"]'))).toContain(
      'Completado'
    );
    expect(el.querySelector('[data-testid="goal-projection-target-reached"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="goal-projection-required-pace"]')).toBeNull();
  });

  it('opens shared goal editor modal from Edit Goals button and persists updated targets', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const editBtn = el.querySelector(
      '[data-testid="goal-projection-edit-btn"]'
    ) as HTMLButtonElement;
    expect(editBtn).not.toBeNull();

    editBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const booksInput = el.querySelector('#goal-books-input') as HTMLInputElement;
    const pagesInput = el.querySelector('#goal-pages-input') as HTMLInputElement;
    expect(booksInput).not.toBeNull();

    booksInput.value = '30';
    booksInput.dispatchEvent(new Event('input'));
    pagesInput.value = '9000';
    pagesInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveButton = el.querySelectorAll('[role="dialog"] button')[2] as HTMLButtonElement;
    saveButton.click();
    fixture.detectChanges();

    expect(saveGoalsMock).toHaveBeenCalledWith({
      year: 2026,
      targetBooks: 30,
      targetPages: 9000,
    });
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });
});
