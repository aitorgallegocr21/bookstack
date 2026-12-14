import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book, ReadingLog } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import { AnalyticsDrilldownFilter } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { LibraryCompositionSectionComponent } from './library-composition-section';

describe('LibraryCompositionSectionComponent', () => {
  let fixture: ComponentFixture<LibraryCompositionSectionComponent>;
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

  const textOf = (el: Element | null): string =>
    (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    localStorage.clear();
    booksSignal = signal<Book[]>([]);
    logsSignal = signal<ReadingLog[]>([]);

    await TestBed.configureTestingModule({
      imports: [LibraryCompositionSectionComponent],
      providers: [
        AnalyticsService,
        { provide: BooksService, useValue: { books: booksSignal.asReadonly() } },
        { provide: ReadingLogService, useValue: { readingLogs: logsSignal.asReadonly() } },
      ],
    }).compileComponents();

    analyticsService = TestBed.inject(AnalyticsService);
    analyticsService.setReferenceDate(new Date('2026-06-15T12:00:00'));

    fixture = TestBed.createComponent(LibraryCompositionSectionComponent);
    fixture.detectChanges();
  });

  it('renders empty states cleanly when no books exist in the period', () => {
    const el = fixture.nativeElement as HTMLElement;

    expect(textOf(el.querySelector('[data-testid="format-donut-total"]'))).toBe('0');
    expect(el.querySelectorAll('[data-testid^="format-donut-segment-"]').length).toBe(0);
    expect(el.querySelectorAll('[data-testid^="status-bar-segment-"]').length).toBe(0);
    expect(textOf(el.querySelector('[data-testid="status-completion-rate"]'))).toContain('0%');
    expect(textOf(el.querySelector('[data-testid="status-abandonment-rate"]'))).toContain('0%');
  });

  it('renders SVG donut segments, toggles books/pages mode, and emits format drilldown', () => {
    booksSignal.set([
      createBook({
        id: 'b1',
        title: 'Physical 1',
        format: 'Físico',
        status: 'completed',
        totalPages: 400,
        currentPage: 400,
        endDate: '2026-03-01',
      }),
      createBook({
        id: 'b2',
        title: 'Physical 2',
        format: 'Físico',
        status: 'reading',
        totalPages: 200,
        currentPage: 100,
      }),
      createBook({
        id: 'b3',
        title: 'Ebook 1',
        format: 'Ebook',
        status: 'completed',
        totalPages: 300,
        currentPage: 300,
        endDate: '2026-04-01',
      }),
      createBook({
        id: 'b4',
        title: 'Audio 1',
        format: 'Audiolibro',
        status: 'pending',
        totalPages: 200,
        currentPage: 0,
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(textOf(el.querySelector('[data-testid="format-donut-total"]'))).toBe('4');

    const physicalSeg = el.querySelector('[data-testid="format-donut-segment-physical"]');
    const ebookSeg = el.querySelector('[data-testid="format-donut-segment-ebook"]');
    const audioSeg = el.querySelector('[data-testid="format-donut-segment-audiobook"]');

    expect(physicalSeg?.getAttribute('stroke-dashoffset')).toBe('0');
    expect(Number(ebookSeg?.getAttribute('stroke-dashoffset'))).toBeLessThan(0);
    expect(Number(audioSeg?.getAttribute('stroke-dashoffset'))).toBeLessThan(
      Number(ebookSeg?.getAttribute('stroke-dashoffset'))
    );

    const physicalLegend = el.querySelector(
      '[data-testid="format-legend-item-physical"]'
    ) as HTMLButtonElement;
    expect(textOf(physicalLegend)).toContain('2');
    expect(textOf(physicalLegend)).toContain('50%');
    expect(textOf(physicalLegend)).toContain('500');

    // Toggle to pages mode (total pages = 500 + 300 + 0 = 800)
    (el.querySelector('[data-testid="format-mode-pages"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(textOf(el.querySelector('[data-testid="format-donut-total"]'))).toBe('800');
    expect(textOf(physicalLegend)).toContain('63%');

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((f) => emitted.push(f));
    physicalLegend.click();
    expect(emitted).toEqual([{ kind: 'format', formatKey: 'physical' }]);
  });

  it('renders status stacked bar segments, completion vs abandonment rates, and emits status drilldown', () => {
    booksSignal.set([
      createBook({ id: 'b1', title: 'C1', status: 'completed', endDate: '2026-02-10' }),
      createBook({ id: 'b2', title: 'C2', status: 'completed', endDate: '2026-03-10' }),
      createBook({ id: 'b3', title: 'C3', status: 'completed', endDate: '2026-04-10' }),
      createBook({ id: 'b4', title: 'A1', status: 'abandoned' }),
      createBook({ id: 'b5', title: 'R1', status: 'reading' }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const completedSeg = el.querySelector(
      '[data-testid="status-bar-segment-completed"]'
    ) as HTMLElement | null;
    const pendingSeg = el.querySelector('[data-testid="status-bar-segment-pending"]');

    expect(completedSeg).not.toBeNull();
    expect(completedSeg?.style.width).toBe('60%');
    expect(pendingSeg).toBeNull();

    expect(textOf(el.querySelector('[data-testid="status-completion-rate"]'))).toContain('75%');
    expect(textOf(el.querySelector('[data-testid="status-abandonment-rate"]'))).toContain('25%');

    const emitted: AnalyticsDrilldownFilter[] = [];
    fixture.componentInstance.drilldown.subscribe((f) => emitted.push(f));
    (el.querySelector('[data-testid="status-row-completed"]') as HTMLButtonElement).click();
    expect(emitted).toEqual([{ kind: 'status', status: 'completed' }]);
  });

  it('uses container-query responsive layout and non-truncating format legend labels', () => {
    booksSignal.set([
      createBook({
        id: 'b1',
        title: 'Audio 1',
        format: 'Audiolibro',
        status: 'completed',
        totalPages: 63568,
        currentPage: 63568,
        endDate: '2026-04-01',
      }),
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const section = el.querySelector('[data-testid="library-composition-section"]');
    const grid = section?.querySelector(':scope > div');
    const formatsPanel = el.querySelector('[data-testid="composition-formats-panel"]');
    const donutRow = formatsPanel
      ?.querySelector('[data-testid="format-donut-svg"]')
      ?.closest('.my-5');
    const audioLegendBtn = el.querySelector('[data-testid="format-legend-item-audiobook"]');
    const audioLabelSpan = audioLegendBtn?.querySelector('span.whitespace-nowrap');

    expect(section?.classList.contains('@container')).toBe(true);
    expect(grid?.classList.contains('@[700px]:grid-cols-2')).toBe(true);
    expect(formatsPanel?.classList.contains('@container')).toBe(true);
    expect(donutRow?.classList.contains('@[460px]:flex-row')).toBe(true);
    expect(donutRow?.classList.contains('@[460px]:items-center')).toBe(true);
    expect(audioLegendBtn?.classList.contains('flex-wrap')).toBe(true);
    expect(audioLabelSpan).not.toBeNull();
    expect(audioLabelSpan?.classList.contains('truncate')).toBe(false);
    expect(textOf(audioLabelSpan ?? null)).toBe('Audiolibro');
  });
});
