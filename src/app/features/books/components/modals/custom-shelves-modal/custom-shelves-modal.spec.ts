import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { I18nService } from '@core/i18n/i18n.service';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { CoverBlobService } from '@core/services/cover-blob.service';
import { UiStateService } from '@core/services/ui-state.service';
import { Book } from '@domain/books/models/book.model';
import { BooksService } from '@domain/books/services/books.service';
import { CustomShelvesModalComponent } from './custom-shelves-modal';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book-1',
    title: 'Dune',
    author: 'Frank Herbert',
    totalPages: 412,
    currentPage: 100,
    status: 'reading',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('CustomShelvesModalComponent', () => {
  let fixture: ComponentFixture<CustomShelvesModalComponent>;
  let component: CustomShelvesModalComponent;
  let booksSignal: ReturnType<typeof signal<Book[]>>;
  let renameShelfMock: ReturnType<typeof vi.fn>;
  let removeShelfMock: ReturnType<typeof vi.fn>;
  let confirmMock: ReturnType<typeof vi.fn>;
  let acquireScrollLockMock: ReturnType<typeof vi.fn>;
  let releaseScrollLockMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    booksSignal = signal<Book[]>([
      makeBook({
        id: 'b1',
        title: 'Dune',
        coverUrl: 'data:image/png;base64,AAA',
        shelves: ['Favorites', 'Sci-Fi'],
      }),
      makeBook({
        id: 'b2',
        title: 'Foundation',
        shelves: ['Favorites'],
      }),
      makeBook({
        id: 'b3',
        title: 'Solaris',
        shelves: ['Sci-Fi'],
      }),
    ]);

    renameShelfMock = vi.fn().mockResolvedValue(2);
    removeShelfMock = vi.fn().mockResolvedValue(2);
    confirmMock = vi.fn().mockResolvedValue(true);
    acquireScrollLockMock = vi.fn();
    releaseScrollLockMock = vi.fn();

    await TestBed.configureTestingModule({
      imports: [CustomShelvesModalComponent],
      providers: [
        {
          provide: BooksService,
          useValue: {
            books: booksSignal,
            renameShelf: renameShelfMock,
            removeShelf: removeShelfMock,
          },
        },
        {
          provide: ConfirmDialogService,
          useValue: { confirm: confirmMock },
        },
        {
          provide: UiStateService,
          useValue: {
            acquireScrollLock: acquireScrollLockMock,
            releaseScrollLock: releaseScrollLockMock,
          },
        },
        {
          provide: CoverBlobService,
          useValue: {
            getResolvedCover: (url?: string) => url ?? '',
            retainCover: vi.fn(),
            releaseCover: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    const i18n = TestBed.inject(I18nService);
    await i18n.setLocale('en');

    fixture = TestBed.createComponent(CustomShelvesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('acquires scroll lock on init and releases it on destroy', () => {
    expect(acquireScrollLockMock).toHaveBeenCalledTimes(1);
    fixture.destroy();
    expect(releaseScrollLockMock).toHaveBeenCalledTimes(1);
  });

  it('renders custom shelves with book counts and resolved cover previews', () => {
    const el = fixture.nativeElement as HTMLElement;
    const favCard = el.querySelector('[data-testid="shelf-card-favorites"]');
    const scifiCard = el.querySelector('[data-testid="shelf-card-sci-fi"]');

    expect(favCard).toBeTruthy();
    expect(scifiCard).toBeTruthy();
    expect(favCard?.textContent).toContain('Favorites');
    expect(favCard?.textContent).toContain('2 books');

    const img = favCard?.querySelector('img') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('data:image/png;base64,AAA');
  });

  it('emits shelfSelected when clicking 1-click filter trigger', () => {
    const emitSpy = vi.spyOn(component.shelfSelected, 'emit');
    const trigger = fixture.nativeElement.querySelector(
      '[data-testid="shelf-card-favorites"] [data-testid="shelf-filter-trigger"]'
    ) as HTMLButtonElement;

    trigger.click();
    expect(emitSpy).toHaveBeenCalledWith('Favorites');
  });

  it('executes inline rename flow and emits shelfRenamed', async () => {
    const renamedSpy = vi.spyOn(component.shelfRenamed, 'emit');
    const renameBtn = fixture.nativeElement.querySelector(
      '[data-testid="shelf-card-favorites"] [data-testid="shelf-rename-btn"]'
    ) as HTMLButtonElement;
    renameBtn.click();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '[data-testid="shelf-rename-input"]'
    ) as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.id).toBe('shelf-rename-input');
    expect(input.name).toBe('shelfRename');

    input.value = 'Top Picks';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveBtn = fixture.nativeElement.querySelector(
      '[data-testid="shelf-rename-save"]'
    ) as HTMLButtonElement;
    saveBtn.click();
    await fixture.whenStable();

    expect(renameShelfMock).toHaveBeenCalledWith('Favorites', 'Top Picks');
    expect(renamedSpy).toHaveBeenCalledWith({ oldName: 'Favorites', newName: 'Top Picks' });
  });

  it('executes remove shelf flow with confirmation and emits shelfRemoved', async () => {
    const removedSpy = vi.spyOn(component.shelfRemoved, 'emit');
    const removeBtn = fixture.nativeElement.querySelector(
      '[data-testid="shelf-card-favorites"] [data-testid="shelf-remove-btn"]'
    ) as HTMLButtonElement;
    removeBtn.click();
    await fixture.whenStable();

    expect(confirmMock).toHaveBeenCalledTimes(1);
    expect(removeShelfMock).toHaveBeenCalledWith('Favorites');
    expect(removedSpy).toHaveBeenCalledWith('Favorites');
  });

  it('renders empty state when no shelves exist', () => {
    booksSignal.set([makeBook({ id: 'b-empty', shelves: [] })]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="shelves-modal-empty"]')).toBeTruthy();
  });
});
