# Phase 28B: Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting

- **Status:** In Progress (Ready for Implementation — `/grill-me` Completed)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Branch Strategy:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas` (branched from `develop`, fast-forward merged back into `develop` upon completion; `v3.3.0` release ships after Phase 28A + 28B + 28C + intermediate fixes)
- **Primary Goal:** Elevate daily reading workflows by turning custom shelves into a first-class browsable/manageable experience in `/books`, enabling annual reading goals editing across `/`, `/stats`, and `/settings?tab=catalog`, streamlining the Dashboard by removing the redundant 6-month chart, upgrading `<app-reading-streak-widget>` with an 8-tier progressive flame & encouraging messages, and expanding `/series` sorting to 10 persisted options.

---

## Locked Architectural Decisions (`/grill-me`)

1. **Custom Shelves UX in `/books` (`28B.1` + `28B.2`):**
   - Add a compact quick shelf filter chip strip below `<app-catalog-toolbar>` whenever the library has at least 1 custom shelf, supporting 1-click toggle and bidirectional `?shelf=<name>` URL sync.
   - Add a `@defer` **Manage Shelves** modal (`CustomShelvesModalComponent`) opened from the shelf strip/toolbar showing each custom shelf with cover previews (up to 3 resolved via `ResolveCoverPipe`), book count, 1-click filter, inline rename (ACID `BooksService.updateMany()` + Undo), and remove-shelf action (removes the shelf tag from affected books with Undo, never deletes books).
2. **Universal Reading Goals Editing (`28B.3`):**
   - Extract a shared, reusable goal validation/editor modal or helper (`AnnualGoalEditorModalComponent` + shared `parseGoalInteger` bounds `targetBooks: 1..1000`, `targetPages: 10..1_000_000`) used by both Dashboard (`/` — `<app-annual-goal-card>`) and Analytics (`/stats` — `<app-goal-projection-card>`).
   - Add an inline **Annual Reading Goals** card directly inside `/settings?tab=catalog` (`SettingsCatalogReadingSectionComponent`), synchronized with `ReadingStatsService.goals` / `updateGoals()`, and indexed in `SETTINGS_SEARCH_ENTRIES`.
3. **Dashboard (`/`) Cleanup & Rebalancing (`28B.4`):**
   - Remove the 6-month vertical monthly activity bar chart card and its unused helper signals/imports (`CommonModule`, `recentMonthlyPages`, `maxRecentMonthlyPages`, `recentMonthlyTotalPages`, `recentMonthlyAveragePages`) from `DashboardPage`.
   - Rebalance the remaining 4 right-column cards (Streak, Annual Goals, Quick Metrics, Status Distribution) cleanly across `320px–559px` (1 col), `560px–959px` (2×2 balanced grid), and `>= 960px` (4-col right rail) with uniform card rhythm and zero orphan gaps.
4. **Progressive Streak Flame & Motivational Messages (`28B.5`):**
   - Upgrade `<app-reading-streak-widget>` with **8 distinct visual flame tiers** based on `streakInfo().currentStreak`:
     - **Tier 0 (`0` days):** Dormant ember / gentle restart state
     - **Tier 1 (`1–3` days):** Spark (`chispa`)
     - **Tier 2 (`4–7` days):** Small flame (`llama pequeña`)
     - **Tier 3 (`8–14` days):** Growing flame (`llama viva`)
     - **Tier 4 (`15–29` days):** Tall bright flame (`llama intensa`)
     - **Tier 5 (`30–59` days):** Multi-flame bonfire (`hoguera`)
     - **Tier 6 (`60–99` days):** Radiant blaze (`hoguera radiante`)
     - **Tier 7 (`100+` days):** Eternal celestial flame (`llama eterna`)
   - Display concise, localized encouraging copy (`es`/`en`) per tier (plus a gentle "read today to keep your streak" nudge when `!hasReadToday && currentStreak > 0`).
   - Strictly honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` — zero pulse/flicker/transform motion when reduced motion is active while preserving all 8 static visual tiers.
5. **Expanded Saga Sorting & Persistence (`28B.6`):**
   - Expand `SagaSortOption` from 5 to **10 options**: `recent`, `completed-first`, `progress-desc`, `volumes-desc`, `volumes-asc`, `missing-desc`, `pages-desc`, `rating-desc`, `title-asc`, `title-desc`.
   - Persist the selected saga sort in `StorageAdapterService` (`getSagaSort()` / `setSagaSort()`, mirroring `getCatalogSort()` / `setCatalogSort()`), include it in `factoryResetAllData()`, and cover all Phase 28B flows with unit + Playwright E2E tests.

---

## Atomic Task Breakdown

- [x] **[Task 28B.1](task-28b.1-quick-shelves-filter-strip-and-deep-link.md):** Quick Custom Shelves Filter Strip & Bidirectional `?shelf=` Deep-Link (`/books`)
- [x] **[Task 28B.2](task-28b.2-custom-shelves-manager-modal.md):** `@defer` Custom Shelves Manager Modal (Cover Previews, 1-Click Filter, ACID Rename & Remove)
- [ ] **[Task 28B.3](task-28b.3-universal-reading-goals-editing.md):** Universal Reading Goals Editing (`/`, `/stats`, `/settings?tab=catalog` & `SETTINGS_SEARCH_ENTRIES`)
- [ ] **[Task 28B.4](task-28b.4-dashboard-cleanup-and-bento-rebalancing.md):** Dashboard (`/`) Cleanup (Remove 6-Month Chart) & Responsive 2×2 / Rail Bento Rebalancing
- [ ] **[Task 28B.5](task-28b.5-progressive-streak-flame-and-messages.md):** Progressive 8-Tier Streak Flame (Spark → Bonfire → Eternal), Motivational Messages & Reduced-Motion Guard
- [ ] **[Task 28B.6](task-28b.6-expanded-saga-sorting-e2e-and-tier2-sync.md):** Expanded Saga Sorting (10 Persisted Options), Phase 28B Playwright E2E Suite & Tier-2 Documentation Sync

---

## Verification Gate

- Every task `28B.1`–`28B.5`: targeted unit specs (`npm --prefix pawlum-web run test:file -- <spec>`) + `npm --prefix pawlum-web run verify:quiet` + Tier-1 checkbox sync + Conventional Commit.
- Final task `28B.6`: `npm --prefix pawlum-web run verify:quiet` + full `npm --prefix pawlum-web run test:e2e` (including `tests/e2e/phase-28b-shelves-goals-streak-sagas.spec.ts`), Tier-2 doc sync (`docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`), fast-forward merge into `develop`, push to `origin/develop`, and autonomous branch cleanup (`git branch -d` + remote delete).
