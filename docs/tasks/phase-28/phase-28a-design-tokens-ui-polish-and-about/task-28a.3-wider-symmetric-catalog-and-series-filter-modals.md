# Task 28A.3: Wider, Symmetrically Reorganized Catalog & Series Filter Modals

## Objective

Upgrade `<app-catalog-advanced-filters-modal>` and `<app-series-advanced-filters-modal>` on tablet and desktop viewports to a wider container (`max-w-4xl` / `var(--modal-width-lg)`) with a balanced, symmetric 2-column layout—eliminating narrow single-column scrolling and wasted horizontal whitespace while preserving clean 4-side mobile margins and `100dvh` bounds.

---

## Target Files & Line Pointers

- `src/app/features/books/components/modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal.html`
- `src/app/features/books/components/modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal.ts`
- `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.html`
- `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.ts`
- Corresponding component specs (`catalog-advanced-filters-modal.spec.ts`, `series-advanced-filters-modal.spec.ts`)

---

## Implementation Plan

1. **Widen & Balance `<app-catalog-advanced-filters-modal>`:**
   - Widen the modal panel from `max-w-2xl` (or current narrow width) to `max-w-[var(--modal-width-lg)]` (`max-w-4xl`) on desktop while preserving `p-3 sm:p-4` backdrop margins and `max-h-[90dvh]` scroll safety on mobile.
   - Reorganize filter sections into a symmetric 2-column grid (`grid-cols-1 gap-[var(--space-group-gap)] md:grid-cols-2`) pairing related controls logically (e.g., Format + Rating, Saga Scope + Reading Year, Publication Year Range + Page Count Range, Cover/Metadata Quality + Lending/Shelves) while keeping dense tag clouds (Genres / Shelves chip selectors) full-width (`md:col-span-2`) so chips breathe naturally.
   - Preserve all existing `id`, `name`, `data-testid`, ARIA labels, and `<app-ui-select>` bindings.
2. **Widen & Balance `<app-series-advanced-filters-modal>`:**
   - Apply the same `max-w-[var(--modal-width-lg)]` (`max-w-4xl`) container, `rounded-[var(--radius-modal)]`, and symmetric 2-column `md:grid-cols-2` grouping for saga status/completion, gap/missing-volume toggles, volume/page ranges, and sort/rating selectors, with full-width (`md:col-span-2`) genre/tag chips where applicable.
   - Keep sticky modal header and footer (`Reset` + `Apply` buttons with `>= 44px` touch targets) cleanly separated and overflow-free down to `320px`.
3. **Unit & Regression Tests:**
   - Verify both filter modals render all controls, apply/reset filters identically, and keep zero form-a11y regressions.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/components/modals/catalog-advanced-filters-modal/catalog-advanced-filters-modal.spec.ts`
- Run `npm run test:file -- src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.spec.ts`
- Run `npm run verify:quiet`
- Mark Task 28A.3 `[x]` in `docs/tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md` and commit (`feat(ui): widen and symmetrically reorganize catalog and series filter modals`).
