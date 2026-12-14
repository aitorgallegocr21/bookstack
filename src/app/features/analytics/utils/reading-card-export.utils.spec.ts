import { describe, expect, it, vi } from 'vitest';
import {
  exportReadingCardPng,
  READING_CARD_HEIGHT,
  READING_CARD_STYLE_IDS,
  READING_CARD_WIDTH,
  ReadingCardPayload,
  renderReadingCardToCanvas,
  resolveReadingCardPalette,
} from './reading-card-export.utils';

describe('reading-card-export.utils', () => {
  const samplePayload: ReadingCardPayload = {
    title: 'Reading Snapshot',
    periodLabel: '2026',
    completedBooks: 24,
    pagesRead: 8420,
    activeDays: 142,
    longestStreak: 19,
    topGenre: 'Fantasy',
    topAuthor: 'Brandon Sanderson',
    accentColor: '#7c5338',
    surfaceColor: '#faf7f2',
    inkColor: '#1f1b18',
    mutedColor: '#6d655e',
    locale: 'en-US',
    labels: {
      booksRead: 'Books read',
      pagesRead: 'Pages read',
      activeDays: 'Active days',
      streak: 'Best streak',
      topGenre: 'Top genre',
      topAuthor: 'Top author',
    },
  };

  it('renders reading card onto canvas with 1080x1350 dimensions', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      globalAlpha: 1,
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(mockCtx),
    } as unknown as HTMLCanvasElement;

    const result = renderReadingCardToCanvas(canvas, samplePayload);

    expect(result).toBe(true);
    expect(canvas.width).toBe(READING_CARD_WIDTH);
    expect(canvas.height).toBe(READING_CARD_HEIGHT);
    expect(mockCtx.fillText).toHaveBeenCalledWith('BOOKSTACK', 84, 118);
    expect(mockCtx.fillText).toHaveBeenCalledWith('Fantasy', 120, 1020);
  });

  it('returns false cleanly when canvas 2d context is unavailable', () => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(null),
    } as unknown as HTMLCanvasElement;

    expect(renderReadingCardToCanvas(canvas, samplePayload)).toBe(false);
  });

  it('exports PNG via Blob URL and revokes object URL cleanly', async () => {
    const clickMock = vi.fn();
    const anchorMock = { href: '', download: '', click: clickMock };
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      globalAlpha: 1,
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const canvasMock = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(mockCtx),
      toBlob: (cb: (blob: Blob | null) => void) => cb(new Blob(['png'], { type: 'image/png' })),
    };

    const docMock = {
      createElement: vi.fn((tag: string) => (tag === 'canvas' ? canvasMock : anchorMock)),
    } as unknown as Document;

    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:reading-card');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    vi.useFakeTimers();
    try {
      const exported = await exportReadingCardPng(samplePayload, docMock);

      expect(exported).toBe(true);
      expect(anchorMock.download).toBe('bookstack-stats-2026.png');
      expect(clickMock).toHaveBeenCalledTimes(1);
      expect(revokeObjectUrlSpy).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1000);
      expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:reading-card');
    } finally {
      vi.useRealTimers();
      createObjectUrlSpy.mockRestore();
      revokeObjectUrlSpy.mockRestore();
    }
  });

  it('renders all 4 reading card styles cleanly with distinct high-contrast palettes', () => {
    for (const styleId of READING_CARD_STYLE_IDS) {
      const palette = resolveReadingCardPalette(styleId, '#7c5338');
      expect(palette.id).toBe(styleId);
      expect(palette.inkColor).not.toBe(palette.background);

      const mockCtx = {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        font: '',
        globalAlpha: 1,
        fillRect: vi.fn(),
        fillText: vi.fn(),
        beginPath: vi.fn(),
        closePath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        quadraticCurveTo: vi.fn(),
        roundRect: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        save: vi.fn(),
        restore: vi.fn(),
      } as unknown as CanvasRenderingContext2D;

      const canvas = {
        width: 0,
        height: 0,
        getContext: vi.fn().mockReturnValue(mockCtx),
      } as unknown as HTMLCanvasElement;

      const ok = renderReadingCardToCanvas(canvas, { ...samplePayload, styleId });
      expect(ok).toBe(true);
    }
  });
});
