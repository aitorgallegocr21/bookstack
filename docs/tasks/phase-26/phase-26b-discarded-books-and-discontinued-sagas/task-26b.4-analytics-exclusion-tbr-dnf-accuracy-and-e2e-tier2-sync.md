# Task 26B.4: Analytics/Dashboard Exclusion, E2E Regressions, Quality Gates & Tier-2 Release Sync

- **Phase:** 26B — Discarded / Vetoed Books & Discontinued Sagas
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (High) — analytics accuracy, Playwright E2E coverage, verification gate, and Tier-2 release sync

---

## Objective

Ensure `discarded` books and `dropped` sagas are cleanly excluded from active TBR/backlog ETA, DNF abandonment metrics, and rankings across `/stats` and `/`; add full desktop & mobile Playwright E2E coverage for Phase 26B; pass all quality gates; bump `v3.1.0` for the combined Phase 26A + Phase 26B release; complete Tier-2 documentation sync; and clean up the branch.

---

## Scope & Implementation Details

### 1. Analytics (`/stats`) & Dashboard (`/`) Exclusion Accuracy

- **Inspect & Edit:**
  - `src/app/features/books/services/reading-stats.service.ts`
  - `src/app/features/analytics/services/analytics.service.ts`
  - `src/app/features/analytics/utils/analytics-kpi.utils.ts`
  - `src/app/features/analytics/utils/analytics-distributions.utils.ts`
  - `src/app/features/analytics/utils/analytics-metrics.utils.ts`
  - `src/app/features/analytics/utils/analytics-records.utils.ts`
  - `src/app/features/analytics/utils/analytics-drilldown.utils.ts`
  - `src/app/features/books/services/command-palette-data.service.ts` (verify `discarded` books remain searchable or labeled cleanly without breaking quick jump)
- **Requirements:**
  - Exclude `status === 'discarded'` books from:
    - TBR / Pending count and Backlog Clear-Time ETA forecast.
    - DNF / Abandonment rate calculations (a discarded book was never started, so it MUST NOT inflate DNF rate).
    - Hall of Fame, Personal Records, Top Longest Books, Top Rated Books, and Genre/Format active library composition (preventing vetoed/unread books from skewing reading taste profiles).
    - Active Saga Analytics completion/gap pressure (exclude `dropped` sagas from "in-progress / pending sagas" pressure while preserving any books already completed in those sagas).
  - Verify Dashboard (`/`) "Currently Reading", Annual Goals, and Recent Activity remain unaffected by `discarded` books.

### 2. Multi-Viewport Playwright E2E Regression Suite (`tests/e2e/`)

- **Create / Edit:**
  - `tests/e2e/phase-26b-discarded-books-and-discontinued-sagas.spec.ts`
- **Required E2E Scenarios (Desktop + `375px` Mobile):**
  1. **Discard & Isolate in `/books`:** Mark an unstarted book as `Discarded` with a reason, verify it disappears from the `"All"` view and appears under the `"Discarded"` chip with incremented counter, then click **Reconsider** inside `BookDetailModal` and verify it returns to `"Want to Read"` (`pending`) and `"All"`.
  2. **Duplicate Veto Guard:** With a `Discarded` book in IndexedDB, open the Add Book modal, enter matching title/author or ISBN, and verify the discarded duplicate warning banner appears with the saved reason and **Reconsider & open** action.
  3. **Discontinue & Resume Saga Cascade (`/series`):** Seed a saga with 1 `completed`, 1 `abandoned`, and 2 `pending` books. Click **Discontinue saga** with the default-checked cascade box, assert the saga moves to `"Discontinued"`, the 2 `pending` books become `discarded` (hidden from `/books` `"All"`), and the `completed` + `abandoned` books remain untouched. Click **Resume saga** with cascade restore enabled and verify the 2 books return to `pending`.
  4. **Analytics Isolation (`/stats`) & Backup Round-Trip:** Verify `discarded` books do not count toward TBR backlog ETA or DNF abandonment stats, and verify JSON/`.ZIP` export + import preserves `discarded`, `discardReason`, and `userStatus: 'dropped'`.

### 3. Full Quality Gates & Tier-2 Release Sync

- Run `npm run verify:quiet` (100% pass).
- Run `npm run test:e2e` (100% pass).
- Bump semantic version in `package.json` & `package-lock.json` via `npm version minor --no-git-tag-version` (`3.0.0` → `3.1.0`) for the combined Phase 26A + Phase 26B release.
- Perform Tier-2 documentation sync (`AGENTS.md` Rule 3):
  - Mark `docs/tasks/phase-26/phase-26b-discarded-books-and-discontinued-sagas/index.md` as `Completed (v3.1.0)` with all tasks `[x]`.
  - Move Phase 26B to `Completed Phases` in `docs/TASKS.md` and prune Phase 26B from `docs/ROADMAP.md`.
  - Update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
- Merge `feat/phase-26b-discarded-books-and-discontinued-sagas` into `develop`, push `origin/develop`, and execute Autonomous Branch Hygiene (`AGENTS.md` Rule 5).

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/features/analytics/utils/analytics-metrics.utils.spec.ts` & `analytics-distributions.utils.spec.ts`: Regression tests confirming `discarded` books are excluded from TBR ETA, DNF rate, and rankings.
- **Verification Gate:**
  - `npm run verify:quiet`
  - `npm run test:e2e`
- **Commit:** `chore(release): bump v3.1.0 and sync Phase 26B Tier-2 docs`
