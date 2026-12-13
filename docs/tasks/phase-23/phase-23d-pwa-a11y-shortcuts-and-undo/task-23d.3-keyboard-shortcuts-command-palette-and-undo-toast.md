# Task 23D.3: Global Keyboard Shortcuts, Command Palette (`Ctrl/Cmd+K`) & 5-Second Delete Undo Toast

## Objective

Accelerate power-user navigation with a lazy `@defer` Command Palette (`Ctrl/Cmd+K`) and single-key shortcuts (`N`, `/`, `?`), governed via `/settings` (Rule 11), and protect against accidental deletions with a 5-second Undo action in the global toast.

---

## Target Files

- `src/app/core/models/app-preferences.model.ts` & `src/app/core/schemas/app-preferences.schema.ts` _(add `keyboardShortcutsEnabled: boolean`, default `true`)_
- `src/app/core/services/app-preferences.service.ts`
- `src/app/core/services/ui-state.service.ts` _(extend toast state with optional `{ actionLabel, onAction }` + 5s auto-dismiss timer)_
- `src/app/core/services/keyboard-shortcuts.service.ts` _(new — central keydown dispatcher safely ignoring editable inputs, open modals, and `/reader/:id`)_
- `src/app/core/components/command-palette/` _(new standalone `@defer` modal searching books, sagas, routes, and settings entries)_
- `src/app/app.ts` & `src/app/app.html` _(mount `@defer` Command Palette + Undo action button inside toast)_
- `src/app/features/books/services/books.service.ts` & `reading-log.service.ts` _(snapshot & 5-second Undo restore helper)_
- `src/app/features/settings/` & `src/app/core/i18n/` _(toggle in `/settings?tab=general`, `SETTINGS_SEARCH_ENTRIES`, bilingual `es`/`en` keys)_

---

## Implementation Plan

1. **Settings Governance (Rule 11):**
   - Add `keyboardShortcutsEnabled: boolean` (default `true`) to `AppPreferences`, Zod schema, `/settings?tab=general`, and `SETTINGS_SEARCH_ENTRIES`.
2. **Global Shortcuts & Lazy Command Palette (`@defer`):**
   - `Ctrl+K` / `Cmd+K`: toggles `<app-command-palette>` (searches Books by title/author, Sagas, Primary Routes, and `SETTINGS_SEARCH_ENTRIES`; keyboard arrow navigation + Enter + Escape).
   - `N`: opens Create Book modal (when not typing in an input/textarea/select, no modal open, and not on `/reader/:id`).
   - `/`: navigates to `/books` (if elsewhere) and focuses the catalog omni-search input.
   - `?`: opens the keyboard shortcuts reference view inside the Command Palette / modal.
3. **5-Second Undo Toast on Deletion:**
   - Extend `UiStateService.showToast(message, options?: { actionLabel?: string; onAction?: () => void; durationMs?: number })`.
   - When deleting a book or reading log, capture an in-memory snapshot (including associated logs & cover reference) and display a 5-second toast with _"Undo"_ that restores the deleted record(s) cleanly into IndexedDB and signals.
4. **Reduced Motion & Unit Tests:**
   - All Command Palette and toast transitions honor `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce`.
   - Add Vitest specs for `KeyboardShortcutsService`, `CommandPaletteComponent`, and Undo restore in `BooksService`/`ReadingLogService`.

---

## Verification & Sync

- Run `npm run test:file` on new/modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23d-pwa-a11y-shortcuts-and-undo/index.md` (Tier-1 sync) and commit.
