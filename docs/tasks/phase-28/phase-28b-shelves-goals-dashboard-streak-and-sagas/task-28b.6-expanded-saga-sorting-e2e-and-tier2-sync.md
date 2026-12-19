# Task 28B.6: Expanded Saga Sorting (10 Persisted Options), Phase 28B Playwright E2E Suite & Tier-2 Documentation Sync

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas`
- **Estimated Scope:** Medium, final phase-closing task (code + E2E + Tier-2 sync + merge to `develop`)

---

## 1. Objective

Expand `/series` sorting from 5 to **10 persisted `SagaSortOption` choices**, add comprehensive Playwright E2E coverage for all Phase 28B deliverables (`tests/e2e/phase-28b-shelves-goals-streak-sagas.spec.ts`), execute the full verification gate (`verify:quiet` + `test:e2e`), perform the Tier-2 documentation sync, merge `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas` into `develop`, and delete the completed feature branch.

---

## 2. Target Files & Line Pointers

- `src/app/domain/series/models/series.model.ts` (`L19-20`: `SagaSortOption`, plus export `SAGA_SORT_OPTIONS` & `isSagaSortOption()` runtime guard)
- `src/app/domain/series/utils/series.utils.ts` (`sortSagas()` comparator implementation)
- `src/app/core/services/storage-adapter.service.ts` (add `getSagaSort()` / `setSagaSort()` mirroring `getCatalogSort()` / `setCatalogSort()`, plus include the key in `factoryResetAllData()`)
- `src/app/domain/series/services/series.service.ts` (`L71`: initialize `sortOption` from `this.storage.getSagaSort()` and persist in `setSortOption()` — keep `resetFilters()` respecting default or resetting cleanly as designed)
- `src/app/features/series/components/series-toolbar/series-toolbar.ts` (`L48-54`: `SAGA_SORT_OPTIONS` & localized `sortSelectOptions()`)
- `src/app/core/i18n/domains/series.i18n.ts` (`es`/`en` labels for all 10 saga sort options)
- `tests/e2e/phase-28b-shelves-goals-streak-sagas.spec.ts` _(new Playwright E2E spec)_
- Tier-2 Sync targets: `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md`, `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md` (Note: `v3.3.0` version bump in `package.json` is deferred until Phase 28C per `docs/ROADMAP.md`).

---

## 3. Implementation Requirements

1. **Expand `SagaSortOption` to 10 Options (`series.model.ts` & `series.utils.ts`):**
   - Union & ordered array:
     1. `'recent'` (Recent activity — default)
     2. `'completed-first'` (Completed sagas first: `statusCategory === 'completed'` → `progressPercent` desc → `lastActivityAt` desc → title A–Z)
     3. `'progress-desc'` (Highest progress first)
     4. `'volumes-desc'` (Most volumes first: `totalTargetVolumes` desc → `ownedCount` desc → title A–Z)
     5. `'volumes-asc'` (Fewest volumes first: `totalTargetVolumes` asc → `ownedCount` asc → title A–Z)
     6. `'missing-desc'` (Most missing volumes / gaps first: `missingVolumes.length` desc → `totalTargetVolumes` desc → title A–Z)
     7. `'pages-desc'` (Most total pages first: `totalPages` desc → `ownedCount` desc → title A–Z)
     8. `'rating-desc'` (Highest average rating first)
     9. `'title-asc'` (Title A–Z using memoized `getLocaleCollator`)
     10. `'title-desc'` (Title Z–A using memoized `getLocaleCollator`)
   - **Performance Guardrail (`AGENTS.md` Section 6):** Instantiate `getLocaleCollator(locale, { sensitivity: 'base' })` **once** before `.sort()`, never inside the comparator callback.
2. **Persist Saga Sort (`StorageAdapterService` & `SeriesService`):**
   - Store under `localStorage` key `'bookstack_saga_sort'` (validated via `isSagaSortOption()`, fallback `'recent'`), mirroring `getCatalogSort()` / `setCatalogSort()`.
   - Include `'bookstack_saga_sort'` in `StorageAdapterService.factoryResetAllData()` (`AGENTS.md` Section 6 guardrail).
   - `SeriesService.sortOption` initializes from `this.storage.getSagaSort()` and `setSortOption(sort)` calls `this.storage.setSagaSort(sort)`.
3. **Playwright E2E Suite (`tests/e2e/phase-28b-shelves-goals-streak-sagas.spec.ts`):**
   - Cover all 5 Phase 28B workstreams across Desktop (`1280×800`) and Mobile (`375×812`, zero horizontal overflow):
     1. `/books` quick custom shelves strip filtering, `?shelf=` deep-link reload persistence, and `@defer` Custom Shelves Manager Modal (1-click filter, rename, and remove shelf without deleting books).
     2. Universal Annual Goals editing from `/settings?tab=catalog` (and via Settings search `"metas"`), `/stats` (`GoalProjectionCard`), and `/` (`AnnualGoalCard`), verifying live cross-route sync.
     3. Dashboard (`/`) verifies the 6-month monthly activity widget is gone, Bento cards have zero overflow on `375px` & `1280px`, and `<app-reading-streak-widget>` displays the progressive flame tier (`data-streak-tier`) + encouraging message (and respects `reducedMotion`).
     4. `/series` selects new sort options (e.g., `completed-first`, `volumes-asc`, `missing-desc`, `title-desc`), verifies card ordering, and confirms sort persistence across page reload.
4. **Tier-2 Documentation Sync & Autonomous Branch Hygiene (`AGENTS.md` Rules 3 & 5):**
   - Mark Task `28B.6` `[x]` and Phase 28B `Status: Completed` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md`.
   - Update `docs/TASKS.md` (move Phase 28B to Completed Phases; set Phase 28C as Active Phase pending `/grill-me`), prune Phase 28B from `docs/ROADMAP.md`, and update `CONTEXT.md` with new components/utils (`CatalogShelvesStripComponent`, `CustomShelvesModalComponent`, `AnnualGoalEditorModalComponent`, `streak-tier.utils.ts`, `phase-28b-shelves-goals-streak-sagas.spec.ts`).
   - Do **NOT** bump `package.json` to `3.3.0` yet (deferred until Phase 28C completes).
   - Fast-forward merge `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas` into `develop`, push `origin/develop`, and delete the completed feature branch locally (`git branch -d`) and remotely (`git push origin --delete`).

---

## 4. Verification & Tests

- Unit tests in `series.utils.spec.ts`, `series.service.spec.ts`, `series-toolbar.spec.ts`, and `storage-adapter.service.spec.ts`:
  - All 10 `sortSagas()` comparators produce deterministic ordering.
  - `getSagaSort()` / `setSagaSort()` persist valid values, fallback to `'recent'` on invalid strings, and clear on `factoryResetAllData()`.
- Full Gates:
  - `npm --prefix pawlum-web run verify:quiet`
  - `npm --prefix pawlum-web run test:e2e`
- Commit with `feat(series): expand persisted saga sorting to 10 options and complete phase 28B`.
