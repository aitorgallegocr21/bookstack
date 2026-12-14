import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { AnalyticsService } from '../../../services/analytics.service';
import { ActivityHeatmapWidgetComponent } from './activity-heatmap-widget';

describe('ActivityHeatmapWidgetComponent', () => {
  let fixture: ComponentFixture<ActivityHeatmapWidgetComponent>;
  let analyticsService: AnalyticsService;
  let appPreferences: AppPreferencesService;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let logsSignal: ReturnType<typeof signal<ReadingLog[]>>;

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
      imports: [ActivityHeatmapWidgetComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    appPreferences = TestBed.inject(AppPreferencesService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(ActivityHeatmapWidgetComponent);
    fixture.detectChanges();
  });

  it('renders empty state when there is no activity in the period', () => {
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="heatmap-empty-state"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="heatmap-detail-bar"]')).toBeNull();
    expect(textOf(el.querySelector('[data-testid="heatmap-footer-active-days"]'))).toContain('0');
  });

  it('renders active cells with progressive intensity levels and updates detail bar on click/focus', () => {
    appPreferences.updatePreferences({ trackReadingTime: true });
    logsSignal.set([
      createLog({ id: 'l1', date: '2026-06-05', pagesRead: 10, timeSpentMinutes: 15 }),
      createLog({ id: 'l2', date: '2026-06-10', pagesRead: 80, timeSpentMinutes: 70 }),
      createLog({ id: 'l3', date: '2026-06-12', pagesRead: 35, timeSpentMinutes: 30 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="heatmap-empty-state"]')).toBeNull();

    const lowCell = el.querySelector(
      '[data-testid="heatmap-cell-2026-06-05"]'
    ) as HTMLButtonElement | null;
    const peakCell = el.querySelector(
      '[data-testid="heatmap-cell-2026-06-10"]'
    ) as HTMLButtonElement | null;

    expect(lowCell).not.toBeNull();
    expect(peakCell).not.toBeNull();
    expect(lowCell?.tagName).toBe('BUTTON');
    expect(peakCell?.getAttribute('data-level')).toBe('4');
    expect(lowCell?.getAttribute('data-level')).toBe('1');
    expect(peakCell?.getAttribute('aria-label')).toContain('80 págs');
    expect(peakCell?.getAttribute('aria-label')).toContain('70 min');

    let emittedDate: string | null = null;
    const sub = fixture.componentInstance.daySelected.subscribe((cell) => {
      emittedDate = cell.date;
    });

    peakCell?.click();
    fixture.detectChanges();

    expect(emittedDate).toBe('2026-06-10');
    expect(peakCell?.getAttribute('aria-pressed')).toBe('true');
    const detailBar = el.querySelector('[data-testid="heatmap-detail-bar"]');
    expect(textOf(detailBar)).toContain('10/06/2026');
    expect(textOf(detailBar)).toContain('80 págs');
    expect(textOf(detailBar)).toContain('70 min');

    // Focus another cell previews it in the detail bar
    lowCell?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(textOf(detailBar)).toContain('05/06/2026');
    expect(textOf(detailBar)).toContain('10 págs');

    sub.unsubscribe();
  });

  it('hides reading minutes in detail strip when showTimeMetrics is disabled', () => {
    appPreferences.updatePreferences({ trackReadingTime: false });
    logsSignal.set([
      createLog({ id: 'l1', date: '2026-06-10', pagesRead: 50, timeSpentMinutes: 45 }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const cell = el.querySelector(
      '[data-testid="heatmap-cell-2026-06-10"]'
    ) as HTMLButtonElement | null;
    cell?.click();
    fixture.detectChanges();

    const detailBar = el.querySelector('[data-testid="heatmap-detail-bar"]');
    expect(textOf(detailBar)).toContain('50 págs');
    expect(textOf(detailBar)).not.toContain('45 min');
    expect(el.querySelector('[data-testid="heatmap-estimated-badge"]')).toBeNull();
  });

  it('shows the Estimated badge in the detail strip for inferred-only days', () => {
    booksSignal.set([
      {
        id: 'book-inferred',
        title: 'Inferred Span Book',
        author: 'Author',
        totalPages: 100,
        currentPage: 100,
        status: 'completed',
        format: 'physical',
        startDate: '2026-06-01',
        endDate: '2026-06-04',
        createdAt: '2026-06-01T10:00:00.000Z',
        updatedAt: '2026-06-04T10:00:00.000Z',
      },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const cell = el.querySelector(
      '[data-testid="heatmap-cell-2026-06-02"]'
    ) as HTMLButtonElement | null;
    cell?.click();
    fixture.detectChanges();

    const badge = el.querySelector('[data-testid="heatmap-estimated-badge"]');
    expect(badge).not.toBeNull();
    expect(textOf(badge)).toBe('Estimado');
  });

  it('uses --accent-primary token instead of --accent for all intensity levels', () => {
    const comp = fixture.componentInstance;
    for (const level of [1, 2, 3, 4] as const) {
      const color = comp.intensityColor(level);
      expect(color).toBeTruthy();
      expect(color).toContain('var(--accent-primary)');
      expect(color).not.toMatch(/var\(--accent\)/);
    }
    expect(comp.intensityColor(0)).toBeNull();
  });
});
