# Task 28C.7: Customizable Keyboard Shortcuts in `/settings` (Library & Reader)

- **Phase:** Phase 28C
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Completed

---

## Objective

Allow power users to view and remap keyboard shortcuts across both **Global/Library** and **eBook Reader** scopes inside `/settings?tab=general`, with interactive key-capture UI, per-scope conflict detection, reserved-key guards, per-binding reset, and Reset All to Defaults.

---

## Target Files & Line Pointers

- `src/app/core/models/keyboard-shortcuts.model.ts` _(new)_ — `ShortcutScope = 'global' | 'reader'`, `ShortcutActionId` union (`newBook`, `focusSearch`, `commandPalette`, `shortcutsHelp`, `readerNextPage`, `readerPrevPage`, `readerToggleHud`, `readerToggleToc`, `readerToggleSearch`, `readerToggleBookmarks`, `readerToggleAppearance`, `readerToggleFullscreen`), `ShortcutBinding` (`key`, `ctrlOrMeta?`, `shift?`, `alt?`), `DEFAULT_SHORTCUT_BINDINGS`, `RESERVED_SHORTCUT_KEYS`, pure `normalizeKeyEventToBinding()`, `formatShortcutBinding()`, `matchesShortcutBinding()`, and `findShortcutConflict()`
- `src/app/core/models/app-preferences.model.ts` (L1–L121 — add `customKeyboardShortcuts: Partial<Record<ShortcutActionId, ShortcutBinding>>`, default `{}`)
- `src/app/core/schemas/app-preferences.schema.ts` (L1–L227 — Zod validation with bounded string key length `.min(1).max(20)` and strict allowed action IDs)
- `src/app/core/services/app-preferences.service.ts` (L1–L282 — expose `customKeyboardShortcuts` signal, `effectiveKeyboardShortcuts` computed map, `setKeyboardShortcut(actionId, binding)`, `resetKeyboardShortcut(actionId)`, `resetAllKeyboardShortcuts()`)
- `src/app/core/services/keyboard-shortcuts.service.ts` (L1–L218 — read effective bindings from `AppPreferencesService` instead of hardcoded `n`, `/`, `?`, `Ctrl/Cmd+K`)
- `src/app/features/reader/utils/reader-keyboard.utils.ts` (L1–L104 — accept resolved reader bindings map from `AppPreferencesService` while keeping `Escape` and `Ctrl/Cmd+Z/Y` Undo/Redo intact)
- `src/app/features/reader/pages/reader-page/reader-page.ts` (pass `appPreferences.effectiveKeyboardShortcuts()` into `handleReaderKeydown()` and wire `toggleAppearance` action)
- `src/app/features/settings/components/settings-preferences-section/settings-preferences-section.ts` (add collapsible/expandable **Customize keyboard shortcuts** panel right beneath the `keyboardShortcutsEnabled` toggle, grouped by Global/Library & Reader)
- `src/app/features/settings/models/settings-navigation.model.ts` (L39+ — register custom shortcut remapping keywords in `SETTINGS_SEARCH_ENTRIES`)
- `src/app/core/i18n/domains/` (`settings`, `common`, `reader` in `es` & `en`)

---

## Requirements

1. **Shortcut Binding Model & Safety:**
   - Reserved keys (`Escape`, `Tab`, `Enter`, `Backspace`, `Delete`, bare modifier keys `Control`/`Meta`/`Shift`/`Alt`) MUST be rejected during capture with an inline accessible error message (`aria-live="polite"`).
   - **Per-Scope Conflict Detection:** A binding cannot duplicate another action within the same scope (`global` vs `reader`). Conflicts show which action already owns the key and block saving until resolved or cancelled.
   - `Escape` during active key-capture mode cancels capture cleanly without closing the settings page.
2. **Runtime Execution:**
   - `KeyboardShortcutsService` respects `keyboardShortcutsEnabled()` and evaluates `effectiveKeyboardShortcuts()` for `newBook`, `focusSearch`, `commandPalette`, and `shortcutsHelp` (and updates the `?` Shortcuts Help overlay/command palette hints dynamically to reflect custom keys).
   - `handleReaderKeydown()` evaluates custom bindings for `readerNextPage`, `readerPrevPage`, `readerToggleHud`, `readerToggleToc`, `readerToggleSearch`, `readerToggleBookmarks`, `readerToggleAppearance`, and `readerToggleFullscreen` (retaining `PageDown`/`PageUp`/`Space` secondary navigation unless explicitly remapped, and always respecting editable targets).
3. **Settings UX & Governance (Rule 11):**
   - Persisted via `AppPreferencesService` + Zod, included in settings export/import & `factoryResetAllData()`, and indexed in `SETTINGS_SEARCH_ENTRIES`.
   - Zero horizontal overflow down to `320px–375px`; all capture/reset buttons `>= 44x44px`; honor `reducedMotion`.

---

## Verification

- Unit tests: `keyboard-shortcuts.model.spec.ts` (normalization, formatting, reserved-key rejection, conflict detection), `keyboard-shortcuts.service.spec.ts` (custom global binding fires action, default no longer fires when remapped), `reader-keyboard.utils.spec.ts` (custom reader bindings & `toggleAppearance`), and `settings-preferences-section.spec.ts` (capture, conflict warning, single reset, reset all).
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` for `keyboard-shortcuts.model.ts`.
