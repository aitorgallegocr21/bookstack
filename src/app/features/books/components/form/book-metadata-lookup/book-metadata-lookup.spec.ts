import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookMetadataCandidate, DuplicateLibraryMatch } from '../../../models/book-metadata.model';
import { BookMetadataError, BookMetadataService } from '../../../services/book-metadata.service';
import { BookMetadataLookupComponent } from './book-metadata-lookup';

function createCandidate(overrides: Partial<BookMetadataCandidate> = {}): BookMetadataCandidate {
  return {
    id: 'ol-1',
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441172719',
    publisher: 'Ace Books',
    publicationYear: 1965,
    totalPages: 412,
    coverUrl: 'https://covers.openlibrary.org/b/id/1-M.jpg',
    source: 'openlibrary',
    ...overrides,
  };
}

describe('BookMetadataLookupComponent', () => {
  let fixture: ComponentFixture<BookMetadataLookupComponent>;
  let component: BookMetadataLookupComponent;
  let mockMetadataService: {
    lookupByIsbn: ReturnType<typeof vi.fn>;
    searchByQuery: ReturnType<typeof vi.fn>;
    enrichCandidateOnApply: ReturnType<typeof vi.fn>;
    resolveLocalCover: ReturnType<typeof vi.fn>;
    findDuplicateInLibrary: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockMetadataService = {
      lookupByIsbn: vi.fn().mockResolvedValue(null),
      searchByQuery: vi.fn().mockResolvedValue([]),
      enrichCandidateOnApply: vi.fn().mockImplementation(async (candidate) => candidate),
      resolveLocalCover: vi.fn().mockResolvedValue('data:image/webp;base64,optimized'),
      findDuplicateInLibrary: vi.fn().mockReturnValue(null),
    };

    await TestBed.configureTestingModule({
      imports: [BookMetadataLookupComponent],
      providers: [{ provide: BookMetadataService, useValue: mockMetadataService }],
    }).compileComponents();

    fixture = TestBed.createComponent(BookMetadataLookupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders collapsed by default with scan and search quick-action buttons', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(component.isExpanded()).toBe(false);
    expect(el.textContent).toContain('Escanear código');
    expect(el.textContent).toContain('Buscar libro');
  });

  it('displays external lookup privacy notice when search tab is opened', () => {
    component.openTab('search');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Open Library');
    expect(el.textContent).toContain('Google Books');
  });

  it('does not search on input typing and submits unified query on form submit up to 8 results', async () => {
    const candidates = Array.from({ length: 10 }, (_, index) =>
      createCandidate({
        id: `cand-${index}`,
        title: `Edition ${index + 1}`,
        source: index % 2 === 0 ? 'openlibrary' : 'googlebooks',
      })
    );
    mockMetadataService.searchByQuery.mockResolvedValue(candidates);

    component.openTab('search');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('#metadata-search-input') as HTMLInputElement;
    input.value = 'Dune';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(mockMetadataService.searchByQuery).not.toHaveBeenCalled();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    expect(mockMetadataService.searchByQuery).toHaveBeenCalledWith(
      'Dune',
      undefined,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
        onProgress: expect.any(Function),
      })
    );
    expect(component.results()).toHaveLength(8);
    expect(fixture.nativeElement.textContent).toContain('Edition 1');
    expect(fixture.nativeElement.textContent).toContain('Edition 8');
    expect(fixture.nativeElement.textContent).not.toContain('Edition 9');
  });

  it('displays contributing source labels when candidate source is merged', async () => {
    mockMetadataService.searchByQuery.mockResolvedValue([
      createCandidate({
        id: 'merged-1',
        title: 'Dune Merged',
        source: 'merged',
        sources: ['openlibrary', 'googlebooks', 'wikidata'],
      }),
    ]);

    component.openTab('search');
    component.searchQuery.set('Dune');
    await component.onSearchSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Combinado (Open Library + Google Books + Wikidata)'
    );
  });

  it('shows validation hint when submitted with fewer than 2 characters', async () => {
    component.openTab('search');
    fixture.detectChanges();

    await component.onSearchSubmit();
    fixture.detectChanges();

    expect(mockMetadataService.searchByQuery).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain(
      'Introduce un título, autor o ISBN para buscar ediciones públicas.'
    );
  });

  it('applies candidate with overwrite-public in create mode and optimizes cover', async () => {
    const candidate = createCandidate({ source: 'merged' });
    mockMetadataService.searchByQuery.mockResolvedValue([candidate]);
    const emitted: Array<{ candidate: BookMetadataCandidate; applyMode: string }> = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    component.searchQuery.set('Dune');
    await component.onSearchSubmit();
    fixture.detectChanges();

    const applyButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>
    ).find((btn) => btn.textContent?.includes('Usar edición'));

    expect(applyButton).toBeTruthy();
    applyButton?.click();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    expect(mockMetadataService.resolveLocalCover).toHaveBeenCalledWith(candidate.coverUrl);
    expect(emitted).toHaveLength(1);
    expect(emitted[0].applyMode).toBe('overwrite-public');
    expect(emitted[0].candidate.coverUrl).toBe('data:image/webp;base64,optimized');
    expect(fixture.nativeElement.textContent).toContain('Datos aplicados al formulario');
    expect(fixture.nativeElement.textContent).toContain('Combinado');
  });

  it('offers fill-empty and overwrite-public actions in edit mode', async () => {
    fixture.componentRef.setInput('mode', 'edit');
    const candidate = createCandidate();
    mockMetadataService.searchByQuery.mockResolvedValue([candidate]);
    const emitted: Array<{ candidate: BookMetadataCandidate; applyMode: string }> = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    component.searchQuery.set('Dune');
    await component.onSearchSubmit();
    fixture.detectChanges();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>
    );
    const fillEmptyBtn = buttons.find((btn) => btn.textContent?.includes('Rellenar campos vacíos'));
    const overwriteBtn = buttons.find((btn) =>
      btn.textContent?.includes('Sobrescribir datos públicos')
    );

    expect(fillEmptyBtn).toBeTruthy();
    expect(overwriteBtn).toBeTruthy();

    fillEmptyBtn?.click();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(emitted[0]?.applyMode).toBe('fill-empty');

    overwriteBtn?.click();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(emitted[1]?.applyMode).toBe('overwrite-public');
  });

  it('emits scanRequested without expanding inline accordion when scan tab is triggered', () => {
    const scanSpy = vi.fn();
    component.scanRequested.subscribe(scanSpy);

    component.openTab('scan');
    fixture.detectChanges();

    expect(scanSpy).toHaveBeenCalledTimes(1);
    expect(component.isExpanded()).toBe(false);
  });

  it('auto-resolves and applies scanned ISBN in create mode while expanding search results', async () => {
    const candidate = createCandidate({ source: 'googlebooks' });
    mockMetadataService.lookupByIsbn.mockResolvedValue(candidate);
    const emitted: Array<{ candidate: BookMetadataCandidate; applyMode: string }> = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    await component.onIsbnScanned('9780441172719');
    fixture.detectChanges();

    expect(component.activeTab()).toBe('search');
    expect(component.isExpanded()).toBe(true);
    expect(mockMetadataService.lookupByIsbn).toHaveBeenCalledWith(
      '9780441172719',
      expect.any(AbortSignal)
    );
    expect(mockMetadataService.resolveLocalCover).toHaveBeenCalledWith(candidate.coverUrl);
    expect(emitted).toHaveLength(1);
    expect(emitted[0].applyMode).toBe('overwrite-public');
    expect(fixture.nativeElement.textContent).toContain('Google Books');
  });

  it('expands and looks up ISBN via triggerIsbnLookup without auto-overwriting', async () => {
    const candidate = createCandidate();
    mockMetadataService.lookupByIsbn.mockResolvedValue(candidate);
    const emitted: unknown[] = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    await component.triggerIsbnLookup('9780441172719');
    fixture.detectChanges();

    expect(component.isExpanded()).toBe(true);
    expect(component.activeTab()).toBe('search');
    expect(component.searchQuery()).toBe('9780441172719');
    expect(component.results()).toHaveLength(1);
    expect(emitted).toHaveLength(0);
  });

  it('renders localized error message when lookup fails', async () => {
    mockMetadataService.searchByQuery.mockRejectedValue(
      new BookMetadataError('LOOKUP_FAILED', 'Network error')
    );

    component.searchQuery.set('Dune');
    await component.onSearchSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No se pudo conectar con los catálogos públicos. Revisa tu conexión.'
    );
  });

  it('renders non-blocking duplicate warning banner with localized book status', () => {
    const duplicate: DuplicateLibraryMatch = {
      bookId: 'book-1',
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '9780441172719',
      status: 'reading',
      matchReason: 'isbn',
    };
    mockMetadataService.findDuplicateInLibrary.mockReturnValue(duplicate);
    fixture.componentRef.setInput('currentIsbn', '9780441172719');
    fixture.detectChanges();

    const banner = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('Posible libro duplicado en tu biblioteca');
    expect(banner.textContent).toContain('Coincide por ISBN con:');
    expect(banner.textContent).toContain('Dune');
    expect(banner.textContent).toContain('Leyendo');
  });

  it('preserves remote coverUrl fallback when resolveLocalCover returns empty or undefined', async () => {
    const candidate = createCandidate({
      coverUrl: 'https://books.google.com/books/content?id=fallback',
    });
    mockMetadataService.resolveLocalCover.mockResolvedValueOnce('');

    const emitted: Array<{ candidate: BookMetadataCandidate; applyMode: string }> = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    await component.applyCandidate(candidate, 'overwrite-public');

    expect(emitted).toHaveLength(1);
    expect(emitted[0].candidate.coverUrl).toBe(
      'https://books.google.com/books/content?id=fallback'
    );
  });

  it('uses stacked mobile header and non-overlapping action grid for narrow viewports', () => {
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const header = root.querySelector('section > div') as HTMLElement;
    const actionsGroup = header.lastElementChild as HTMLElement;
    const buttons = Array.from(actionsGroup.querySelectorAll('button'));

    expect(header.className).toContain('flex-col');
    expect(header.className).toContain('sm:flex-row');
    expect(actionsGroup.className).toContain('grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]');
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button.className).toContain('min-h-[44px]');
    }
  });

  it('renders progressive results immediately on first onProgress and clears enriching indicator on isFinal', async () => {
    let resolveSearch!: (candidates: BookMetadataCandidate[]) => void;
    let capturedOnProgress:
      | ((progress: {
          candidates: BookMetadataCandidate[];
          completedProviders: number;
          totalProviders: number;
          isFinal: boolean;
        }) => void)
      | undefined;

    mockMetadataService.searchByQuery.mockImplementationOnce(
      async (
        _query: string,
        _hints: unknown,
        options?: {
          onProgress?: (progress: {
            candidates: BookMetadataCandidate[];
            completedProviders: number;
            totalProviders: number;
            isFinal: boolean;
          }) => void;
        }
      ) => {
        capturedOnProgress = options?.onProgress;
        return new Promise<BookMetadataCandidate[]>((resolve) => {
          resolveSearch = resolve;
        });
      }
    );

    component.openTab('search');
    component.searchQuery.set('Dune');
    const searchPromise = component.onSearchSubmit();
    fixture.detectChanges();

    expect(component.isSearching()).toBe(true);
    expect(component.isEnrichingSources()).toBe(false);

    const fastCandidate = createCandidate({
      id: 'gb-1',
      title: 'Dune Fast',
      source: 'googlebooks',
    });
    capturedOnProgress?.({
      candidates: [fastCandidate],
      completedProviders: 1,
      totalProviders: 5,
      isFinal: false,
    });
    fixture.detectChanges();

    expect(component.isSearching()).toBe(false);
    expect(component.isEnrichingSources()).toBe(true);
    expect(component.results()).toHaveLength(1);
    const indicator = fixture.nativeElement.querySelector(
      '[data-testid="lookup-enriching-indicator"]'
    ) as HTMLElement;
    expect(indicator).toBeTruthy();
    expect(indicator.textContent).toContain('(1/5)');
    expect(fixture.nativeElement.textContent).toContain('Dune Fast');

    const enrichedCandidate = createCandidate({
      id: 'merged-1',
      title: 'Dune Complete',
      source: 'merged',
      sources: ['googlebooks', 'openlibrary'],
    });
    capturedOnProgress?.({
      candidates: [enrichedCandidate],
      completedProviders: 5,
      totalProviders: 5,
      isFinal: true,
    });
    resolveSearch([enrichedCandidate]);
    await searchPromise;
    fixture.detectChanges();

    expect(component.isEnrichingSources()).toBe(false);
    expect(
      fixture.nativeElement.querySelector('[data-testid="lookup-enriching-indicator"]')
    ).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Dune Complete');
  });

  it('aborts the previous search AbortSignal and ignores stale callbacks when a new search starts', async () => {
    const signals: AbortSignal[] = [];
    const callbacks: Array<
      | ((progress: {
          candidates: BookMetadataCandidate[];
          completedProviders: number;
          totalProviders: number;
          isFinal: boolean;
        }) => void)
      | undefined
    > = [];
    const resolvers: Array<(candidates: BookMetadataCandidate[]) => void> = [];

    mockMetadataService.searchByQuery.mockImplementation(
      async (
        _query: string,
        _hints: unknown,
        options?: {
          signal?: AbortSignal;
          onProgress?: (progress: {
            candidates: BookMetadataCandidate[];
            completedProviders: number;
            totalProviders: number;
            isFinal: boolean;
          }) => void;
        }
      ) => {
        if (options?.signal) {
          signals.push(options.signal);
        }
        callbacks.push(options?.onProgress);
        return new Promise<BookMetadataCandidate[]>((resolve) => {
          resolvers.push(resolve);
        });
      }
    );

    component.openTab('search');
    component.searchQuery.set('First Query');
    const firstPromise = component.onSearchSubmit();

    expect(signals).toHaveLength(1);
    expect(signals[0].aborted).toBe(false);

    component.searchQuery.set('Second Query');
    const secondPromise = component.onSearchSubmit();

    expect(signals).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);

    // Stale callback from first search must be ignored
    callbacks[0]?.({
      candidates: [createCandidate({ id: 'stale-1', title: 'Stale Book' })],
      completedProviders: 1,
      totalProviders: 5,
      isFinal: false,
    });
    expect(component.results()).toEqual([]);

    const freshCandidate = createCandidate({ id: 'fresh-1', title: 'Fresh Book' });
    callbacks[1]?.({
      candidates: [freshCandidate],
      completedProviders: 5,
      totalProviders: 5,
      isFinal: true,
    });
    resolvers[0]([]);
    resolvers[1]([freshCandidate]);
    await Promise.all([firstPromise, secondPromise]);

    expect(component.results().map((item) => item.title)).toEqual(['Fresh Book']);
  });

  it('calls enrichCandidateOnApply before resolveLocalCover when applying a candidate', async () => {
    const rawCandidate = createCandidate({
      id: 'ol-raw',
      workKey: '/works/OL893415W',
      totalPages: undefined,
      coverUrl: undefined,
    });
    const enrichedCandidate = createCandidate({
      id: 'ol-raw',
      workKey: '/works/OL893415W',
      totalPages: 412,
      coverUrl: 'https://covers.openlibrary.org/b/id/999-L.jpg',
    });
    mockMetadataService.enrichCandidateOnApply.mockResolvedValueOnce(enrichedCandidate);

    const emitted: Array<{ candidate: BookMetadataCandidate; applyMode: string }> = [];
    component.candidateApplied.subscribe((payload) => emitted.push(payload));

    await component.applyCandidate(rawCandidate, 'overwrite-public');

    expect(mockMetadataService.enrichCandidateOnApply).toHaveBeenCalledWith(rawCandidate);
    expect(mockMetadataService.resolveLocalCover).toHaveBeenCalledWith(
      'https://covers.openlibrary.org/b/id/999-L.jpg'
    );
    expect(emitted[0].candidate.totalPages).toBe(412);
  });
});
