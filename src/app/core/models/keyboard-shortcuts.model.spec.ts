import {
  DEFAULT_SHORTCUT_BINDINGS,
  isValidShortcutBinding,
  matchesShortcutBinding,
  resolveEffectiveShortcuts,
} from './keyboard-shortcuts.model';
import {
  findShortcutConflict,
  formatShortcutBinding,
  normalizeKeyEventToBinding,
} from './keyboard-shortcuts-capture.utils';

describe('keyboard-shortcuts.model', () => {
  it('normalizes printable letter keys to lowercase and preserves modifiers', () => {
    const result = normalizeKeyEventToBinding(
      new KeyboardEvent('keydown', { key: 'K', ctrlKey: true, shiftKey: true })
    );
    expect(result.error).toBeNull();
    expect(result.binding).toEqual({ key: 'k', ctrlOrMeta: true, shift: true });
  });

  it('drops implicit shift for single punctuation symbols like ?', () => {
    const result = normalizeKeyEventToBinding(
      new KeyboardEvent('keydown', { key: '?', shiftKey: true })
    );
    expect(result.error).toBeNull();
    expect(result.binding).toEqual({ key: '?' });
    expect(
      matchesShortcutBinding(new KeyboardEvent('keydown', { key: '?', shiftKey: true }), {
        key: '?',
      })
    ).toBe(true);
  });

  it('rejects bare modifier keys and reserved browser keys', () => {
    expect(normalizeKeyEventToBinding(new KeyboardEvent('keydown', { key: 'Control' }))).toEqual({
      binding: null,
      error: 'modifier',
    });
    expect(normalizeKeyEventToBinding(new KeyboardEvent('keydown', { key: 'Shift' }))).toEqual({
      binding: null,
      error: 'modifier',
    });
    for (const key of ['Escape', 'Tab', 'Enter', 'Backspace', 'Delete']) {
      expect(normalizeKeyEventToBinding(new KeyboardEvent('keydown', { key }))).toEqual({
        binding: null,
        error: 'reserved',
      });
    }
  });

  it('validates bindings strictly with length and reserved-key guards', () => {
    expect(isValidShortcutBinding({ key: 'j', ctrlOrMeta: true })).toBe(true);
    expect(isValidShortcutBinding({ key: '' })).toBe(false);
    expect(isValidShortcutBinding({ key: 'Escape' })).toBe(false);
    expect(isValidShortcutBinding({ key: 'x'.repeat(21) })).toBe(false);
    expect(isValidShortcutBinding({ key: 'j', ctrlOrMeta: 'yes' })).toBe(false);
  });

  it('formats bindings for display consistently', () => {
    expect(formatShortcutBinding({ key: 'k', ctrlOrMeta: true })).toBe('Ctrl/Cmd + K');
    expect(formatShortcutBinding({ key: 'ArrowRight' })).toBe('→');
    expect(formatShortcutBinding({ key: ' ' })).toBe('Space');
    expect(formatShortcutBinding({ key: 'a', alt: true, shift: true })).toBe('Alt + Shift + A');
  });

  it('detects conflicts within the same scope only', () => {
    const effective = resolveEffectiveShortcuts();
    // Same global scope conflict: newBook -> '/' (owned by focusSearch)
    expect(findShortcutConflict('newBook', { key: '/' }, effective)).toBe('focusSearch');
    // Same reader scope conflict: readerToggleToc -> 'm' (owned by readerToggleHud)
    expect(findShortcutConflict('readerToggleToc', { key: 'm' }, effective)).toBe(
      'readerToggleHud'
    );
    // Cross-scope binding is allowed: global newBook -> 'm' (only used in reader)
    expect(findShortcutConflict('newBook', { key: 'm' }, effective)).toBeNull();
    // Re-assigning the action's own current key is not a conflict
    expect(
      findShortcutConflict('newBook', DEFAULT_SHORTCUT_BINDINGS.newBook, effective)
    ).toBeNull();
  });

  it('merges valid custom overrides and ignores invalid ones', () => {
    const effective = resolveEffectiveShortcuts({
      newBook: { key: 'B', alt: true },
      focusSearch: { key: 'Escape' },
    });
    expect(effective.newBook).toEqual({ key: 'b', alt: true });
    expect(effective.focusSearch).toEqual(DEFAULT_SHORTCUT_BINDINGS.focusSearch);
  });
});
