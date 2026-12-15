import { describe, expect, it, vi } from 'vitest';
import {
  QUOTE_CARD_ASPECT_RATIOS,
  QUOTE_CARD_DIMENSIONS,
  QUOTE_CARD_STYLE_IDS,
  QuoteCardPayload,
  buildQuoteCardFilename,
  canLoadCoverForCanvas,
  exportQuoteCardPng,
  renderQuoteCardToCanvas,
  resolveQuoteCardPalette,
  wrapCanvasText,
} from './quote-card-export.utils';

function createCanvasMock() {
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    fillRect: vi.fn(),
    fillText: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    clip: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    roundRect: vi.fn(),
    drawImage: vi.fn(),
    createLinearGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    measureText: vi.fn((text: string) => ({ width: text.length * 18 })),
  } as unknown as CanvasRenderingContext2D;

  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ctx),
    toBlob: vi.fn((cb: (blob: Blob | null) => void) =>
      cb(new Blob(['png'], { type: 'image/png' }))
    ),
    toDataURL: vi.fn(() => 'data:image/png;base64,abc'),
  } as unknown as HTMLCanvasElement;

  return { canvas, ctx };
}

describe('quote-card-export.utils', () => {
  const basePayload: QuoteCardPayload = {
    quoteText: 'No todo lo que es oro reluce, ni toda la gente errante anda perdida.',
    bookTitle: 'El Señor de los Anillos',
    bookAuthor: 'J.R.R. Tolkien',
    locationLabel: 'p. 214 · Cap. 10',
    styleId: 'editorial-light',
    aspectRatio: '1:1',
    showCoverThumbnail: false,
    showLocation: true,
    showWatermark: true,
    fallbackAccentColor: '#7c5338',
  };

  it('sets exact canvas dimensions for all 3 aspect ratios', () => {
    for (const aspectRatio of QUOTE_CARD_ASPECT_RATIOS) {
      const { canvas } = createCanvasMock();
      const rendered = renderQuoteCardToCanvas(canvas, { ...basePayload, aspectRatio });
      expect(rendered).toBe(true);
      expect(canvas.width).toBe(QUOTE_CARD_DIMENSIONS[aspectRatio].width);
      expect(canvas.height).toBe(QUOTE_CARD_DIMENSIONS[aspectRatio].height);
    }
  });

  it('renders all 4 styles cleanly and falls back when cover tint is unavailable', () => {
    for (const styleId of QUOTE_CARD_STYLE_IDS) {
      const { canvas } = createCanvasMock();
      const rendered = renderQuoteCardToCanvas(canvas, {
        ...basePayload,
        styleId,
        coverTintColor: null,
      });
      expect(rendered).toBe(true);
    }

    const fallbackPalette = resolveQuoteCardPalette('cover-tint', null, '#3b5998');
    expect(fallbackPalette.background).toBe('#3b5998');
    expect(fallbackPalette.inkColor).toBe('#ffffff');
    expect(fallbackPalette.useGradientOverlay).toBe(true);

    const tintedPalette = resolveQuoteCardPalette('cover-tint', 'rgb(18, 84, 102)', '#3b5998');
    expect(tintedPalette.background).toBe('rgb(18, 84, 102)');
  });

  it('wraps long quotes and caps lines with an ellipsis', () => {
    const { ctx } = createCanvasMock();
    const longQuote = Array.from({ length: 40 }, (_, i) => `palabra${i}`).join(' ');
    const lines = wrapCanvasText(ctx, longQuote, 420, 4);

    expect(lines.length).toBe(4);
    expect(lines[3]?.endsWith('…')).toBe(true);
  });

  it('returns false when 2d context is unavailable', () => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement;

    expect(renderQuoteCardToCanvas(canvas, basePayload)).toBe(false);
  });

  it('blocks remote http(s) cover loading when offlineMode is enabled while allowing local blobs', () => {
    expect(canLoadCoverForCanvas('blob:http://localhost/cover-1', true)).toBe(true);
    expect(canLoadCoverForCanvas('data:image/png;base64,AAA', true)).toBe(true);
    expect(canLoadCoverForCanvas('https://example.com/cover.jpg', true)).toBe(false);
    expect(canLoadCoverForCanvas('https://example.com/cover.jpg', false)).toBe(true);
    expect(canLoadCoverForCanvas('', false)).toBe(false);
  });

  it('exports PNG blob and cleans up created ObjectURL', async () => {
    const { canvas } = createCanvasMock();
    const linkMock = {
      href: '',
      download: '',
      click: vi.fn(),
      parentNode: { removeChild: vi.fn() },
    } as unknown as HTMLAnchorElement;
    const docMock = {
      createElement: vi.fn((tag: string) => (tag === 'canvas' ? canvas : linkMock)),
      body: { appendChild: vi.fn() },
    } as unknown as Document;

    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:quote-card-png');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    vi.useFakeTimers();

    try {
      const ok = await exportQuoteCardPng(basePayload, docMock);
      expect(ok).toBe(true);
      expect(linkMock.download).toBe(
        buildQuoteCardFilename(basePayload.bookTitle, 'editorial-light', '1:1')
      );
      expect(linkMock.click).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(1000);
      expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:quote-card-png');
    } finally {
      vi.useRealTimers();
      createObjectUrlSpy.mockRestore();
      revokeObjectUrlSpy.mockRestore();
    }
  });
});
