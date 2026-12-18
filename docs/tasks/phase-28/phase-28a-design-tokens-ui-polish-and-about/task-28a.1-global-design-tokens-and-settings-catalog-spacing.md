# Task 28A.1: Global Themeable CSS Design Tokens & `/settings?tab=catalog` Spacing Fix

## Objective

Establish a centralized, themeable semantic CSS custom-property token layer in `src/styles.css` (covering spacing rhythm, border radii, control heights, and modal widths) so future themes (Light, Dark, Pure AMOLED, custom densities) can override layout geometry from a single source of truth, apply these tokens to fix cramped vertical/group spacing in `/settings?tab=catalog`, and document the token contract in `docs/DESIGN_SYSTEM.md`.

---

## Target Files & Line Pointers

- `src/styles.css` _(L5–L60 `@theme` & `:root` token definitions)_
- `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.html` _(L1–L90, L500–L620 reader appearance controls & `<app-ui-select>` spacing)_
- `docs/DESIGN_SYSTEM.md` _(document semantic token categories & spacing invariants)_

---

## Implementation Plan

1. **Define Semantic Design Tokens in `src/styles.css`:**
   - Under `:root`, introduce centralized custom properties for:
     - **Spacing rhythm:** `--space-section-gap` (`1.5rem`), `--space-card-padding` (`1.25rem`, `1.5rem` on `sm+` or via card utility), `--space-group-gap` (`1rem`), `--space-field-gap` (`0.5rem`), `--space-row-py` (`1rem`).
     - **Radii:** `--radius-card` (`1rem`), `--radius-modal` (`1rem`), `--radius-control` (`0.75rem`), `--radius-option` (`0.5rem`), `--radius-pill` (`9999px`).
     - **Control heights:** `--control-height-sm` (`2.375rem` / `38px`), `--control-height-md` (`2.75rem` / `44px`).
     - **Modal widths:** `--modal-width-md` (`42rem`), `--modal-width-lg` (`56rem` / `max-w-4xl`), `--modal-width-xl` (`64rem` / `max-w-5xl`).
     - **Dropdown / overlay clearances:** `--ui-select-max-height` (`24rem` / `384px`), `--mobile-dock-clearance` (`5.5rem`).
   - Bridge key tokens in `@theme` where appropriate without breaking existing Tailwind v4 utilities or introducing undefined tokens.
   - Ensure future theme/density selectors (e.g., `html[data-theme='...']` or `html[data-density='...']`) can cleanly override any token in one place.
2. **Fix `/settings?tab=catalog` Vertical & Group Spacing:**
   - Inspect `settings-catalog-reading-section.html` around the reader appearance `<app-ui-select>` grid (theme, layout, font family, alignment) and typography sliders (lines 480–630) as well as catalog default rows (lines 18–60).
   - Standardize label-to-control gaps (`gap-[var(--space-field-gap)]` / `space-y-2`) and inter-group vertical rhythm (`gap-[var(--space-group-gap)]` / `space-y-5`) so `<app-ui-select>` triggers never sit tightly against section headers, labels, or neighboring sliders on mobile (`375px`) or desktop (`1280px`).
   - Ensure every `<span class="field-label">` paired with `<app-ui-select>` has clean breathing room (`block` + consistent bottom spacing via flex/stack gap).
3. **Document in `docs/DESIGN_SYSTEM.md`:**
   - Add a concise **Semantic Design Tokens** subsection listing the token categories, default values, and usage rule (adopt tokens on all new/touched components; legacy components migrate incrementally in Phase 29).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.spec.ts`
- Run `npm run verify:quiet`
- Mark Task 28A.1 `[x]` in `docs/tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md` and commit (`feat(ui): add global semantic CSS design tokens and fix settings catalog spacing`).
