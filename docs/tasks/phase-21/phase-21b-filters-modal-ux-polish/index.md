# Phase 21B: Filters Modal Layout, Format Unification, Mobile Margins & Import Copy Polish (`v2.7.1`)

- **Status:** Completed (2026-12)
- **Target Version:** `2.7.1` (Patch release on top of `v2.7.0`)
- **Planned Branch:** `fix/phase-21b-filters-modal-ux-polish`
- **Primary Objective:** Resolve 5 post-release UX/UI polish issues discovered after Phase 21 (`v2.7.0`): unify `Ebook` / `E-Book` format options in `/books` filters, fix `<app-series-advanced-filters-modal>` overlay positioning and styling, add mobile outer margins to `<app-catalog-advanced-filters-modal>`, unify `/books` and `/series` filter trigger buttons with the `SlidersHorizontal` icon + visible `"Filtros"` label, and mention `.zip` support in `/settings` import copy.

---

## Root-Cause Analysis Summary

1. **Duplicate `Ebook` & `E-Book` in `/books` Filter Modal:**
   - `BooksPageComponent.availableFormats` (`src/app/features/books/pages/books-page/books-page.ts#L156-L164`) seeds `['Físico', 'Ebook', 'Audiolibro']` and appends `normalizeBookFormat(book.format)` for every book.
   - `normalizeBookFormat` (`src/app/features/books/utils/book-form.utils.ts#L48-L54`) only trims whitespace without canonicalizing format aliases (`FORMAT_ALIASES` exists only inside `catalog-filter.service.ts`), causing books imported or saved with `'E-Book'`, `'ebook'`, or `'Digital'` to add a duplicate chip alongside `'Ebook'`.
2. **Series Advanced Filters Modal Opens Inline at Bottom of Page:**
   - `.modal-backdrop` and `.modal-panel` in `src/styles.css#L194-L208` only define keyframe animations—not fixed viewport positioning, backdrop blur, surface styling, or flex layout.
   - `series-advanced-filters-modal.html#L1-L8` uses bare `class="modal-backdrop"` and `class="modal-panel max-w-2xl"`, causing the modal to render inline in normal document flow below the sagas list instead of as a centered fixed overlay.
3. **Catalog Advanced Filters Modal Missing Mobile Outer Margins:**
   - `catalog-advanced-filters-modal.html#L2` uses `flex items-end ... p-0 ... sm:items-center sm:p-4` and `#L11` uses `rounded-t-2xl ... sm:rounded-2xl`, leaving zero margin on the left, right, and bottom edges on mobile (`< 640px`).
4. **`/books` vs `/series` Filter Trigger Button Mismatch:**
   - `catalog-toolbar.html#L184-L185` renders `LucideFilter` (funnel) and hides the text label with `<span class="xs:inline hidden">` (`xs:` is not a default Tailwind v4 breakpoint, so the label is permanently `display: none`).
   - `series-toolbar.html#L129-L130` renders `LucideSlidersHorizontal` with an always-visible `<span>{{ ...triggerButton }}</span>` (`"Filtros"`).
5. **Import Copy in `/settings` Omits `.zip`:**
   - `src/app/core/i18n/domains/settings.i18n.ts` (`importDescription` and `importDropzoneLabel` in both `es` `#L663-L665` and `en` `#L1216-L1218`) only mentions `.json` and `.csv`, even though `.zip` bundles are supported.

---

## Atomic Task Breakdown

- [x] **[Task 21B.1: Format Alias Canonicalization, Unified Filter Trigger & `.zip` Import Copy](task-21b.1-format-unification-toolbar-and-import-copy.md)** — Canonicalize book format aliases (`E-Book`/`ebook` $\to$ `Ebook`, etc.) so `/books` filters never duplicate formats; update `CatalogToolbarComponent` to use `LucideSlidersHorizontal` + always-visible `"Filtros"` label matching `/series`; update `settings.i18n.ts` (`es`/`en`) import descriptions to include `.zip`; add unit tests.
- [x] **[Task 21B.2: Series Modal Overlay Fix, Mobile Modal Margins, E2E & `v2.7.1` Sync](task-21b.2-modal-overlay-mobile-margins-and-qa.md)** — Fix `<app-series-advanced-filters-modal>` fixed overlay + panel styling to match `<app-catalog-advanced-filters-modal>`; add responsive mobile outer margins (`p-3 sm:p-4`, `rounded-2xl`, `items-center`) to both advanced filter modals; add Vitest/Playwright E2E assertions; pass `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.7.1` and complete Tier 2 sync.
