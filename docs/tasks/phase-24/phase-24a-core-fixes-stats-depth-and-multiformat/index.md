# Phase 24A: Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books

- **Status:** Planned (Pending `/grill-me` alignment before atomic task breakdown)
- **Planned Branch:** `feat/phase-24a-core-fixes-stats-depth-and-multiformat`
- **Primary Goal:** Resolve high-priority tracking, reader, responsive layout, and analytics accuracy bugs; deepen `/stats` interactive drill-downs and book/saga navigation shortcuts; and evolve book ownership from a single format to multi-format support (e.g., Physical + eBook + Audiobook simultaneously).

---

## Captured Scope & Known Root Causes

### 1. Dashboard Annual Pages Hybrid Calculation Fix (`/`)

- **Reported Symptom:** With 24 completed books in the current year, the Dashboard annual goal card displays only ~400 pages (apparently counting only manually logged reading sessions).
- **Root Cause Verified:** `ReadingStatsService.stats().annualProgress.pagesRead` (`src/app/domain/books/services/reading-stats.service.ts`) currently sums only `log.pagesRead` from `ReadingLog` records in the current year, ignoring completed books and direct `currentPage` updates that lack explicit session logs (unlike `/stats`, which uses the hybrid engine).
- **Target Fix:** Align `annualProgress.pagesRead` with the hybrid page calculation (explicit session logs + inferred/direct pages from books read or completed in the current year without double-counting), and unify the **annual completed books** counter between Home (`/`) and Analytics (`/stats`) under a single shared source-of-truth helper so both pages never diverge. Add dedicated unit + E2E regression tests.

### 2. eBook Reader Progress ↔ Physical Book Page Synchronization (`/reader/:id`)

- **Reported Symptom:** When reading an attached eBook for a book that already has a physical `totalPages` configured, automatic progress saving can mismatch or misalign eBook virtual pages against the physical book's page limit.
- **Target Fix:**
  - Audit the full progress persistence pipeline (`reader-persistence.service.ts`, `reader-progress.utils.ts`, `ebook-attach-modal`, and `reader-hud`).
  - Guarantee that `Book.totalPages` preserves the configured physical edition page count (when chosen) while `ebook.progressFraction` maps cleanly and proportionally onto `Book.currentPage` (`0..totalPages`) without ever overflowing or overwriting physical limits.
  - Clarify dual progress in the Reader HUD and Book Detail (e.g., showing exact eBook percentage / chapter progress alongside projected physical page `currentPage / totalPages`), with deterministic unit & E2E regressions.

### 3. Tablet / Medium Viewport Theme Toggle Overflow Fix

- **Reported Symptom:** At intermediate tablet widths (between mobile and full desktop breakpoints), the Light/Dark theme toggle icon overflows or clips outside the navigation shell (`SidebarComponent` / dock).
- **Target Fix:** Inspect and fix flex/grid spacing, min-width/shrink rules, and responsive breakpoints in `src/app/core/components/sidebar/` across `768px–1024px` (all 4 dock edges: left, right, top, bottom), and add a Playwright E2E bounding-box regression test at tablet widths.

### 4. Multi-Format Book Ownership (`formats[]`)

- **Requested Capability:** Allow a single book to belong to **multiple formats simultaneously** (e.g., Physical + eBook + Audiobook at the same time) instead of forcing a single mutually exclusive format.
- **Target Scope:**
  - Extend `Book` domain model and Zod schemas with backward-compatible multi-format support (migrating legacy single `format` cleanly with zero data loss).
  - Update Book Create/Edit modals (`<app-book-form-fields>`) with accessible multi-select format pills, and automatically include `ebook` when attaching a local eBook file if desired.
  - Update `/books` format filters, card badges, `/stats` Format Distribution widget, and JSON/CSV/`.ZIP` export/import round-trips.

### 5. Analytics Accuracy Audit & Bug Fixes (`/stats`)

- **Reported Symptoms:**
  - **Longest book (`longestBook`):** Displays an unread (`to-read`) book instead of a read/completed book (`analytics-records.utils.ts` currently iterates `allBooks` without filtering `status === 'completed'`, unlike `shortestCompletedBook`).
  - **Highest-rated work (`highestRatedBook`):** Displays only a single book even when multiple books are tied at the top rating (e.g., several `10/10` books).
  - **Highest-rated books ranking (`topRatedBooks`):** Missing several highly rated / `10/10` books (audit active period scoping, status filtering, and deterministic tie-breaking).
- **Target Fix:**
  - Restrict `longestBook`, `oldestPublicationBook`, and other Hall of Fame records to read/completed books by default (and evaluate a clean `Completed / All library` scope toggle where appropriate so unread `to-read` books never pollute reading achievements).
  - Support tie-aware display for `highestRatedBook` (e.g., showing tie count `+N` with expandable drill-down to view all tied top-rated books).
  - Audit **every** `/stats` widget and calculation utility (`analytics-kpi.utils.ts`, `analytics-records.utils.ts`, `analytics-rankings.utils.ts`, etc.) for status, period, and tie-breaking bugs, adding regression tests for each defect found.

### 6. Analytics Deep Drill-Downs & Direct Book/Saga Shortcuts (`/stats`)

- **Requested Capabilities:**
  - Enrich expandable/drill-down modals across `/stats` with per-item metrics instead of plain book lists—for example, selecting a day in the **Daily Activity Heatmap** should display **pages read per book on that specific day** (plus reading time / estimated badge when applicable), not just the book titles.
  - Add consistent, accessible direct click-through shortcuts to **Book Detail** (`/books?bookId=...` or modal) and **Saga Detail** (`/series`) across all relevant `/stats` widgets, Hall of Fame records, rankings, and drill-down rows.

---

## Open Design Questions (For `/grill-me`)

- Exact UI treatment for tied records in Hall of Fame (`+N tied` badge opening drill-down vs. inline list).
- Whether `Book.formats` replaces or coexists with a primary `format` field for CSV export compatibility and Format Distribution counting (e.g., counting each format owned vs. primary format).
- Exact visual presentation of eBook vs. physical page projection in `/reader/:id` HUD and Book Detail when both exist.
- Which additional `/stats` widgets (e.g., Authors, Genres, Publication Eras, Velocity bars, Saga Analytics) should gain richer drill-down breakdowns and direct saga/book links.
