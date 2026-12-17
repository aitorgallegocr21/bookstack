import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindIframeDocumentEvents } from './reader-iframe-gestures.utils';

function createMockSelection(text: string): Selection {
  return {
    toString: () => text,
    rangeCount: text.trim().length > 0 ? 1 : 0,
  } as unknown as Selection;
}

describe('bindIframeDocumentEvents', () => {
  let cleanup: (() => void) | null = null;

  afterEach(() => {
    cleanup?.();
    cleanup = null;
    vi.useRealTimers();
  });

  it('suppresses tap-zone navigation and swipe page turns when text selection is non-empty', () => {
    const doc = document.implementation.createHTMLDocument('chapter');
    const getSelectionSpy = vi
      .spyOn(doc, 'getSelection')
      .mockReturnValue(createMockSelection('Important quote'));

    const onTapAtPoint = vi.fn();
    const onPageTurn = vi.fn();
    const onSelectionCaptured = vi.fn();

    cleanup = bindIframeDocumentEvents(doc, {
      isScrolledMode: () => false,
      isFixedLayout: () => false,
      getViewportHost: () => undefined,
      onIframeKeyDown: vi.fn(),
      onPageTurn,
      onCenterTap: vi.fn(),
      onUserScroll: vi.fn(),
      onTapAtPoint,
      onSelectionCaptured,
    });

    doc.dispatchEvent(new MouseEvent('mouseup', { clientX: 120, bubbles: true }));
    expect(onSelectionCaptured).toHaveBeenCalledWith(doc);

    doc.dispatchEvent(new MouseEvent('click', { clientX: 120, bubbles: true }));
    expect(onTapAtPoint).not.toHaveBeenCalled();

    const touchStart = new Event('touchstart') as TouchEvent;
    Object.defineProperty(touchStart, 'changedTouches', {
      value: [{ clientX: 300, clientY: 100 }],
    });
    const touchEnd = new Event('touchend') as TouchEvent;
    Object.defineProperty(touchEnd, 'changedTouches', {
      value: [{ clientX: 50, clientY: 100 }],
    });

    doc.dispatchEvent(touchStart);
    doc.dispatchEvent(touchEnd);
    expect(onPageTurn).not.toHaveBeenCalled();

    getSelectionSpy.mockReturnValue(createMockSelection(''));
    doc.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    doc.body.dispatchEvent(new MouseEvent('click', { clientX: 120, bubbles: true }));
    expect(onTapAtPoint).toHaveBeenCalledWith(120, null);
  });

  it('emits onSelectionCleared when selection collapses on selectionchange', () => {
    vi.useFakeTimers();
    const doc = document.implementation.createHTMLDocument('chapter');
    let selectedText = 'Some selected words';
    vi.spyOn(doc, 'getSelection').mockImplementation(() => createMockSelection(selectedText));

    const onSelectionCaptured = vi.fn();
    const onSelectionCleared = vi.fn();

    cleanup = bindIframeDocumentEvents(doc, {
      isScrolledMode: () => false,
      isFixedLayout: () => false,
      getViewportHost: () => undefined,
      onIframeKeyDown: vi.fn(),
      onPageTurn: vi.fn(),
      onCenterTap: vi.fn(),
      onUserScroll: vi.fn(),
      onTapAtPoint: vi.fn(),
      onSelectionCaptured,
      onSelectionCleared,
    });

    doc.dispatchEvent(new Event('selectionchange'));
    vi.advanceTimersByTime(200);
    expect(onSelectionCaptured).toHaveBeenCalledTimes(1);

    selectedText = '';
    doc.dispatchEvent(new Event('selectionchange'));
    expect(onSelectionCleared).toHaveBeenCalledTimes(1);
  });
});
