# Phase 25B: Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards

- **Status:** Planned (Atomic Tasks Documented)
- **Planned Branch:** `feat/phase-25b-unified-annotations-recall-widget-and-quote-cards`
- **Target Version:** `v2.16.0`
- **Primary Goal:** Build a unified, scalable Local-First reading annotations engine (`notes`, `quotes`, `bookmarks`) persisted in IndexedDB v7 (`readingAnnotations`) with automatic migration of legacy eBook CFI bookmarks and full `/reader/:id` ↔ `BookDetailModal` synchronization; surface a random Quote/Note Recall Bento widget on the Dashboard (`/`) governed via `/settings`; and add 100% local Canvas PNG Quote Card export across 4 editorial styles and 3 aspect ratios.

---

## Locked Design Decisions

1. **Unified Annotations Store (`IndexedDB` v7 `readingAnnotations`):** Persist all reading notes, favorite quotes, and bookmarks in a dedicated `readingAnnotations` IndexedDB object store (with `by_bookId` and `by_type` secondary indexes) rather than embedding them inside `Book`, keeping the catalog lightweight at 5,000+ books. Automatically migrate existing Phase 22B `book.ebook.bookmarks` entries into `readingAnnotations` (preserving `cfi`, `label`, `progressFraction`, and `createdAt`) so `/reader/:id` and `BookDetailModal` share one SSOT.
2. **Dashboard Random Recall Widget (`/` + `/settings`):** Render a compact inline Bento card on the Dashboard (`/`) displaying a random saved quote, note, or bookmark with book title, author, location (page/chapter/%), **Shuffle** action, **Open Book / Jump to Reader** shortcut, and **Export PNG Quote Card** action. Controlled by `showDashboardQuoteRecall` (default `true`) in `/settings?tab=general` and registered in `SETTINGS_SEARCH_ENTRIES` (`AGENTS.md` Rule 11).
3. **Local Canvas PNG Quote Cards (`4 Styles × 3 Ratios`):** Generate shareable Quote Card PNGs 100% locally via HTML5 Canvas (`@defer` preview modal) with **4 editorial styles** (`editorial-light`, `editorial-dark`, `cover-tint`, `warm-paper`) and **3 aspect ratios** (`1:1` Square, `4:5` Post, `9:16` Story), gracefully falling back to neutral accent tinting if `adaptiveCoverTint` is disabled or no cover exists.

---

## Atomic Task Breakdown

- [ ] **[Task 25B.1: Unified `ReadingAnnotation` Domain Model, IndexedDB v7 Store, Service & Legacy Bookmark Migration](task-25b.1-annotations-domain-idb-v7-and-bookmark-migration.md)** — Define `ReadingAnnotation` (`note` | `quote` | `bookmark`) & Zod schemas in `@domain/books/`, upgrade `StorageAdapterService` to IndexedDB v7 (`readingAnnotations` store + indexes), build `ReadingAnnotationsService`, and automatically migrate `book.ebook.bookmarks`.
- [ ] **[Task 25B.2: Annotations Portability (JSON/`.ZIP`), Cascade Delete, Factory Reset, TabSync & Data Health](task-25b.2-annotations-portability-cascade-and-data-health.md)** — Wire `readingAnnotations` into `BooksService` cascade delete, `factoryResetAllData()`, `TabSyncService`, `DataPortabilityService` (JSON/`.ZIP` + encrypted backups + rollback), `StorageQuotaInspector`, and `DataHealthService` orphan detection.
- [ ] **[Task 25B.3: Unified Notes, Quotes & Bookmarks UI in `BookDetailModal` & `/reader/:id` Sync](task-25b.3-book-detail-and-reader-unified-annotations-ui.md)** — Add a tabbed/filtered Annotations section inside `BookDetailModal` (CRUD + deep-link to `/reader/:id?cfi=...`), and wire `/reader/:id` (`ReaderPersistenceService` & `ReaderBookmarksDrawerComponent`) to read/write unified annotations directly.
- [ ] **[Task 25B.4: Dashboard Random Quote/Note Recall Bento Widget & `/settings` Toggle](task-25b.4-dashboard-random-quote-recall-widget-and-settings.md)** — Add `showDashboardQuoteRecall` preference to `AppPreferencesService` + `/settings?tab=general` + `SETTINGS_SEARCH_ENTRIES`, and build `<app-quote-recall-widget>` inline on `/` with Shuffle, Open Book / Jump to Reader, and Export Quote Card actions.
- [ ] **[Task 25B.5: Local Canvas PNG Quote Card Exporter (4 Styles × 3 Ratios) & `@defer` Preview Modal](task-25b.5-local-canvas-quote-card-png-exporter-and-preview-modal.md)** — Build pure Canvas PNG renderer (`quote-card-export.utils.ts`) supporting 4 editorial styles and 3 aspect ratios (`1:1`, `4:5`, `9:16`), plus `@defer` `<app-quote-card-preview-modal>` triggered from `BookDetailModal` and `<app-quote-recall-widget>`.
- [ ] **[Task 25B.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync](task-25b.6-e2e-regressions-verification-and-tier2-release-sync.md)** — Add Playwright E2E coverage for unified annotations CRUD, legacy bookmark migration, `/reader/:id?cfi=` jump, Dashboard Recall Widget + `/settings` toggle, Quote Card PNG modal, and `.ZIP` backup round-trip; pass `verify:quiet` + `test:e2e`; bump `v2.16.0`; sync Tier-2 docs; and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - `showDashboardQuoteRecall` persisted in `AppPreferencesService` + Zod schema, exposed in `/settings?tab=general`, indexed in `SETTINGS_SEARCH_ENTRIES`, and translated in `es` & `en`.
  - Every shuffle transition, card hover, filter chip, and modal animation MUST honor `html[data-reduced-motion='reduce']`, `@media (prefers-reduced-motion: reduce)`, and `adaptiveCoverTint`.
- **Anti-Regression Guardrails (`AGENTS.md` Section 6):**
  - Enforce explicit `.max()` bounds on every Zod string/array in `ReadingAnnotationSchema`.
  - Never call `getAll()` on binary stores; use `putMany`/`deleteMany` ACID batching for annotation migration, bulk import, and cascade deletion.
  - Wrap `<app-quote-card-preview-modal>` in `@defer` and use `<svg [lucideIcon]>` for all icons.
  - Resolve any cover image used in Quote Card rendering via `CoverBlobService` (never raw `coverUrl`).
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 25B.6 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Neon (Medium):** Tasks 25B.1, 25B.2, 25B.3
  - **Gemini 4 Hydrogen (Medium):** Tasks 25B.4, 25B.5
  - **Gemini 4 Neon (High):** Task 25B.6 (E2E regressions + Tier-2 sync)
