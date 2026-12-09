# Task 21.2: Books Advanced Filters Modal, Smart Genres & Active Chips Bar (`/books`)

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Replace the cramped inline secondary filter drawer in `/books` with a dedicated, accessible `<app-catalog-advanced-filters-modal>` featuring smart expandable genres (top 8 + quick search + `"Show all"`), paired with a 1-click dismissible Active Filter Chips Bar directly below `CatalogToolbarComponent`.

---

## Target Files & Line Pointers

- **New:** `src/app/features/books/components/catalog-advanced-filters-modal/catalog-advanced-filters-modal.{ts,html,spec.ts}`
- `src/app/features/books/components/catalog-toolbar/catalog-toolbar.ts` (`L1-L160`) & `catalog-toolbar.html` (`L170-L350`) — Replace inline drawer with modal trigger button (showing `activeSecondaryCount` badge) and render the Active Filter Chips Bar.
- `src/app/features/books/pages/books-page/books-page.ts` (`L1-L140`) & `books-page.html` — Wire modal open/close state (`@defer` or conditional modal) and pass facet signals from `CatalogFilterService`.
- `src/app/core/i18n/domains/books.es.ts` & `books.en.ts` (and `i18n.types.ts` if needed) — Add complete bilingual labels for all new filter sections, options, smart genre search/expand controls, and active chip aria-labels.

---

## Functional & Architectural Requirements

1. **Accessible `<app-catalog-advanced-filters-modal>`:**
   - Standalone `OnPush` component using BookStack's `.modal-backdrop`, `.modal-panel`, `.no-scrollbar`, and `.modal-scroll-area` primitives.
   - Implements `UiStateService.acquireScrollLock()` / `releaseScrollLock()` (cleaned up in `ngOnDestroy`), `host: { '(document:keydown.escape)': 'close()' }`, programmatic initial focus via `viewChild()`, `100dvh` safe max-height, and `>= 44×44px` touch targets.
   - **Draft vs. Live Apply:** Apply changes reactively (live result count shown in the sticky footer button, e.g., `"Ver 14 libros"` / `"Show 14 books"`) alongside a `"Limpiar todo"` / `"Clear all"` action.
   - **Organized Filter Sections:**
     1. **Format** (`Todos`, `Físico`, `Ebook`, `Audiolibro` / custom formats) & **Minimum Rating** (`Cualquiera`, `3★+`, `4★+`, `4.5★+`, `5★`).
     2. **Genres / Tags (Smart Expandable):**
        - Shows the **top 8 most-used genres** (with book count badges) by default.
        - Includes a compact inline tag search input (`Buscar género...`) when `genreFrequencyList().length > 8`.
        - Includes a `"Ver todos (N)"` / `"Mostrar menos"` button that expands/collapses the full list smoothly (always keeping currently selected genres visible even when collapsed).
        - Supports multi-select chip toggling.
     3. **Saga Membership:** Segmented toggle (`Todos` / `En saga` / `Independientes`) + optional specific saga `<select>` when `sagaScope !== 'standalone'` and sagas exist.
     4. **Cover & Data Completeness:**
        - Cover filter chips: `Todas`, `Con portada`, `Sin portada` (1-click access to find books needing manual covers).
        - Data completeness `<select>` or chips: `Todos`, `Sin ISBN`, `Sin editorial`, `Sin año`, `Sin páginas`, `Sin valoración`, `Con notas`.
     5. **Publication Year & Reading Year:**
        - Publication year range (`Desde` / `Hasta` numeric inputs with clean placeholders derived from library min/max).
        - Reading year `<select>` populated from `availableReadingYears()`.
     6. **Page Length & Publisher:**
        - Quick page length preset chips (`< 200`, `200–400`, `400–600`, `600+`) synced with custom `Min` / `Max` page inputs.
        - Publisher `<select>` populated from `availablePublishers()` (with book counts).
2. **Active Filter Chips Bar (`CatalogToolbarComponent`):**
   - Rendered below the toolbar row whenever `activeSecondaryCount() > 0`.
   - Each active criterion renders as a compact pill (`Sin portada ×`, `Año lectura: 2026 ×`, `Género: Fantasía ×`, `Editorial: Minotauro ×`, etc.) with `min-h-[36px]` (or `44px` hit target on mobile) and an explicit `aria-label` to remove that single filter in 1 click.
3. **Reduced-Motion & Mobile Parity (`AGENTS.md` Rules 7 & 11):**
   - Zero horizontal overflow down to `320px`.
   - Only discrete CSS transitions (`transition-colors`), strictly honoring `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/books/components/catalog-advanced-filters-modal/catalog-advanced-filters-modal.spec.ts`.
- Run `npm run test:file -- src/app/features/books/components/catalog-toolbar/catalog-toolbar.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.2 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
