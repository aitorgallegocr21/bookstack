import { describe, expect, it, vi } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { SagaAggregation } from '@domain/series/models/series.model';
import {
  ENTITY_SHARE_CARD_HEIGHT,
  ENTITY_SHARE_CARD_WIDTH,
  buildBookShareSummary,
  buildEntityShareCardFilename,
  buildSagaShareSummary,
  renderEntityShareCardToBlob,
} from './entity-share-card.utils';

const MOCK_BOOK: Book = {
  id: 'book-1',
  title: 'The Hobbit',
  author: 'J. R. R. Tolkien',
  totalPages: 310,
  currentPage: 100,
  status: 'reading',
  rating: 4.5,
  synopsis: 'A reluctant hobbit goes on an unexpected journey with dwarves.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const MOCK_SAGA: SagaAggregation = {
  id: 'saga-lotr',
  normalizedKey: 'middle-earth',
  name: 'Middle-earth',
  authors: ['J. R. R. Tolkien'],
  books: [MOCK_BOOK],
  timelineSlots: [],
  metadata: {
    id: 'series-me',
    normalizedKey: 'middle-earth',
    name: 'Middle-earth',
    publicationStatus: 'completed',
    description: 'High fantasy legendarium.',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  ownedCount: 1,
  totalTargetVolumes: 1,
  completedCount: 0,
  readingCount: 1,
  pendingCount: 0,
  abandonedCount: 0,
  discardedCount: 0,
  isDropped: false,
  missingVolumes: [],
  totalPages: 310,
  readPages: 100,
  progressPercent: 32,
  averageRating: 4.5,
  totalReadingMinutes: 45,
  nextBookToRead: null,
  statusCategory: 'reading',
  bentoScale: 'compact',
  lastActivityAt: '2026-01-01T00:00:00.000Z',
};

describe('entity-share-card.utils', () => {
  it('excludes synopsis and quote from book summary unless opted in', () => {
    const safeSummary = buildBookShareSummary(MOCK_BOOK, {
      statusLabel: 'Leyendo',
      includeSynopsis: false,
      includeQuote: false,
      selectedQuoteText: 'In a hole in the ground there lived a hobbit.',
      pagesLabel: 'págs.',
      synopsisLabel: 'Sinopsis',
      quoteLabel: 'Cita',
    });

    expect(safeSummary).toContain('The Hobbit — J. R. R. Tolkien');
    expect(safeSummary).toContain('Leyendo · ★ 4.5 · 310 págs.');
    expect(safeSummary).not.toContain('unexpected journey');
    expect(safeSummary).not.toContain('In a hole in the ground');

    const fullSummary = buildBookShareSummary(MOCK_BOOK, {
      statusLabel: 'Leyendo',
      includeSynopsis: true,
      includeQuote: true,
      selectedQuoteText: 'In a hole in the ground there lived a hobbit.',
      pagesLabel: 'págs.',
      synopsisLabel: 'Sinopsis',
      quoteLabel: 'Cita',
    });

    expect(fullSummary).toContain('Sinopsis: A reluctant hobbit');
    expect(fullSummary).toContain('Cita: "In a hole in the ground there lived a hobbit."');
  });

  it('excludes saga description unless opted in', () => {
    const safeSaga = buildSagaShareSummary(MOCK_SAGA, {
      volumesLabel: '1 vols.',
      publicationStatusLabel: 'Finalizada',
      includeSynopsis: false,
      synopsisLabel: 'Sinopsis',
    });
    expect(safeSaga).not.toContain('High fantasy legendarium');

    const fullSaga = buildSagaShareSummary(MOCK_SAGA, {
      volumesLabel: '1 vols.',
      publicationStatusLabel: 'Finalizada',
      includeSynopsis: true,
      synopsisLabel: 'Sinopsis',
    });
    expect(fullSaga).toContain('Sinopsis: High fantasy legendarium.');
  });

  it('renders a 1080x1350 PNG blob via canvas factory', async () => {
    const fakeGrad = { addColorStop: vi.fn() };
    const ctx = {
      createLinearGradient: vi.fn(() => fakeGrad),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      arcTo: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
      save: vi.fn(),
      restore: vi.fn(),
      clip: vi.fn(),
      drawImage: vi.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'left',
    };

    const fakeBlob = new Blob(['png-bytes'], { type: 'image/png' });
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
      toBlob: vi.fn((cb: BlobCallback) => cb(fakeBlob)),
    } as unknown as HTMLCanvasElement;

    const blob = await renderEntityShareCardToBlob(
      {
        kind: 'book',
        title: MOCK_BOOK.title,
        subtitle: MOCK_BOOK.author,
        badgeText: 'Leyendo',
        ratingText: '★ 4.5',
        metaLine: '310 págs.',
      },
      () => fakeCanvas
    );

    expect(fakeCanvas.width).toBe(ENTITY_SHARE_CARD_WIDTH);
    expect(fakeCanvas.height).toBe(ENTITY_SHARE_CARD_HEIGHT);
    expect(blob).toBe(fakeBlob);
    expect(buildEntityShareCardFilename('book', MOCK_BOOK.title)).toBe(
      'pawlum-book-card-the-hobbit.png'
    );

    const renderedTexts = ctx.fillText.mock.calls.map((call) => String(call[0]));
    expect(renderedTexts.some((t) => t.toLowerCase().includes('reading journal'))).toBe(false);
    expect(ctx.fillText).toHaveBeenCalledWith(
      'pawlum',
      ENTITY_SHARE_CARD_WIDTH / 2,
      ENTITY_SHARE_CARD_HEIGHT - 88,
      ENTITY_SHARE_CARD_WIDTH - 192
    );
  });
});
