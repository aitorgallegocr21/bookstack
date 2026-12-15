# Task 24A.4: Analytics Accuracy Audit, Hall of Fame Scope Toggle & Tie Handling (`/stats`)

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — analytics engine audit & regression coverage

---

## Objective

Fix all verified `/stats` accuracy defects—ensuring unread (`pending` / `to-read`) books never pollute reading achievements by default, supporting ties cleanly with clickable `+N tied` badges, resolving omitted highly-rated (`10/10`) books in Top Rated rankings, and auditing every `/stats` calculation utility for status, period, and tie-breaking bugs.

---

## Scope & Implementation Details

### 1. Hall of Fame Scope (`Completed` Default + Optional `All library` Toggle) & Tie Awareness

- **Inspect & Update:**
  - `src/app/features/analytics/models/analytics.model.ts`
  - `src/app/features/analytics/utils/analytics-records.utils.ts`
  - `src/app/features/analytics/services/analytics.service.ts`
  - `src/app/features/analytics/components/widgets/hall-of-fame-widget/` (or equivalent widget)
  - `src/app/core/i18n/es.ts` & `src/app/core/i18n/en.ts`
- **Requirements:**
  - Add a Hall of Fame scope parameter (`'completed' | 'all'`, defaulting to `'completed'`).
  - Under `'completed'` (default), `longestBook`, `shortestCompletedBook`, `oldestPublicationBook`, and `highestRatedBook` strictly evaluate `book.status === 'completed'` (never unread `pending`/`to-read` books).
  - Under `'all'`, evaluate across the full library (for users who want to inspect the longest or oldest book they own regardless of status).
  - Expose a compact, accessible segmented toggle (`Completados` / `Toda la biblioteca` | `Completed` / `All library`) in the Hall of Fame widget header, honoring `reducedMotion`.
  - Extend record models (`BookRatingRecord`, `BookPagesRecord`, `BookPublicationRecord`) with `tiedCount: number` and `tiedBookIds: string[]` (deterministic tie ordering by rating/pages/title).
  - When `tiedCount > 1`, display a clickable `+N empatados` / `+N tied` badge on the Hall of Fame card that opens the drill-down modal listing all tied books.

### 2. Top Rated Books (`topRatedBooks`) & Full `/stats` Widget Audit

- **Inspect & Fix:**
  - `src/app/features/analytics/utils/analytics-records.utils.ts` (`computeTopRatedBooks`, `computeTopLongestBooks`)
  - `src/app/features/analytics/components/widgets/top-books-ranking-widget/` (or equivalent)
  - `src/app/features/analytics/utils/analytics-kpi.utils.ts`
  - `src/app/features/analytics/utils/analytics-distributions.utils.ts`
  - `src/app/features/analytics/utils/analytics-metrics.utils.ts`
  - `src/app/features/analytics/utils/analytics-period.utils.ts`
- **Requirements:**
  - Diagnose and fix why highly rated / `10/10` books were missing from `topRatedBooks`:
    - Verify period scoping (`dataset.periodBooks` vs. rated books read in the selected period or all-time) and clearly label the active scope.
    - Never silently truncate tied `10/10` books without indicating overflow: show a clear `"Ver todos (N)"` / `"View all (N)"` button when more rated books exist than the compact card displays, opening the full sorted drill-down list.
  - Audit every remaining `/stats` calculation utility (KPIs, Ratings Distribution, Genre/Author rankings, Publication Eras, Length Buckets, Backlog/Publishers, Saga Analytics, Highlights) for status leaks (`pending` counted as read), off-by-one year boundaries, or non-deterministic ties, and fix any issues discovered.

---

## Verification & Tests

- **Unit Regression Tests:**
  - `analytics-records.utils.spec.ts` (or `analytics.service.spec.ts`):
    - Unread 1,200-page `pending` book MUST NOT win `longestBook` or `oldestPublicationBook` under default `'completed'` scope, and MUST appear when toggled to `'all'`.
    - Multiple `10/10` books populate `highestRatedBook.tiedCount` and `tiedBookIds` deterministically.
    - `computeTopRatedBooks` includes all rated books matching the active scope with deterministic ordering and zero silent drops.
- **Verification Gate:**
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 24A.4 `[x]` in `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` and commit with `fix(analytics): scope hall of fame to completed books by default, support ties, and fix top-rated rankings`.
