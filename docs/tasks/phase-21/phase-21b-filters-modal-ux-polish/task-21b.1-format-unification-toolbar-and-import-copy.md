# Task 21B.1: Format Alias Canonicalization, Unified Filter Trigger & `.zip` Import Copy

- **Phase:** [Phase 21B: Filters Modal Layout, Format Unification, Mobile Margins & Import Copy Polish](index.md)
- **Status:** Completed
- **Goal:** Unify `Ebook` / `E-Book` format options in `/books` filters, standardize the filter trigger button across `/books` and `/series` (`SlidersHorizontal` icon + visible `"Filtros"` text), and update `/settings` import copy (`es` + `en`) to mention `.zip`.

---

## Target Files & Line Pointers

- `src/app/features/books/utils/book-form.utils.ts#L48-L54` & `src/app/features/books/services/catalog-filter.service.ts` — Extract/share canonical format alias mapping (`canonicalizeBookFormat`) so `E-Book`, `e-book`, `ebook`, `Digital` collapse into `'Ebook'`, `'physical'`/`'fisico'` into `'Físico'`, and `'audiobook'` into `'Audiolibro'`, while preserving unknown custom formats.
- `src/app/features/books/pages/books-page/books-page.ts#L156-L164` — Deduplicate `availableFormats()` using `canonicalizeBookFormat(book.format)` so `/books` filters show a single unified `Ebook` chip.
- `src/app/features/books/components/catalog-toolbar/catalog-toolbar.ts#L5,#L72` & `catalog-toolbar.html#L184-L185` — Replace `LucideFilter` with `LucideSlidersHorizontal` and replace `<span class="xs:inline hidden">` with `<span>{{ i18n.t().catalog.filterButton }}</span>` so `"Filtros"` is visible on both mobile and desktop, matching `SeriesToolbarComponent`.
- `src/app/core/i18n/domains/settings.i18n.ts#L663-L665,#L1216-L1218` — Update `importDescription` and `importDropzoneLabel` in `ES_SETTINGS` and `EN_SETTINGS` to explicitly mention `.zip` alongside `.json` and `.csv`.
- Unit/component specs: `book-form.utils.spec.ts`, `catalog-toolbar.spec.ts`, `books-page.spec.ts` (or `catalog-filter.service.spec.ts`).

---

## Acceptance Criteria

1. When books in IndexedDB contain `format: 'E-Book'`, `'ebook'`, and `'Ebook'`, `/books` `availableFormats()` and the Advanced Filters modal display only one unified `'Ebook'` option, and selecting it matches all of those books.
2. `/books` filter button displays the `SlidersHorizontal` icon (same as `/series`) and the visible `"Filtros"` / `"Filters"` label on both mobile (`320px`/`375px`) and desktop (`1280px`) with zero horizontal overflow.
3. `/settings?tab=data` import section clearly mentions `.zip`, `.json`, and `.csv` in both Spanish and English.
4. `npm run verify:quiet` passes.
