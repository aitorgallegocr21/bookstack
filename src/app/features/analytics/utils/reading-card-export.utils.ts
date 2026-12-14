export type ReadingCardStyleId =
  'editorial-light' | 'editorial-dark' | 'warm-parchment' | 'accent-bold';

export const READING_CARD_STYLE_IDS: readonly ReadingCardStyleId[] = [
  'editorial-light',
  'editorial-dark',
  'warm-parchment',
  'accent-bold',
] as const;

export interface ReadingCardPalette {
  id: ReadingCardStyleId;
  background: string;
  cardFill: string;
  cardBorder: string;
  inkColor: string;
  mutedColor: string;
  brandColor: string;
  accentBarColor: string;
  stripColor: string;
  useGradientOverlay: boolean;
  showEditorialDivider: boolean;
}

export interface ReadingCardPayload {
  title: string;
  periodLabel: string;
  completedBooks: number;
  pagesRead: number;
  activeDays: number;
  longestStreak: number;
  topGenre: string | null;
  topAuthor: string | null;
  accentColor: string;
  styleId?: ReadingCardStyleId;
  surfaceColor?: string;
  inkColor?: string;
  mutedColor?: string;
  locale: string;
  labels: {
    booksRead: string;
    pagesRead: string;
    activeDays: string;
    streak: string;
    topGenre: string;
    topAuthor: string;
  };
}

export const READING_CARD_WIDTH = 1080;
export const READING_CARD_HEIGHT = 1350;

/**
 * Resolves a high-contrast, WCAG AA compliant palette for the selected Reading Card style.
 */
export function resolveReadingCardPalette(
  styleId: ReadingCardStyleId,
  accentColor: string
): ReadingCardPalette {
  const safeAccent = accentColor.trim() || '#8b5e3c';

  switch (styleId) {
    case 'editorial-dark':
      return {
        id: 'editorial-dark',
        background: '#141312',
        cardFill: '#1f1d1b',
        cardBorder: 'rgba(245, 242, 237, 0.16)',
        inkColor: '#f5f2ed',
        mutedColor: '#b8b0a6',
        brandColor: safeAccent,
        accentBarColor: safeAccent,
        stripColor: safeAccent,
        useGradientOverlay: false,
        showEditorialDivider: false,
      };
    case 'warm-parchment':
      return {
        id: 'warm-parchment',
        background: '#f5efe2',
        cardFill: '#ebe2cf',
        cardBorder: 'rgba(43, 33, 24, 0.18)',
        inkColor: '#2b2118',
        mutedColor: '#665342',
        brandColor: '#9a5b25',
        accentBarColor: '#9a5b25',
        stripColor: '#9a5b25',
        useGradientOverlay: false,
        showEditorialDivider: true,
      };
    case 'accent-bold':
      return {
        id: 'accent-bold',
        background: safeAccent,
        cardFill: 'rgba(255, 255, 255, 0.14)',
        cardBorder: 'rgba(255, 255, 255, 0.28)',
        inkColor: '#ffffff',
        mutedColor: 'rgba(255, 255, 255, 0.88)',
        brandColor: '#ffffff',
        accentBarColor: '#ffffff',
        stripColor: '#ffffff',
        useGradientOverlay: true,
        showEditorialDivider: false,
      };
    case 'editorial-light':
    default:
      return {
        id: 'editorial-light',
        background: '#fcfbf8',
        cardFill: '#f3efe7',
        cardBorder: 'rgba(28, 25, 23, 0.14)',
        inkColor: '#1c1917',
        mutedColor: '#57534e',
        brandColor: safeAccent,
        accentBarColor: safeAccent,
        stripColor: safeAccent,
        useGradientOverlay: false,
        showEditorialDivider: false,
      };
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (typeof ctx.measureText !== 'function') {
    return text;
  }
  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

export function renderReadingCardToCanvas(
  canvas: HTMLCanvasElement,
  payload: ReadingCardPayload
): boolean {
  canvas.width = READING_CARD_WIDTH;
  canvas.height = READING_CARD_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return false;
  }

  const palette = resolveReadingCardPalette(
    payload.styleId ?? 'editorial-light',
    payload.accentColor
  );

  // Base background
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, READING_CARD_WIDTH, READING_CARD_HEIGHT);

  // Contrast-safe gradient scrim for Bold Accent style
  if (palette.useGradientOverlay) {
    if (typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(0, 0, READING_CARD_WIDTH, READING_CARD_HEIGHT);
      grad.addColorStop(0, 'rgba(15, 13, 12, 0.34)');
      grad.addColorStop(1, 'rgba(15, 13, 12, 0.62)');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = 'rgba(15, 13, 12, 0.48)';
    }
    ctx.fillRect(0, 0, READING_CARD_WIDTH, READING_CARD_HEIGHT);
  }

  // Top accent bar
  ctx.fillStyle = palette.accentBarColor;
  ctx.fillRect(0, 0, READING_CARD_WIDTH, 18);

  // Brand + Period header
  ctx.fillStyle = palette.brandColor;
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('BOOKSTACK', 84, 118);

  ctx.fillStyle = palette.inkColor;
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText(truncateCanvasText(ctx, payload.title, 912), 84, 198);

  ctx.fillStyle = palette.mutedColor;
  ctx.font = '600 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateCanvasText(ctx, payload.periodLabel, 912), 84, 252);

  if (palette.showEditorialDivider) {
    ctx.fillStyle = palette.cardBorder;
    ctx.fillRect(84, 286, 912, 2);
  }

  // 2x2 KPI Grid
  const cardWidth = 438;
  const cardHeight = 260;
  const gap = 36;
  const startX = 84;
  const startY = 328;

  const kpis: Array<{ label: string; value: string }> = [
    {
      label: payload.labels.booksRead,
      value: payload.completedBooks.toLocaleString(payload.locale),
    },
    {
      label: payload.labels.pagesRead,
      value: payload.pagesRead.toLocaleString(payload.locale),
    },
    {
      label: payload.labels.activeDays,
      value: payload.activeDays.toLocaleString(payload.locale),
    },
    {
      label: payload.labels.streak,
      value: payload.longestStreak.toLocaleString(payload.locale),
    },
  ];

  kpis.forEach((kpi, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = startX + col * (cardWidth + gap);
    const y = startY + row * (cardHeight + gap);

    ctx.save();
    drawRoundedRect(ctx, x, y, cardWidth, cardHeight, 28);
    ctx.fillStyle = palette.cardFill;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = palette.mutedColor;
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(truncateCanvasText(ctx, kpi.label, cardWidth - 72), x + 36, y + 72);

    ctx.fillStyle = palette.inkColor;
    ctx.font = '700 76px Georgia, serif';
    ctx.fillText(truncateCanvasText(ctx, kpi.value, cardWidth - 72), x + 36, y + 188);
  });

  // Top Genre & Top Author highlight rows
  let infoY = 930;
  const highlights: Array<{ label: string; value: string | null }> = [
    { label: payload.labels.topGenre, value: payload.topGenre },
    { label: payload.labels.topAuthor, value: payload.topAuthor },
  ];

  for (const item of highlights) {
    if (!item.value) {
      continue;
    }
    ctx.save();
    drawRoundedRect(ctx, 84, infoY, 912, 118, 24);
    ctx.fillStyle = palette.cardFill;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = palette.mutedColor;
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(truncateCanvasText(ctx, item.label, 840), 120, infoY + 46);

    ctx.fillStyle = palette.inkColor;
    ctx.font = '700 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(truncateCanvasText(ctx, item.value, 840), 120, infoY + 90);
    infoY += 140;
  }

  // Footer intensity strip
  const stripY = 1236;
  const stripCount = 12;
  const stripGap = 12;
  const stripWidth = (912 - stripGap * (stripCount - 1)) / stripCount;
  for (let i = 0; i < stripCount; i += 1) {
    ctx.save();
    ctx.globalAlpha = 0.24 + ((i % 5) + 1) * 0.15;
    drawRoundedRect(ctx, 84 + i * (stripWidth + stripGap), stripY, stripWidth, 26, 8);
    ctx.fillStyle = palette.stripColor;
    ctx.fill();
    ctx.restore();
  }

  return true;
}

export async function exportReadingCardPng(
  payload: ReadingCardPayload,
  doc: Document = document
): Promise<boolean> {
  const canvas = doc.createElement('canvas');
  const rendered = renderReadingCardToCanvas(canvas, payload);
  if (!rendered) {
    return false;
  }

  const slug =
    payload.periodLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'summary';
  const styleSuffix = payload.styleId ? `-${payload.styleId}` : '';
  const filename = `bookstack-stats-${slug}${styleSuffix}.png`;

  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((result) => resolve(result), 'image/png');
    } else {
      resolve(null);
    }
  });

  if (blob && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(blob);
    const link = doc.createElement('a');
    try {
      link.href = objectUrl;
      link.download = filename;
      doc.body?.appendChild(link);
      link.click();
      return true;
    } finally {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }

  if (typeof canvas.toDataURL === 'function') {
    const dataUrl = canvas.toDataURL('image/png');
    const link = doc.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
    return true;
  }

  return false;
}
