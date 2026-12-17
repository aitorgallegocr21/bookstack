import type { EbookReaderLayout } from '../../../core/models/app-preferences.model';
import type { ReaderSelectionAnchorRect } from '../models/reader.model';

/**
 * Semantic action resolved from a tap/click inside the reader viewport.
 */
export type ReaderTapZone = 'prev' | 'toggle-hud' | 'next';

/**
 * Bounds used to clamp a selection anchor rectangle inside the visible host viewport.
 */
export interface SelectionViewportBounds {
  width: number;
  height: number;
  padding?: number;
}

/**
 * Returns true when the reader has a non-empty text selection that must suppress
 * tap-zone page navigation and HUD toggling.
 */
export function hasActiveSelectionText(selectionText: string | null | undefined): boolean {
  return (selectionText ?? '').trim().length > 0;
}

/**
 * Clamps an iframe-translated selection bounding rectangle safely inside the visible
 * host viewport bounds (`100dvh`), keeping anchor coordinates finite and non-negative.
 */
export function clampSelectionAnchorRect(
  rect: ReaderSelectionAnchorRect,
  viewport: SelectionViewportBounds
): ReaderSelectionAnchorRect {
  const padding = Math.max(0, viewport.padding ?? 8);
  const maxW = Math.max(padding * 2 + 1, Number.isFinite(viewport.width) ? viewport.width : 320);
  const maxH = Math.max(padding * 2 + 1, Number.isFinite(viewport.height) ? viewport.height : 480);

  const safeWidth = Number.isFinite(rect.width)
    ? Math.max(0, Math.min(rect.width, maxW - padding * 2))
    : 0;
  const safeHeight = Number.isFinite(rect.height)
    ? Math.max(0, Math.min(rect.height, maxH - padding * 2))
    : 0;

  const rawLeft = Number.isFinite(rect.left) ? rect.left : padding;
  const rawTop = Number.isFinite(rect.top) ? rect.top : padding;

  const left = Math.min(maxW - padding - safeWidth, Math.max(padding, rawLeft));
  const top = Math.min(maxH - padding - safeHeight, Math.max(padding, rawTop));

  return {
    top,
    left,
    width: safeWidth,
    height: safeHeight,
  };
}

/**
 * Parameters required to project a pointer X coordinate into a reader tap zone.
 */
export interface ResolveReaderTapZoneParams {
  /** Pointer X coordinate relative to its own window (iframe or host). */
  clientX: number;
  /** Left edge of the visible reader viewport host in parent viewport coordinates. */
  viewportLeft: number;
  /** Visible width of the reader viewport host in pixels. */
  viewportWidth: number;
  /** Left edge of the inner iframe in parent viewport coordinates, when applicable. */
  iframeLeft?: number | null;
  /** Current reader layout mode. */
  layoutMode: EbookReaderLayout;
  /** Whether the loaded publication uses fixed-layout pages (e.g. comic/CBZ/PDF). */
  isFixedLayout?: boolean;
}

/**
 * Resolves a tap/click coordinate inside the reader viewport into a navigation
 * or HUD-toggle action using a 30% / 40% / 30% horizontal split in paginated
 * and fixed-layout modes, and full-surface HUD toggle in scrolled mode.
 */
export function resolveReaderTapZone(params: ResolveReaderTapZoneParams): ReaderTapZone {
  if (params.layoutMode === 'scrolled' && !params.isFixedLayout) {
    return 'toggle-hud';
  }

  if (
    !Number.isFinite(params.clientX) ||
    !Number.isFinite(params.viewportLeft) ||
    !Number.isFinite(params.viewportWidth) ||
    params.viewportWidth <= 0
  ) {
    return 'toggle-hud';
  }

  const hostRelativeX =
    params.iframeLeft !== undefined &&
    params.iframeLeft !== null &&
    Number.isFinite(params.iframeLeft)
      ? params.iframeLeft + params.clientX - params.viewportLeft
      : params.clientX - params.viewportLeft;

  const ratio = Math.min(1, Math.max(0, hostRelativeX / params.viewportWidth));

  if (ratio < 0.3) {
    return 'prev';
  }
  if (ratio > 0.7) {
    return 'next';
  }
  return 'toggle-hud';
}
