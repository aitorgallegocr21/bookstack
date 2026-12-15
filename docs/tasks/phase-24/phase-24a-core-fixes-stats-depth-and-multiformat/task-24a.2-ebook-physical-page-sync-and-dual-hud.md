# Task 24A.2: eBook ↔ Physical Book Page Synchronization & Dual-Progress HUD

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — reader persistence & progress projection edge cases

---

## Objective

Guarantee that reading an attached eBook on a book that already has a physical `totalPages` configured always preserves the physical edition's `totalPages` ceiling, projects the eBook's reading percentage (`progressFraction: 0..1`) cleanly and proportionally onto `Book.currentPage` (`0..totalPages`), and displays both eBook progress (`%` / chapter) and projected physical page (`currentPage / totalPages`) clearly in the Reader HUD and Book Detail.

---

## Scope & Implementation Details

### 1. Audit & Harden Progress Projection Pipeline

- **Inspect & Fix:**
  - `src/app/features/reader/utils/reader-progress.utils.ts`
  - `src/app/features/reader/services/reader-persistence.service.ts`
  - `src/app/features/reader/services/reader-session-tracker.service.ts`
  - `src/app/features/reader/pages/reader-page/reader-page.ts`
  - `src/app/features/books/utils/ebook-metadata-merge.utils.ts`
  - `src/app/features/books/components/modals/ebook-attach-modal/`
- **Requirements:**
  - Verify that attaching an eBook to an existing book with `totalPages > 0` defaults to preserving the configured physical `totalPages` (never silently overwriting physical `totalPages` with virtual EPUB page counts).
  - Audit every call site where `Book.currentPage` or `ReadingLog.pagesRead` is updated from the reader: ensure `currentPage` is strictly computed via proportional projection `projectFractionToPage(fraction, latestBook.totalPages)` clamped to `[0, latestBook.totalPages]`, never raw eBook virtual page indices.
  - Ensure `sessionTracker` starts from the projected physical `currentPage` and records accurate physical-scale page deltas in daily `ReadingLog` entries when exiting or flushing the reader session.
  - Handle edge cases cleanly: books with `totalPages === 0` (fallback gracefully to `%` display without NaN/overflow), initial relocation events before user interaction, and completion threshold (`fraction >= 0.99` -> `currentPage = totalPages`, `status = 'completed'`).

### 2. Dual-Progress Display in Reader HUD & Book Detail

- **Inspect & Update:**
  - `src/app/features/reader/components/reader-hud/`
  - `src/app/features/books/components/modals/book-detail-modal/`
  - `src/app/core/i18n/es.ts` & `src/app/core/i18n/en.ts`
- **Requirements:**
  - In `ReaderHudComponent`: when `book.totalPages > 0`, display both the exact eBook progress percentage (e.g., `42%`) and the projected physical page equivalent (e.g., `~pág. 210 / 500` in Spanish, `~p. 210 / 500` in English) with a subtle accessible tooltip/label explaining the proportional sync.
  - In `BookDetailModal`: when a book has an attached eBook with `progressFraction`, show a compact eBook sync indicator alongside the physical progress bar so the user can see both at a glance.
  - Strictly respect `html[data-reduced-motion='reduce']`, `prefers-reduced-motion: reduce`, and `id`/`name` form rules (`AGENTS.md` Rule 11 & Section 6).

---

## Verification & Tests

- **Unit Regression Tests:**
  - `src/app/features/reader/utils/reader-progress.utils.spec.ts`
  - `src/app/features/reader/services/reader-persistence.service.spec.ts`
  - `src/app/features/books/utils/ebook-metadata-merge.utils.spec.ts`
  - Cover scenarios: physical `totalPages = 320` with eBook virtual length `680` at `50%` -> saves `currentPage = 160` and keeps `totalPages = 320`; `fraction = 1.0` -> `currentPage = 320`; session delta logs physical-scale pages.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/reader/services/reader-persistence.service.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 24A.2 `[x]` in `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` and commit with `fix(reader): preserve physical totalPages with proportional eBook projection and dual HUD`.
