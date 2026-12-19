import { Book } from '@domain/books/models/book.model';
import { SagaAggregation } from '@domain/series/models/series.model';
import { normalizeSnapshotSlug } from '@shared/schemas/entity-share-snapshot.schema';

export const ENTITY_SHARE_CARD_WIDTH = 1080;
export const ENTITY_SHARE_CARD_HEIGHT = 1350;

export interface BookShareSummaryOptions {
  statusLabel: string;
  includeSynopsis: boolean;
  includeQuote: boolean;
  selectedQuoteText?: string;
  pagesLabel?: string;
  seriesLabel?: string;
  synopsisLabel?: string;
  quoteLabel?: string;
}

export interface SagaShareSummaryOptions {
  volumesLabel: string;
  publicationStatusLabel?: string;
  includeSynopsis: boolean;
  synopsisLabel?: string;
  averageRatingLabel?: string;
}

export interface EntityShareCardPayload {
  kind: 'book' | 'saga';
  title: string;
  subtitle: string;
  badgeText: string;
  ratingText?: string;
  metaLine?: string;
  detailLine?: string;
  accentHex?: string;
  coverImage?: HTMLImageElement | null;
  volumeTitles?: readonly string[];
  footerText?: string;
}

export function buildEntityShareCardFilename(kind: 'book' | 'saga', title: string): string {
  return `pawlum-${kind}-card-${normalizeSnapshotSlug(title)}.png`;
}

/**
 * Builds a spoiler-safe formatted plain-text summary for a Book.
 * Synopsis and quote are strictly opt-in (`includeSynopsis` / `includeQuote`).
 */
export function buildBookShareSummary(book: Book, options: BookShareSummaryOptions): string {
  const lines: string[] = [`${book.title} — ${book.author}`];

  const metaParts: string[] = [options.statusLabel];
  if (typeof book.rating === 'number' && Number.isFinite(book.rating)) {
    metaParts.push(`★ ${book.rating}`);
  }
  if (book.totalPages > 0) {
    metaParts.push(
      options.pagesLabel ? `${book.totalPages} ${options.pagesLabel}` : `${book.totalPages} pp.`
    );
  }
  if (options.seriesLabel) {
    metaParts.push(options.seriesLabel);
  }
  lines.push(metaParts.join(' · '));

  if (options.includeSynopsis && book.synopsis?.trim()) {
    const label = options.synopsisLabel ? `${options.synopsisLabel}: ` : '';
    lines.push('', `${label}${book.synopsis.trim()}`);
  }

  if (options.includeQuote && options.selectedQuoteText?.trim()) {
    const label = options.quoteLabel ? `${options.quoteLabel}: ` : '';
    lines.push('', `${label}"${options.selectedQuoteText.trim()}"`);
  }

  lines.push('', '— Pawlum');
  return lines.join('\n');
}

/**
 * Builds a spoiler-safe formatted plain-text summary for a Saga.
 * Description/synopsis is strictly opt-in (`includeSynopsis`).
 */
export function buildSagaShareSummary(
  saga: SagaAggregation,
  options: SagaShareSummaryOptions
): string {
  const authors = saga.authors.length > 0 ? ` — ${saga.authors.join(', ')}` : '';
  const lines: string[] = [`${saga.name}${authors}`];

  const metaParts: string[] = [options.volumesLabel];
  if (options.publicationStatusLabel) {
    metaParts.push(options.publicationStatusLabel);
  }
  if (typeof saga.averageRating === 'number' && Number.isFinite(saga.averageRating)) {
    metaParts.push(
      options.averageRatingLabel
        ? `${options.averageRatingLabel}: ★ ${saga.averageRating.toFixed(1)}`
        : `★ ${saga.averageRating.toFixed(1)}`
    );
  }
  lines.push(metaParts.join(' · '));

  if (options.includeSynopsis && saga.metadata?.description?.trim()) {
    const label = options.synopsisLabel ? `${options.synopsisLabel}: ` : '';
    lines.push('', `${label}${saga.metadata.description.trim()}`);
  }

  lines.push('', '— Pawlum');
  return lines.join('\n');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${currentLine} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  const remaining = words.slice(lines.reduce((count, line) => count + line.split(' ').length, 0));
  if (lines.length < maxLines && remaining.length > 0) {
    let last = remaining.join(' ');
    while (ctx.measureText(last).width > maxWidth && last.length > 1) {
      last = `${last.slice(0, -2)}…`;
    }
    lines.push(last);
  }

  return lines.slice(0, maxLines);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/**
 * Loads an image from a local Blob/ObjectURL safely without touching remote hosts.
 */
export async function loadLocalImageElement(blob: Blob): Promise<HTMLImageElement | null> {
  if (typeof URL.createObjectURL !== 'function' || typeof Image === 'undefined') {
    return null;
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Renders an editorial 1080×1350 PNG share card for a Book or Saga onto an HTML5 Canvas.
 * Falls back cleanly to a typographic cover block when no local cover image is available.
 */
export async function renderEntityShareCardToBlob(
  payload: EntityShareCardPayload,
  canvasFactory: () => HTMLCanvasElement = () => document.createElement('canvas')
): Promise<Blob | null> {
  const canvas = canvasFactory();
  canvas.width = ENTITY_SHARE_CARD_WIDTH;
  canvas.height = ENTITY_SHARE_CARD_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  const accent = payload.accentHex || '#2f6f62';

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, ENTITY_SHARE_CARD_WIDTH, ENTITY_SHARE_CARD_HEIGHT);
  bg.addColorStop(0, '#f8f5ef');
  bg.addColorStop(1, '#ede7dc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ENTITY_SHARE_CARD_WIDTH, ENTITY_SHARE_CARD_HEIGHT);

  // Subtle editorial border frame
  drawRoundedRectPath(ctx, 48, 48, ENTITY_SHARE_CARD_WIDTH - 96, ENTITY_SHARE_CARD_HEIGHT - 96, 36);
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top header row
  ctx.fillStyle = accent;
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PAWLUM', 96, 124);

  // Badge pill on top right
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  const badgeText = payload.badgeText.toUpperCase();
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = Math.min(360, badgeMetrics.width + 44);
  const badgeH = 48;
  const badgeX = ENTITY_SHARE_CARD_WIDTH - 96 - badgeW;
  const badgeY = 92;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 24);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + 32, badgeW - 24);

  // Cover art / typographic cover fallback
  const coverW = 360;
  const coverH = 540;
  const coverX = (ENTITY_SHARE_CARD_WIDTH - coverW) / 2;
  const coverY = 190;

  ctx.save();
  drawRoundedRectPath(ctx, coverX, coverY, coverW, coverH, 24);
  ctx.fillStyle = '#e5ddd0';
  ctx.fill();
  ctx.clip();

  if (payload.coverImage) {
    const img = payload.coverImage;
    const scale = Math.max(coverW / (img.width || coverW), coverH / (img.height || coverH));
    const drawW = (img.width || coverW) * scale;
    const drawH = (img.height || coverH) * scale;
    const drawX = coverX + (coverW - drawW) / 2;
    const drawY = coverY + (coverH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    const coverGrad = ctx.createLinearGradient(coverX, coverY, coverX + coverW, coverY + coverH);
    coverGrad.addColorStop(0, accent);
    coverGrad.addColorStop(1, '#1c1917');
    ctx.fillStyle = coverGrad;
    ctx.fillRect(coverX, coverY, coverW, coverH);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.textAlign = 'center';
    ctx.font = '700 132px Georgia, serif';
    const initial = payload.title.trim().slice(0, 1).toUpperCase() || 'P';
    ctx.fillText(initial, coverX + coverW / 2, coverY + coverH / 2 + 44);
  }
  ctx.restore();

  // Title & subtitle
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1917';
  ctx.font = '700 54px Georgia, serif';
  const titleLines = wrapCanvasText(ctx, payload.title, 860, 2);
  let cursorY = 810;
  for (const line of titleLines) {
    ctx.fillText(line, ENTITY_SHARE_CARD_WIDTH / 2, cursorY);
    cursorY += 64;
  }

  ctx.fillStyle = '#57534e';
  ctx.font = '500 30px system-ui, -apple-system, sans-serif';
  const subtitleLines = wrapCanvasText(ctx, payload.subtitle, 820, 2);
  for (const line of subtitleLines) {
    ctx.fillText(line, ENTITY_SHARE_CARD_WIDTH / 2, cursorY + 8);
    cursorY += 40;
  }

  // Rating & metadata line
  const statsParts: string[] = [];
  if (payload.ratingText) {
    statsParts.push(payload.ratingText);
  }
  if (payload.metaLine) {
    statsParts.push(payload.metaLine);
  }
  if (statsParts.length > 0) {
    cursorY += 40;
    ctx.fillStyle = accent;
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(statsParts.join('  ·  '), ENTITY_SHARE_CARD_WIDTH / 2, cursorY);
  }

  if (payload.detailLine) {
    cursorY += 42;
    ctx.fillStyle = '#57534e';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(payload.detailLine, ENTITY_SHARE_CARD_WIDTH / 2, cursorY, 860);
  }

  // Optional saga volume preview strip
  if (payload.volumeTitles && payload.volumeTitles.length > 0) {
    cursorY += 44;
    ctx.fillStyle = '#78716c';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    const previewText = payload.volumeTitles.slice(0, 4).join(' · ');
    ctx.fillText(previewText, ENTITY_SHARE_CARD_WIDTH / 2, cursorY, 860);
  }

  // Watermark footer
  ctx.fillStyle = 'rgba(28, 25, 23, 0.45)';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    payload.footerText || 'pawlum',
    ENTITY_SHARE_CARD_WIDTH / 2,
    ENTITY_SHARE_CARD_HEIGHT - 88,
    ENTITY_SHARE_CARD_WIDTH - 192
  );

  return await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
