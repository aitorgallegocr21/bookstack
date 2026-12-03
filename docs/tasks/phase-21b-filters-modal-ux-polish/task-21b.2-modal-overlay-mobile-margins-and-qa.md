# Task 21B.2: Series Modal Overlay Fix, Mobile Modal Margins, E2E & `v2.7.1` Sync

- **Phase:** [Phase 21B: Filters Modal Layout, Format Unification, Mobile Margins & Import Copy Polish](index.md)
- **Status:** Completed
- **Goal:** Fix `<app-series-advanced-filters-modal>` so it opens as a centered fixed overlay matching `<app-catalog-advanced-filters-modal>`, add proper mobile viewport margins to both advanced filter modals, verify with Playwright E2E across `320px`, `375px`, and `1280px`, bump to `v2.7.1`, and complete Tier 2 sync.

---

## Target Files & Line Pointers

- `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.html#L1-L12` — Add full fixed overlay and centered modal panel classes (`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-3 backdrop-blur-sm sm:p-4 dark:bg-black/80` and `modal-panel relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-subtle bg-surface shadow-2xl sm:max-h-[88dvh]`), matching `CatalogAdvancedFiltersModalComponent`.
- `src/app/features/books/components/catalog-advanced-filters-modal/catalog-advanced-filters-modal.html#L1-L12` — Update mobile layout from `items-end p-0` + `rounded-t-2xl` to `items-center p-3 sm:p-4` + `rounded-2xl` + `max-h-[90dvh] sm:max-h-[88dvh]` so mobile screens (`320px–375px`) have clean, symmetric margins on all 4 sides.
- `tests/e2e/catalog-flow.spec.ts`, `tests/e2e/series-flow.spec.ts`, `tests/e2e/settings-flow.spec.ts` — Verify bounding-box viewport margins on mobile (`375×812`) for both filter modals, fixed overlay positioning for `/series` filter modal, unified `Ebook` option when seeded with `E-Book`, visible `"Filtros"` button text on `/books`, and `.zip` text in `/settings?tab=data`.
- `package.json` & `package-lock.json` — Bump version to `2.7.1` (`npm version 2.7.1 --no-git-tag-version`).
- Tier 2 Sync docs: `docs/tasks/phase-21b-filters-modal-ux-polish/index.md`, `docs/TASKS.md`, `CONTEXT.md`, `README.md`, `README.es.md`.

---

## Acceptance Criteria

1. Opening Advanced Filters on `/series` renders a centered fixed overlay (`position: fixed`, `inset: 0`) with dimmed backdrop and rounded editorial panel, identical in polish to `/books`.
2. Opening Advanced Filters on `/books` and `/series` at `375×812` mobile viewport leaves visible horizontal and vertical margins ($\ge 12\text{px}$) on all 4 sides of the modal panel with zero horizontal overflow.
3. `npm run verify:quiet` and `npm run test:e2e` pass 100%.
4. Version bumped to `2.7.1`, Tier 2 doc sync completed, merged into `develop`, and completed fix branch cleaned up (`AGENTS.md` Rule 5).
