import { DEFAULT_SHORTCUT_BINDINGS } from '../../../core/models/keyboard-shortcuts.model';
import { handleReaderKeydown, ReaderKeyboardContext } from './reader-keyboard.utils';

function createContext(overrides: Partial<ReaderKeyboardContext> = {}): ReaderKeyboardContext {
  return {
    isBlocked: false,
    activeDrawer: null,
    hudVisible: false,
    closeDrawer: vi.fn(),
    hideHud: vi.fn(),
    openSearchDrawer: vi.fn(),
    toggleHud: vi.fn(),
    toggleDrawer: vi.fn(),
    toggleAppearance: vi.fn(),
    toggleFullscreen: vi.fn(),
    goNext: vi.fn(),
    goPrev: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    ...overrides,
  };
}

describe('handleReaderKeydown', () => {
  it('handles default reader shortcuts including toggleAppearance', () => {
    const ctx = createContext();

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'a' }), ctx);
    expect(ctx.toggleAppearance).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'm' }), ctx);
    expect(ctx.toggleHud).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true }), ctx);
    expect(ctx.openSearchDrawer).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'PageDown' }), ctx);
    expect(ctx.goNext).toHaveBeenCalledTimes(1);
  });

  it('respects custom remapped reader shortcuts and ignores old defaults', () => {
    const ctx = createContext({
      shortcuts: {
        ...DEFAULT_SHORTCUT_BINDINGS,
        readerToggleHud: { key: 'h' },
        readerToggleAppearance: { key: 's' },
        readerNextPage: { key: 'j' },
        readerPrevPage: { key: 'k' },
      },
    });

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'm' }), ctx);
    expect(ctx.toggleHud).not.toHaveBeenCalled();

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'h' }), ctx);
    expect(ctx.toggleHud).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 's' }), ctx);
    expect(ctx.toggleAppearance).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'j' }), ctx);
    expect(ctx.goNext).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'k' }), ctx);
    expect(ctx.goPrev).toHaveBeenCalledTimes(1);
  });

  it('preserves Escape and Undo/Redo behavior', () => {
    const ctx = createContext({ activeDrawer: 'toc' });
    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'Escape' }), ctx);
    expect(ctx.closeDrawer).toHaveBeenCalledTimes(1);

    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }), ctx);
    expect(ctx.undo).toHaveBeenCalledTimes(1);
  });

  it('blocks shortcuts inside editable elements and when blocked', () => {
    const ctx = createContext();
    const input = document.createElement('input');
    const event = new KeyboardEvent('keydown', { key: 'a' });
    Object.defineProperty(event, 'target', { value: input });
    handleReaderKeydown(event, ctx);
    expect(ctx.toggleAppearance).not.toHaveBeenCalled();

    const blockedCtx = createContext({ isBlocked: true });
    handleReaderKeydown(new KeyboardEvent('keydown', { key: 'm' }), blockedCtx);
    expect(blockedCtx.toggleHud).not.toHaveBeenCalled();
  });
});
