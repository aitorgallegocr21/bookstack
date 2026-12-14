# Task 21.3: Sagas Advanced Filter Engine, Modal & Active Chips Bar (`/series`)

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Bring full advanced filtering parity to `/series` by expanding `SagaFilterState` and `SeriesService` with every meaningful saga attribute, adding `<app-series-advanced-filters-modal>` with smart expandable genres, and rendering a 1-click dismissible Active Filter Chips Bar in `SeriesToolbarComponent`.

---

## Target Files & Line Pointers

- `src/app/features/series/models/series.model.ts` (`L1-L68`) — Expand `SagaFilterState` and define `SagaVolumeRangeFilter`, `SagaPublicationStatusFilter`, `SagaCoverFilter`, and `DEFAULT_SAGA_FILTER_STATE`.
- `src/app/features/series/utils/series.utils.ts` — Add pure saga filter matchers (`matchesSagaPublicationStatus`, `matchesSagaVolumeRange`, `matchesSagaRating`, `matchesSagaFormat`, `matchesSagaGenres`, `matchesSagaAuthor`, `matchesSagaReadingYear`, `matchesSagaCoverFilter`).
- `src/app/features/series/services/series.service.ts` (`L43-L260`) — Expose reactive filter signals/setters, dynamic saga facet extractors (`availableSagaGenres`, `availableSagaAuthors`, `availableSagaFormats`, `availableSagaReadingYears`, `activeAdvancedFilterCount`), and update `filteredSagas` & `resetFilters()`.
- **New:** `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.{ts,html,spec.ts}`
- `src/app/features/series/components/series-toolbar/series-toolbar.{ts,html}` (`L1-L131`) — Add the Filters trigger button with active badge and the dismissible Active Filter Chips Bar.
- `src/app/features/series/pages/series-page/series-page.{ts,html}` (`L1-L122`) — Mount `<app-series-advanced-filters-modal>` and wire state.
- `src/app/core/i18n/domains/series.es.ts` & `series.en.ts` — Add bilingual i18n labels for all new saga filters, modal controls, and active chips.

---

## Functional & Architectural Requirements

1. **Expanded `SagaFilterState` (`series.model.ts`):**
   - `publicationStatus: 'all' | 'ongoing' | 'completed' | 'hiatus' | 'unset'` — Matches `saga.metadata?.publicationStatus` (`unset` matches sagas without publication status defined).
   - `volumeRange: 'all' | 'short' | 'medium' | 'epic'` — Matches `saga.totalTargetVolumes`: `short` (`<= 3`), `medium` (`4–6`), `epic` (`>= 7`).
   - `ratingFilter: 'all' | '3' | '4' | '4.5' | 'unrated'` — Matches `saga.averageRating` (`3` = `>= 6/10`, `4` = `>= 8/10`, `4.5` = `>= 9/10`, `unrated` = `averageRating === undefined`).
   - `format: string` (`'all'` or normalized format name) — Matches sagas containing at least one book in that format (reusing `matchesFormat` from catalog filter utils).
   - `genres: string[]` — Multi-select OR matching across all `book.genre` tags inside `saga.books`.
   - `author?: string` — Matches sagas whose `saga.authors` includes the selected author (case-/diacritic-insensitive).
   - `readingYear?: number` — Matches sagas with at least one book started, completed, or logged (`ReadingLog`) in that year.
   - `coverFilter: 'all' | 'complete-covers' | 'missing-covers'` — `missing-covers` matches sagas where at least one owned book lacks `coverUrl`; `complete-covers` matches sagas where all owned books have covers.
2. **Accessible `<app-series-advanced-filters-modal>`:**
   - Mirrors `<app-catalog-advanced-filters-modal>` ergonomics: `UiStateService` scroll lock, Escape close, `100dvh` safe modal scrolling, smart Top-8 expandable multi-genre selector with quick tag search, live result count in footer (`"Ver X sagas"`), and `"Limpiar todo"`.
3. **Toolbar & Active Chips Bar (`SeriesToolbarComponent`):**
   - Add a `Filtros` button next to the status chips/selector with an active count badge.
   - Display dismissible active filter chips below the toolbar row when `activeAdvancedFilterCount() > 0`.
4. **Reduced-Motion & Mobile Parity:**
   - Zero horizontal overflow at `320px–1920px`, `>= 44×44px` tap targets, and strict `prefers-reduced-motion` / `html[data-reduced-motion='reduce']` compliance.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/series/services/series.service.spec.ts`.
- Run `npm run test:file -- src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.3 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
