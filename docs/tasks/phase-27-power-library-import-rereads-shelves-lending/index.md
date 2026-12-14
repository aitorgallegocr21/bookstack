# Phase 27: Power-User Library Management — Goodreads/StoryGraph Import, Reread History, Bulk Edit, Custom Shelves & Lending Tracker

- **Status:** Planned (Roadmapped — run brief `/grill-me` check before implementation if product priorities evolve)
- **Planned Branch:** `feat/phase-27-power-library-management`
- **Primary Objective:** Unlock power-user personal library management with 1-click Goodreads/StoryGraph/Calibre CSV migration, full reread history without overwriting original completion dates, catalog multi-select bulk editing, custom user-defined shelves, and a physical book lending tracker—all 100% Local-First with full `.ZIP`/JSON backup parity.

---

## Atomic Task Breakdown

- [ ] **[Task 27.1: Goodreads, StoryGraph & Calibre CSV Import Presets](task-27.1-goodreads-storygraph-calibre-csv-import.md)** — Auto-detect Goodreads, StoryGraph, and Calibre CSV export headers in `csv-catalog.utils.ts`, normalize ISBN/rating/status/bookshelves/read-dates, and display detected source preset badges in `/settings` import preview.
- [ ] **[Task 27.2: Multi-Read / Reread History & Analytics Integration](task-27.2-reread-history-and-analytics-integration.md)** — Add optional `Book.readHistory?: BookReadSession[]` (preserving original `startDate`/`finishDate` while recording multiple read-throughs), add _"Start Reread"_ flow in `BookDetailModal`, and reflect rereads accurately in `ReadingStatsService` & `/stats` annual/all-time counts.
- [ ] **[Task 27.3: Catalog Multi-Select & Bulk Edit Mode (`/books`)](task-27.3-catalog-multi-select-and-bulk-edit.md)** — Add Selection Mode toggle + floating Bulk Action Bar in `/books` (mobile & desktop responsive) supporting batch status change, genre/tag append, saga assignment, shelf assignment, and bulk delete with ACID `updateMany`/Undo safety.
- [ ] **[Task 27.4: Custom Shelves & Physical Book Lending Tracker](task-27.4-custom-shelves-and-lending-tracker.md)** — Add `Book.shelves?: string[]` and `Book.loan?: BookLoanInfo` (`borrower`, `lentDate`, `notes`) with Zod validation, catalog/advanced-filter integration (_"Lent out"_ quick filter & shelf filter), subtle card/detail badges, and 1-click _"Mark as returned"_ flow.
- [ ] **[Task 27.5: Backup/ZIP Parity, Multi-Viewport E2E Regressions & Tier-2 Sync](task-27.5-portability-e2e-regressions-and-release-sync.md)** — Guarantee 100% lossless JSON/CSV/`.ZIP` round-trip for `readHistory`, `shelves`, and `loan`; add multi-viewport Playwright E2E coverage; run `npm run verify:quiet` + `npm run test:e2e`; bump semantic version; execute Tier-2 sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Evaluate whether lending badges or bulk-selection toolbar need `/settings` visibility preferences; ensure all floating bulk-bar and modal transitions strictly honor `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 27.5 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 27.1, 27.3, 27.4 $\to$ Gemini 4 Hydrogen (Medium); Tasks 27.2 & 27.5 $\to$ Gemini 4 Neon (Medium/High).
