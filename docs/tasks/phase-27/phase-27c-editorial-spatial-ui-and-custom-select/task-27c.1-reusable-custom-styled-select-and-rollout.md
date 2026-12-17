# Task 27C.1: Reusable Custom Styled Select Component (`UiSelectComponent`) & App-Wide Rollout

## Objective

Replace jarring OS/browser-native `<select>` dropdown popups with a reusable, theme-aware, WAI-ARIA accessible `<app-ui-select>` component that inherits Pawlum's active theme (Light, Dark, Sepia, accent palette, borders, shadows, and `reducedMotion`) across every supported device, and roll it out across all select controls in the application.

---

## Target Files & Line Pointers

- `src/app/shared/components/ui-select/ui-select.ts` _(new standalone `OnPush` component)_
- `src/app/shared/components/ui-select/ui-select.html` _(new template)_
- `src/app/shared/components/ui-select/ui-select.spec.ts` _(new Vitest component & keyboard a11y spec)_
- `src/app/core/icons/lucide-icons.ts` _(register `ChevronDown` / `Check` if not already registered)_
- **Rollout targets (25 native `<select>` instances):**
  - `src/app/features/books/components/catalog/catalog-toolbar/catalog-toolbar.html` _(L103, L124)_
  - `src/app/features/books/components/catalog/catalog-bulk-action-bar/catalog-bulk-action-bar.html` _(L167)_
  - `src/app/features/books/components/modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal.html` _(L295, L364, L509, L585)_
  - `src/app/features/books/components/form/book-form-fields/book-form-fields.html` _(L179)_
  - `src/app/features/books/components/modals/book-annotations-section/book-annotations-section.html` _(L99)_
  - `src/app/features/books/components/form/isbn-scanner/isbn-scanner.html` _(L178)_
  - `src/app/features/series/components/series-toolbar/series-toolbar.html` _(L47, L68)_
  - `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.html` _(L245, L265)_
  - `src/app/features/series/components/saga-detail-modal/saga-detail-modal.html` _(L355)_
  - `src/app/features/settings/components/settings-preferences-section/settings-preferences-section.html` _(L25)_
  - `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.html` _(L28, L51, L166, L189, L354, L427, L535, L555, L575, L595)_
  - `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.html` _(L58)_
  - `src/app/features/analytics/components/layout/analytics-header/analytics-header.html` _(L72 — also integrated in Task 27C.5)_

---

## Implementation Plan

1. **Design `<app-ui-select>` (`@shared/components/ui-select/`):**
   - Inputs (signals): `options: readonly UiSelectOption[]` (`{ value: string; label: string; disabled?: boolean; group?: string }`), `value: string`, `id?: string`, `name?: string`, `ariaLabel?: string`, `ariaLabelledBy?: string`, `placeholder?: string`, `disabled = false`, `size: 'sm' | 'md' = 'md'`, `variant: 'default' | 'subtle' | 'segment' = 'default'`, `testId?: string`.
   - Output: `valueChange = output<string>()`.
   - **Theme & Visual Styling:**
     - Trigger button styled with `bg-surface` / `bg-surface-elevated`, `border-subtle` / `hover:border-strong`, `text-ink`, custom Lucide chevron rotating `180deg` when open (neutralized under `reducedMotion`), and `focus-visible:ring-2 focus-visible:ring-accent`.
     - Popover listbox styled with `rounded-xl border border-subtle bg-surface-elevated shadow-xl`, max-height with clean scrolling (`max-h-64 overflow-y-auto`), active option highlight (`bg-accent-soft text-accent-soft-text font-semibold`) + leading/trailing `Check` icon, and clear hover surface on inactive options.
     - **Viewport Collision Flip:** Inspect trigger `getBoundingClientRect()` on open; open upward (`bottom-full mb-1.5`) when remaining bottom viewport space is insufficient (`< 240px`), and ensure `z-50` inside modals/toolbars without clipping.
   - **WAI-ARIA & Keyboard Support:**
     - Trigger has `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, and explicit `id`.
     - Keyboard: `ArrowDown` / `ArrowUp` (open or move active option skipping disabled), `Home` / `End`, `Enter` / `Space` (select & close), `Escape` (close & restore focus to trigger), and basic type-ahead character matching.
     - Dismiss on outside pointer click (`document:pointerdown` cleaned up via `host` listener) and `blur`/`Escape`.
     - Optional hidden `<input type="hidden" [name]="name()" [value]="value()" />` when `name` is provided to preserve form semantics without triggering DevTools label warnings.
2. **App-Wide Rollout:**
   - Replace native `<select>` elements across all 13 target templates with `<app-ui-select>`, keeping existing `id`, `name`, `data-testid`, and `aria-label` attributes intact so all existing unit & Playwright E2E selectors continue to work (updating any Playwright `.selectOption()` calls in existing E2E specs if needed to interact with `<app-ui-select>` cleanly).
3. **Unit & Regression Tests:**
   - Write comprehensive tests in `ui-select.spec.ts` covering mouse selection, keyboard navigation (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Escape`), disabled options, outside-click close, upward flip calculation, and ARIA attributes.
   - Update affected component specs as needed.

---

## Verification & Sync

- Run `npm run test:file -- src/app/shared/components/ui-select/ui-select.spec.ts`
- Run `npm run verify:quiet`
- Run affected Playwright E2E specs to confirm zero selector regressions
- Mark Task 27C.1 `[x]` in `docs/tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md` and commit (`feat(ui): add theme-aware custom UiSelectComponent and replace native selects`).
