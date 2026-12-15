import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoverBlobService } from '../../../../../core/services/cover-blob.service';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { TopBookRankItem } from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { TopBooksRankingMode, TopBooksRankingWidgetComponent } from './top-books-ranking-widget';

function makeRankItem(index: number, overrides: Partial<TopBookRankItem> = {}): TopBookRankItem {
  return {
    bookId: `book-${index}`,
    title: `Book ${String(index).padStart(2, '0')}`,
    author: `Author ${index}`,
    status: 'completed',
    totalPages: 200 + index * 10,
    rating: 4,
    ...overrides,
  };
}

describe('TopBooksRankingWidgetComponent', () => {
  let fixture: ComponentFixture<TopBooksRankingWidgetComponent>;
  let topLongestBooksSignal: ReturnType<typeof signal<TopBookRankItem[]>>;
  let topRatedBooksSignal: ReturnType<typeof signal<TopBookRankItem[]>>;

  async function setup(mode: TopBooksRankingMode) {
    topLongestBooksSignal = signal<TopBookRankItem[]>([]);
    topRatedBooksSignal = signal<TopBookRankItem[]>([]);

    await TestBed.configureTestingModule({
      imports: [TopBooksRankingWidgetComponent],
      providers: [
        {
          provide: AnalyticsService,
          useValue: {
            topLongestBooks: topLongestBooksSignal,
            topRatedBooks: topRatedBooksSignal,
          },
        },
        I18nService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TopBooksRankingWidgetComponent);
    fixture.componentRef.setInput('mode', mode);
    fixture.detectChanges();
  }

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('caps default list at 10 items and toggles expand/collapse when more than 10 exist', async () => {
    await setup('longest');

    const twelveBooks = Array.from({ length: 12 }, (_, idx) =>
      makeRankItem(12 - idx, { totalPages: (12 - idx) * 100 })
    );
    topLongestBooksSignal.set(twelveBooks);
    fixture.detectChanges();

    const rowsInitial = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-longest-"]'
    );
    expect(rowsInitial).toHaveLength(10);

    const toggleBtn = fixture.nativeElement.querySelector(
      '[data-testid="top-books-expand-toggle-longest"]'
    ) as HTMLButtonElement | null;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.getAttribute('aria-expanded')).toBe('false');
    expect(toggleBtn?.textContent).toContain('(12)');

    toggleBtn?.click();
    fixture.detectChanges();

    const rowsExpanded = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-longest-"]'
    );
    expect(rowsExpanded).toHaveLength(12);
    expect(toggleBtn?.getAttribute('aria-expanded')).toBe('true');

    toggleBtn?.click();
    fixture.detectChanges();

    const rowsCollapsed = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-longest-"]'
    );
    expect(rowsCollapsed).toHaveLength(10);
  });

  it('does not render expand toggle when 10 or fewer matching items exist', async () => {
    await setup('highest-rated');

    const tenBooks = Array.from({ length: 10 }, (_, idx) =>
      makeRankItem(idx + 1, { rating: 5 - idx * 0.1 })
    );
    topRatedBooksSignal.set(tenBooks);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-highest-rated-"]'
    );
    expect(rows).toHaveLength(10);
    expect(
      fixture.nativeElement.querySelector('[data-testid="top-books-expand-toggle-highest-rated"]')
    ).toBeNull();
  });

  it('defaults to completed books and allows switching to all books', async () => {
    await setup('longest');

    topLongestBooksSignal.set([
      makeRankItem(1, { title: 'Massive Pending Tome', status: 'pending', totalPages: 1400 }),
      makeRankItem(2, { title: 'Completed Novel', status: 'completed', totalPages: 600 }),
    ]);
    fixture.detectChanges();

    const completedRows = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-longest-"]'
    );
    expect(completedRows).toHaveLength(1);
    expect(completedRows[0]?.textContent).toContain('Completed Novel');

    const allScopeBtn = fixture.nativeElement.querySelector(
      '[data-testid="top-books-scope-all-longest"]'
    ) as HTMLButtonElement;
    allScopeBtn.click();
    fixture.detectChanges();

    const allRows = fixture.nativeElement.querySelectorAll(
      '[data-testid^="top-book-row-longest-"]'
    );
    expect(allRows).toHaveLength(2);
    expect(allRows[0]?.textContent).toContain('Massive Pending Tome');
  });

  it('shows completed-hint empty state when only non-completed books exist', async () => {
    await setup('highest-rated');

    topRatedBooksSignal.set([makeRankItem(1, { status: 'reading', rating: 4.5 })]);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="top-books-empty-completed-highest-rated"]')
    ).not.toBeNull();
  });

  it('emits bookSelected with bookId when clicking a ranking row', async () => {
    await setup('highest-rated');

    topRatedBooksSignal.set([
      makeRankItem(1, { bookId: 'book-42', title: 'Favorite Read', rating: 5 }),
    ]);
    fixture.detectChanges();

    const selectedSpy = vi.fn();
    fixture.componentInstance.bookSelected.subscribe(selectedSpy);

    const row = fixture.nativeElement.querySelector(
      '[data-testid="top-book-row-highest-rated-0"]'
    ) as HTMLButtonElement;
    row.click();

    expect(selectedSpy).toHaveBeenCalledTimes(1);
    expect(selectedSpy).toHaveBeenCalledWith('book-42');
  });

  it('resolves idb-cover:// coverUrl via ResolveCoverPipe', async () => {
    await setup('longest');
    const coverBlob = TestBed.inject(CoverBlobService);
    const resolveSpy = vi
      .spyOn(coverBlob, 'getResolvedCover')
      .mockReturnValue('blob:stats-rank-cover');

    topLongestBooksSignal.set([
      makeRankItem(1, {
        bookId: 'book-idb-1',
        title: 'Dune',
        coverUrl: 'idb-cover://book-idb-1',
      }),
    ]);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement | null;
    expect(resolveSpy).toHaveBeenCalledWith('idb-cover://book-idb-1', 'book-idb-1');
    expect(img?.getAttribute('src')).toBe('blob:stats-rank-cover');
  });

  it('emits book-ids drilldown with all tied 10/10 books when clicking open full list', async () => {
    await setup('highest-rated');

    const twelveTens = Array.from({ length: 12 }, (_, idx) =>
      makeRankItem(idx + 1, { bookId: `ten-${idx + 1}`, rating: 10 })
    );
    topRatedBooksSignal.set(twelveTens);
    fixture.detectChanges();

    const drilldownSpy = vi.fn();
    fixture.componentInstance.drilldown.subscribe(drilldownSpy);

    const drilldownBtn = fixture.nativeElement.querySelector(
      '[data-testid="top-books-drilldown-highest-rated"]'
    ) as HTMLButtonElement | null;
    expect(drilldownBtn).toBeTruthy();

    drilldownBtn?.click();
    expect(drilldownSpy).toHaveBeenCalledWith({
      kind: 'book-ids',
      bookIds: twelveTens.map((b) => b.bookId),
      title: expect.any(String),
    });
  });
});
