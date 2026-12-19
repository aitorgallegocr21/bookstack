export type ShortcutScope = 'global' | 'reader';

export type ShortcutActionId =
  | 'newBook'
  | 'focusSearch'
  | 'commandPalette'
  | 'shortcutsHelp'
  | 'readerNextPage'
  | 'readerPrevPage'
  | 'readerToggleHud'
  | 'readerToggleToc'
  | 'readerToggleSearch'
  | 'readerToggleBookmarks'
  | 'readerToggleAppearance'
  | 'readerToggleFullscreen';

export interface ShortcutBinding {
  key: string;
  ctrlOrMeta?: boolean;
  shift?: boolean;
  alt?: boolean;
}

export type CustomKeyboardShortcuts = Partial<Record<ShortcutActionId, ShortcutBinding>>;
export type EffectiveKeyboardShortcuts = Record<ShortcutActionId, ShortcutBinding>;

export const DEFAULT_SHORTCUT_BINDINGS: EffectiveKeyboardShortcuts = {
  commandPalette: { key: 'k', ctrlOrMeta: true },
  newBook: { key: 'n' },
  focusSearch: { key: '/' },
  shortcutsHelp: { key: '?' },
  readerNextPage: { key: 'ArrowRight' },
  readerPrevPage: { key: 'ArrowLeft' },
  readerToggleHud: { key: 'm' },
  readerToggleToc: { key: 't' },
  readerToggleSearch: { key: 'f', ctrlOrMeta: true },
  readerToggleBookmarks: { key: 'b' },
  readerToggleAppearance: { key: 'a' },
  readerToggleFullscreen: { key: 'f' },
};

const RESERVED_KEYS = new Set([
  'escape',
  'tab',
  'enter',
  'backspace',
  'delete',
  'dead',
  'unidentified',
  'control',
  'meta',
  'shift',
  'alt',
  'altgraph',
  'capslock',
]);

const MAX_KEY_LEN = 20;

export function isShortcutActionId(value: string): value is ShortcutActionId {
  return value in DEFAULT_SHORTCUT_BINDINGS;
}

const isLetter = (key: string): boolean => key.length === 1 && /[a-z]/i.test(key);

export function normalizeShortcutBinding(b: ShortcutBinding): ShortcutBinding {
  const key = b.key.length === 1 && isLetter(b.key) ? b.key.toLowerCase() : b.key;
  const ctrlOrMeta = Boolean(b.ctrlOrMeta);
  const alt = Boolean(b.alt);
  const shift =
    !ctrlOrMeta && !alt && key.length === 1 && !isLetter(key) ? false : Boolean(b.shift);
  return {
    key,
    ...(ctrlOrMeta ? { ctrlOrMeta } : {}),
    ...(shift ? { shift } : {}),
    ...(alt ? { alt } : {}),
  };
}

export function isValidShortcutBinding(value: unknown): value is ShortcutBinding {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const c = value as Record<string, unknown>;
  const k = c['key'];
  if (typeof k !== 'string' || !k || k.length > MAX_KEY_LEN || RESERVED_KEYS.has(k.toLowerCase())) {
    return false;
  }
  return (
    (c['ctrlOrMeta'] === undefined || typeof c['ctrlOrMeta'] === 'boolean') &&
    (c['shift'] === undefined || typeof c['shift'] === 'boolean') &&
    (c['alt'] === undefined || typeof c['alt'] === 'boolean')
  );
}

export function matchesShortcutBinding(event: KeyboardEvent, binding: ShortcutBinding): boolean {
  const t = normalizeShortcutBinding(binding);
  if (event.key.toLowerCase() !== t.key.toLowerCase()) return false;
  const ctrl = Boolean(event.ctrlKey || event.metaKey);
  const alt = Boolean(event.altKey);
  if (ctrl !== Boolean(t.ctrlOrMeta) || alt !== Boolean(t.alt)) return false;
  const ignoreShift = !ctrl && !alt && t.key.length === 1 && !isLetter(t.key);
  return ignoreShift || Boolean(event.shiftKey) === Boolean(t.shift);
}

export function resolveEffectiveShortcuts(
  custom?: CustomKeyboardShortcuts | null
): EffectiveKeyboardShortcuts {
  const resolved: EffectiveKeyboardShortcuts = { ...DEFAULT_SHORTCUT_BINDINGS };
  if (custom) {
    for (const [id, binding] of Object.entries(custom)) {
      if (isShortcutActionId(id) && isValidShortcutBinding(binding)) {
        resolved[id] = normalizeShortcutBinding(binding);
      }
    }
  }
  return resolved;
}
