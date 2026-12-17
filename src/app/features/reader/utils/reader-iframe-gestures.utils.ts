import { ReaderLayoutMode } from '../models/reader.model';
import { hasActiveSelectionText } from './reader-tap-zone.utils';

export interface ReaderIframeGestureOptions {
  isScrolledMode: () => boolean;
  isFixedLayout: () => boolean;
  getViewportHost: () => HTMLElement | undefined;
  onIframeKeyDown: (event: KeyboardEvent) => void;
  onPageTurn: (direction: 'prev' | 'next') => void;
  onCenterTap: () => void;
  onUserScroll: () => void;
  onTapAtPoint: (clientX: number, iframeLeft: number | null) => void;
  onSelectionCaptured?: (doc: Document) => void;
  onSelectionCleared?: () => void;
}

/**
 * Binds keyboard, wheel, swipe, tap, selection, and scroll listeners to a chapter
 * iframe `Document` and returns a cleanup callback to detach every listener.
 */
export function bindIframeDocumentEvents(
  doc: Document,
  options: ReaderIframeGestureOptions
): () => void {
  let touchStartX = 0;
  let touchStartY = 0;
  let lastWheelTurnAt = 0;
  let lastSwipeAt = 0;
  let lastScrollEmitAt = 0;
  let hadSelectionOnPointerDown = false;
  let selectionDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  let touchSelectionTimer: ReturnType<typeof setTimeout> | null = null;

  const hasNonEmptySelection = (): boolean =>
    hasActiveSelectionText(doc.getSelection()?.toString());

  const clearSelectionTimers = (): void => {
    if (selectionDebounceTimer !== null) {
      clearTimeout(selectionDebounceTimer);
      selectionDebounceTimer = null;
    }
    if (touchSelectionTimer !== null) {
      clearTimeout(touchSelectionTimer);
      touchSelectionTimer = null;
    }
  };

  const emitSelectionState = (): void => {
    if (hasNonEmptySelection()) {
      options.onSelectionCaptured?.(doc);
    } else {
      options.onSelectionCleared?.();
    }
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    options.onIframeKeyDown(event);
  };

  const onWheel = (event: WheelEvent): void => {
    if (options.isScrolledMode() || options.isFixedLayout()) {
      return;
    }
    const dominantDelta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(dominantDelta) < 12) {
      return;
    }
    const now = Date.now();
    if (now - lastWheelTurnAt < 220) {
      return;
    }
    lastWheelTurnAt = now;
    options.onPageTurn(dominantDelta > 0 ? 'next' : 'prev');
  };

  const onPointerDown = (): void => {
    hadSelectionOnPointerDown = hasNonEmptySelection();
  };

  const onMouseUp = (): void => {
    if (selectionDebounceTimer !== null) {
      clearTimeout(selectionDebounceTimer);
      selectionDebounceTimer = null;
    }
    emitSelectionState();
  };

  const onTouchStart = (event: TouchEvent): void => {
    hadSelectionOnPointerDown = hasNonEmptySelection();
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  };

  const onTouchEnd = (event: TouchEvent): void => {
    if (hasNonEmptySelection()) {
      if (touchSelectionTimer !== null) {
        clearTimeout(touchSelectionTimer);
      }
      touchSelectionTimer = setTimeout(() => {
        touchSelectionTimer = null;
        emitSelectionState();
      }, 40);
      return;
    }

    if (options.isScrolledMode() && !options.isFixedLayout()) {
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      lastSwipeAt = Date.now();
      options.onPageTurn(dx < 0 ? 'next' : 'prev');
    }
  };

  const onSelectionChange = (): void => {
    if (!hasNonEmptySelection()) {
      if (selectionDebounceTimer !== null) {
        clearTimeout(selectionDebounceTimer);
        selectionDebounceTimer = null;
      }
      options.onSelectionCleared?.();
      return;
    }
    if (selectionDebounceTimer !== null) {
      clearTimeout(selectionDebounceTimer);
    }
    selectionDebounceTimer = setTimeout(() => {
      selectionDebounceTimer = null;
      emitSelectionState();
    }, 180);
  };

  const onClick = (event: MouseEvent): void => {
    if (Date.now() - lastSwipeAt < 350) {
      return;
    }
    const activeSelection = hasNonEmptySelection();
    if (activeSelection || hadSelectionOnPointerDown) {
      hadSelectionOnPointerDown = false;
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      typeof target.closest === 'function' &&
      target.closest('a, button, input, textarea, select, [role="button"]')
    ) {
      return;
    }
    const iframeRect = doc.defaultView?.frameElement?.getBoundingClientRect();
    options.onTapAtPoint(event.clientX, iframeRect ? iframeRect.left : null);
  };

  const onScroll = (): void => {
    if (!options.isScrolledMode() || options.isFixedLayout()) {
      return;
    }
    const now = Date.now();
    if (now - lastScrollEmitAt < 400) {
      return;
    }
    lastScrollEmitAt = now;
    options.onUserScroll();
  };

  doc.addEventListener('keydown', onKeyDown);
  doc.addEventListener('wheel', onWheel, { passive: true });
  doc.addEventListener('pointerdown', onPointerDown, { passive: true });
  doc.addEventListener('mouseup', onMouseUp, { passive: true });
  doc.addEventListener('touchstart', onTouchStart, { passive: true });
  doc.addEventListener('touchend', onTouchEnd, { passive: true });
  doc.addEventListener('selectionchange', onSelectionChange);
  doc.addEventListener('click', onClick);
  doc.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    clearSelectionTimers();
    doc.removeEventListener('keydown', onKeyDown);
    doc.removeEventListener('wheel', onWheel);
    doc.removeEventListener('pointerdown', onPointerDown);
    doc.removeEventListener('mouseup', onMouseUp);
    doc.removeEventListener('touchstart', onTouchStart);
    doc.removeEventListener('touchend', onTouchEnd);
    doc.removeEventListener('selectionchange', onSelectionChange);
    doc.removeEventListener('click', onClick);
    doc.removeEventListener('scroll', onScroll);
  };
}

export function isReaderLayoutScrolled(layoutMode: ReaderLayoutMode): boolean {
  return layoutMode === 'scrolled';
}
