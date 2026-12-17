# Phase 27B: Power-User Library Management — Reread History, Bulk Edit, Custom Shelves & Lending Tracker

- **Status:** Completed (Part of final **`v3.2.0`** release alongside Phase 27A — held on feature branch for remaining `v3.2.0` additions)
- **Target Release:** `v3.2.0` (Phase 27A + Phase 27B ship together as `v3.2.0`)
- **Planned Branch:** `feat/phase-27b-rereads-bulk-edit-shelves-lending`
- **Primary Objective:** Unlock power-user personal library workflows with multi-read `readHistory` (preserving original completion dates across years with full analytics parity), `/books` multi-select bulk editing with ACID IndexedDB batching, free-form custom shelves, and a lightweight physical book lending tracker with 1-click return—all 100% Local-First with full JSON, CSV, and `.ZIP` backup parity.

---

## Atomic Task Breakdown

- [x] **[Task 27B.1: Multi-Read / Reread History & Analytics Integration](task-27b.1-reread-history-and-analytics-integration.md)** — Add optional `Book.readHistory?: BookReadSession[]` in `@domain/books`, add 1-click _"Start Reread"_ flow + past-reads timeline in `BookDetailModal`, and reflect rereads accurately in `ReadingStatsService` & `/stats` annual/period KPIs without double-counting unique titles.
- [x] **[Task 27B.2: Catalog Multi-Select & Bulk Edit Mode (`/books`)](task-27b.2-catalog-multi-select-and-bulk-edit.md)** — Add Selection Mode toggle + floating Bulk Action Bar in `/books` (mobile & desktop responsive) supporting batch status change, genre/tag append, saga assignment, shelf assignment, and bulk delete with ACID `updateMany`/`removeMany` + Undo safety.
- [x] **[Task 27B.3: Custom Shelves & Physical Book Lending Tracker](task-27b.3-custom-shelves-and-lending-tracker.md)** — Add `Book.shelves?: string[]` and `Book.loan?: BookLoanInfo` (`borrower`, `lentDate`, `notes`) with Zod validation, catalog/advanced-filter integration (_"Currently lent"_ quick filter & shelf filter), subtle card/detail badges, and 1-click _"Mark as returned"_ flow.
- [x] **[Task 27B.4: Backup/ZIP Portability Parity, Multi-Viewport E2E Regressions & Phase 27B Release Sync](task-27b.4-portability-e2e-regressions-and-release-sync.md)** — Guarantee 100% lossless JSON, native CSV, Goodreads CSV, and `.ZIP` round-trip for `readHistory`, `shelves`, and `loan`; add `tests/e2e/phase-27b-power-library.spec.ts` (`375px` & `1280px`); bump semantic version; and execute Tier-2 documentation sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Evaluate whether lending badges or bulk-selection toolbar need `/settings` visibility preferences; ensure all floating bulk-bar and modal transitions strictly honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
  - Never use `transition-all` or `@lucide/angular` component classes; register any new icons in `src/app/core/icons/lucide-icons.ts`.
  - Every `<input>`, `<select>`, and `<textarea>` MUST declare explicit `id` and `name`.
- **Clean Architecture & IndexedDB ACID (`AGENTS.md` Section 6):**
  - Keep `BookReadSession` and `BookLoanInfo` inside `@domain/books/` with zero imports from `@features/*`.
  - Bulk edits and bulk deletes MUST execute via single-transaction `updateMany`/`removeMany` helpers with cascade cleanup (logs, covers, eBooks, annotations) and Undo support.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 27B.4 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 27B.2 & 27B.3 $\to$ Gemini 4 Hydrogen (Medium); Tasks 27B.1 & 27B.4 $\to$ Gemini 4 Neon (Medium/High).
