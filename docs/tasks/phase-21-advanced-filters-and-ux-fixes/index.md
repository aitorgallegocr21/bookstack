# Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Round-Trip Portability & Dashboard/Enrichment UX Fixes (`v2.7.0`)

- **Status:** In Progress (Planned 2026-12)
- **Target Version:** `2.7.0` (Minor release on top of `v2.6.2`)
- **Active Branch:** `feature/phase-21-advanced-filters-and-ux-fixes`
- **Primary Objective:** Expand `/books` and `/series` with comprehensive multi-dimensional filtering inside dedicated, accessible Advanced Filter Modals paired with smart expandable genres (top 8 + quick search + show all) and 1-click removable active filter chips, guarantee 100% lossless `.ZIP` backup export/import round-trip fidelity, add direct book navigation from `/settings` enrichment reports, and fix targeted Dashboard UX issues.

---

## Key Architectural Decisions (User-Aligned)

1. **Modal + Active Filter Chips Pattern (`/books` & `/series`):**
   - Replace cramped inline filter drawers with dedicated, accessible **Advanced Filter Modals** (`<app-catalog-advanced-filters-modal>` and `<app-series-advanced-filters-modal>`), honoring `UiStateService` reference-counted scroll lock, `Escape` dismissal, `100dvh` safe scrolling, and `>= 44×44px` touch ergonomics.
   - Surface all active secondary filters as a horizontal, wrapping **Active Filter Chips Bar** directly below each toolbar so users can see active criteria at a glance and remove any single filter in 1 click (or reset all) without reopening the modal.
2. **Smart Expandable Multi-Genre / Tag Selector:**
   - Never dump all tags unbounded into the toolbar. Inside the filter modals, display the **top 8 most-used genres/tags** sorted by frequency (with live counts), an inline mini-search input for instant tag lookup, a `"Show all (N)"` / `"Show less"` toggle, and multi-select chip toggling (while keeping `/books?genre=` URL deep-linking backwards-compatible).
3. **Full `.ZIP` Round-Trip Fidelity:**
   - Ensure any `.ZIP` bundle exported by BookStack (`backup.json` + `catalog.csv` + `covers/*`) can be re-imported with zero data loss across `books`, binary covers, `readingLogs`, `seriesMetadata`, `readingGoals`, `preferences`, and `confirmSuppressions`—including user-repacked ZIPs with nested root folders and resilient handling of missing cover files.
4. **Retiring the Unused `+10` Quick-Increment Button & Setting:**
   - Remove the `+10 páginas` quick-increment button from `CurrentlyReadingHeroComponent` on `/` and remove its now-unused `quickPageStep` selector from `/settings?tab=catalog` and `SETTINGS_SEARCH_ENTRIES`, while preserving `quickPageStep` in `AppPreferencesSchema` for backwards-compatible backup imports.

---

## Atomic Task Breakdown

- [x] **[Task 21.1: Books Catalog Advanced Filter Engine & Facet Extractors](task-21.1-books-advanced-filter-engine.md)** — Expand `CatalogFilterCriteria` and `CatalogFilterService` with multi-genre, publication year range, reading year (books + logs), publisher, page count presets/range, saga scope (`all`/`in-saga`/`standalone` + specific saga), cover presence (`has-cover`/`missing-cover`), and metadata completeness filters + facet extractors & unit tests.
- [x] **[Task 21.2: Books Advanced Filters Modal, Smart Genres & Active Chips Bar (`/books`)](task-21.2-books-advanced-filters-modal-ui.md)** — Build `<app-catalog-advanced-filters-modal>` with smart top-8 expandable multi-genre selector + tag search, update `CatalogToolbarComponent` with trigger badge + dismissible Active Filter Chips Bar, add `es`/`en` i18n keys, and write Vitest component tests.
- [x] **[Task 21.3: Sagas Advanced Filter Engine, Modal & Active Chips Bar (`/series`)](task-21.3-series-advanced-filters.md)** — Expand `SagaFilterState` and `SeriesService` with publication status, volume tiers, rating/unrated, format, smart multi-genre, author, reading year, and missing-covers filters; build `<app-series-advanced-filters-modal>` and Active Filter Chips Bar in `SeriesToolbarComponent` with full `es`/`en` i18n and tests.
- [ ] **[Task 21.4: Full `.ZIP` Backup Export/Import Round-Trip Parity & Preview Hardening (`/settings`)](task-21.4-zip-backup-full-roundtrip-parity.md)** — Harden `DataPortabilityService`, `BackupPreferencesSchema`, and `DataPortabilitySectionComponent` so exported `.ZIP` bundles restore 100% of data (`books`, `covers/*`, `readingLogs`, `seriesMetadata`, `readingGoals`, `preferences`, `confirmSuppressions`), handle nested ZIP directories & missing covers safely, and surface full preview counters.
- [ ] **[Task 21.5: Enrichment Report Direct Book Navigation & Updated Books Tracking (`/settings`)](task-21.5-enrichment-report-book-links.md)** — Track `updatedItems` alongside `skippedItems` in `CoverEnrichmentService` and render accessible `[routerLink]="['/books']" [queryParams]="{ bookId }"` links across updated books, skipped books, and visual assistant not-found lists in `CoverEnrichmentSectionComponent`.
- [ ] **[Task 21.6: Dashboard Annual Page Goal Input Fix & `+10` Button Removal (`/`, `/settings`)](task-21.6-dashboard-goal-fix-and-quick-step-removal.md)** — Fix the annual page goal reset bug in `AnnualGoalCardComponent` (raw string input signals, locale thousands-separator parsing `5.000` $\to$ `5000`, remove broken `step="50"`), remove `+10 páginas` from `CurrentlyReadingHeroComponent`, and retire the unused `quickPageStep` UI control from `/settings?tab=catalog`.
- [ ] **[Task 21.7: Multi-Viewport Playwright E2E Suite, `v2.7.0` Bump & Tier 2 Sync](task-21.7-qa-e2e-regression-and-release-sync.md)** — Add Playwright E2E tests covering `/books` & `/series` advanced filter modals + active chips, `.ZIP` round-trip, enrichment book navigation, and Dashboard goal/hero updates; pass `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.7.0`; execute Tier 2 doc sync and merge into `develop`.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - New filter modals use BookStack's existing `.modal-backdrop` / `.modal-panel` classes and discrete `transition-colors`, honoring `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
  - Removing the `+10` button explicitly retires the unused `quickPageStep` UI control in `/settings?tab=catalog` (keeping Zod schema backwards-compatibility).
  - No new external network calls are introduced (100% `offlineMode` compliant).
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; UI/routing tasks and Task 21.7 must pass `npm run test:e2e`.
