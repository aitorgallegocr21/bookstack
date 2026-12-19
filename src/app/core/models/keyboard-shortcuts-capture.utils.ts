import {
  EffectiveKeyboardShortcuts,
  ShortcutActionId,
  ShortcutBinding,
  ShortcutScope,
  normalizeShortcutBinding,
} from './keyboard-shortcuts.model';

export const GLOBAL_SHORTCUT_ACTION_IDS: readonly ShortcutActionId[] = [
  'commandPalette',
  'newBook',
  'focusSearch',
  'shortcutsHelp',
];

export const READER_SHORTCUT_ACTION_IDS: readonly ShortcutActionId[] = [
  'readerNextPage',
  'readerPrevPage',
  'readerToggleHud',
  'readerToggleToc',
  'readerToggleSearch',
  'readerToggleBookmarks',
  'readerToggleAppearance',
  'readerToggleFullscreen',
];

export const SHORTCUT_SCOPE_BY_ACTION: Record<ShortcutActionId, ShortcutScope> = {
  commandPalette: 'global',
  newBook: 'global',
  focusSearch: 'global',
  shortcutsHelp: 'global',
  readerNextPage: 'reader',
  readerPrevPage: 'reader',
  readerToggleHud: 'reader',
  readerToggleToc: 'reader',
  readerToggleSearch: 'reader',
  readerToggleBookmarks: 'reader',
  readerToggleAppearance: 'reader',
  readerToggleFullscreen: 'reader',
};

const RESERVED_KEYS: ReadonlySet<string> = new Set([
  'escape',
  'tab',
  'enter',
  'backspace',
  'delete',
  'dead',
  'unidentified',
]);

const MODIFIER_KEYS: ReadonlySet<string> = new Set([
  'control',
  'meta',
  'shift',
  'alt',
  'altgraph',
  'capslock',
]);

export interface KeyCaptureResult {
  binding: ShortcutBinding | null;
  error: 'modifier' | 'reserved' | null;
}

export function normalizeKeyEventToBinding(event: KeyboardEvent): KeyCaptureResult {
  const rawKey = event.key;
  if (!rawKey) return { binding: null, error: 'reserved' };
  const lower = rawKey.toLowerCase();
  if (MODIFIER_KEYS.has(lower)) return { binding: null, error: 'modifier' };
  if (RESERVED_KEYS.has(lower) || rawKey.length > 20) return { binding: null, error: 'reserved' };
  return {
    binding: normalizeShortcutBinding({
      key: rawKey,
      ctrlOrMeta: event.ctrlKey || event.metaKey,
      shift: event.shiftKey,
      alt: event.altKey,
    }),
    error: null,
  };
}

export function areShortcutBindingsEqual(a: ShortcutBinding, b: ShortcutBinding): boolean {
  const na = normalizeShortcutBinding(a);
  const nb = normalizeShortcutBinding(b);
  return (
    na.key.toLowerCase() === nb.key.toLowerCase() &&
    Boolean(na.ctrlOrMeta) === Boolean(nb.ctrlOrMeta) &&
    Boolean(na.shift) === Boolean(nb.shift) &&
    Boolean(na.alt) === Boolean(nb.alt)
  );
}

const KEY_DISPLAY_MAP: Record<string, string> = {
  ' ': 'Space',
  arrowright: '→',
  arrowleft: '←',
  arrowup: '↑',
  arrowdown: '↓',
  pageup: 'PgUp',
  pagedown: 'PgDn',
};

export function formatShortcutBinding(binding: ShortcutBinding): string {
  const normalized = normalizeShortcutBinding(binding);
  const parts: string[] = [];
  if (normalized.ctrlOrMeta) parts.push('Ctrl/Cmd');
  if (normalized.alt) parts.push('Alt');
  if (normalized.shift) parts.push('Shift');
  const displayKey =
    KEY_DISPLAY_MAP[normalized.key.toLowerCase()] ??
    (normalized.key.length === 1 ? normalized.key.toUpperCase() : normalized.key);
  parts.push(displayKey);
  return parts.join(' + ');
}

export function findShortcutConflict(
  actionId: ShortcutActionId,
  candidate: ShortcutBinding,
  effective: EffectiveKeyboardShortcuts
): ShortcutActionId | null {
  const scope = SHORTCUT_SCOPE_BY_ACTION[actionId];
  const sameScope = scope === 'global' ? GLOBAL_SHORTCUT_ACTION_IDS : READER_SHORTCUT_ACTION_IDS;
  for (const otherId of sameScope) {
    if (otherId !== actionId && areShortcutBindingsEqual(candidate, effective[otherId])) {
      return otherId;
    }
  }
  return null;
}
