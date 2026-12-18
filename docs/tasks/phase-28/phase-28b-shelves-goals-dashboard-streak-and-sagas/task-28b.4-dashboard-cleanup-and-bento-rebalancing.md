# Task 28B.4: Dashboard (`/`) Cleanup (Remove 6-Month Chart) & Responsive Bento Rebalancing

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas`
- **Estimated Scope:** Small, atomic (3–4 files)

---

## 1. Objective

Remove the redundant 6-month vertical monthly activity bar chart widget from the Dashboard (`/`) — since comprehensive activity heatmaps and reading velocity charts live in `/stats` — clean up its dead signals/imports (including legacy `CommonModule`), and rebalance the remaining 4 right-column Bento cards cleanly across mobile, tablet, and desktop viewports.

---

## 2. Target Files & Line Pointers

- `src/app/features/dashboard/pages/dashboard-page/dashboard-page.html` (`L56-217`: right sidebar column & `L140-215`: Compact 6-Month Activity Bar Chart)
- `src/app/features/dashboard/pages/dashboard-page/dashboard-page.ts` (`L1-48`: imports — remove unused `CommonModule`, `formatLocalizedMonth`, `formatShortMonth`, and `RouterLink` if unused; remove `recentMonthlyPages`, `maxRecentMonthlyPages`, `recentMonthlyTotalPages`, `recentMonthlyAveragePages`, `formatMonth`, `formatShortMonth` methods)
- `src/app/features/dashboard/pages/dashboard-page/dashboard-page.spec.ts` (update/add assertions verifying the 6-month monthly activity widget is removed while Quick Metrics, Status Distribution, Streak, and Annual Goals render cleanly)
- `src/app/core/i18n/domains/dashboard.i18n.ts` (check if any removed keys are unused elsewhere; keep `viewFullAnalytics` if adding a clean shortcut link to `/stats` on Quick Metrics or Status Distribution, or prune genuinely orphaned keys carefully after verifying no other references)
- `tests/e2e/dashboard-flow.spec.ts` (check if any E2E assertion expects the removed 6-month monthly activity widget on `/` and update cleanly)

---

## 3. Implementation Requirements

1. **Remove 6-Month Activity Bar Chart from `DashboardPage`:**
   - Delete the `<article>` block (`L140-215`) in `dashboard-page.html`.
   - Delete dead computed signals & helper methods in `dashboard-page.ts` (`recentMonthlyPages`, `maxRecentMonthlyPages`, `recentMonthlyTotalPages`, `recentMonthlyAveragePages`, `formatMonth`, `formatShortMonth`).
   - Remove `CommonModule` from `DashboardPage` imports (enforcing `AGENTS.md` Section 6 guardrail: never import `CommonModule` in standalone components).
2. **Rebalance Remaining Right-Column Bento Cards:**
   - The right column now holds exactly **4 symmetrical cards**:
     1. `<app-reading-streak-widget>`
     2. `<app-annual-goal-card>`
     3. Quick Metrics Summary Card (optionally include a subtle `routerLink="/stats"` header link `"Ver estadísticas →"` / `"View analytics →"` so users keep 1-click access to `/stats` from the Dashboard summary!)
     4. Status Distribution Card
   - Verify the container-aware grid (`grid grid-cols-1 gap-6 @[560px]:grid-cols-2 @[960px]:col-span-4 @[960px]:grid-cols-1 @[960px]:content-start`):
     - At `< 560px` (mobile): 1-column stack with consistent `gap-6`.
     - At `560px–959px` (tablet / narrow desktop): clean, symmetric **2×2 Bento grid** with `h-full` matched heights (zero awkward full-width orphan 5th card!).
     - At `>= 960px` (desktop): balanced 4-card vertical rail aligned with the left column (`col-span-8` / `col-span-4`).
3. **Settings & Reduced-Motion Governance (`AGENTS.md` Rule 11):**
   - No `/settings` toggle needed; removal simplifies the Dashboard surface.
   - Preserve discrete `transition-colors` and zero `transition-all`.

---

## 4. Verification & Tests

- Update `dashboard-page.spec.ts` to verify:
  - The 6-month monthly activity widget is no longer rendered on `/`.
  - Streak, Annual Goals, Quick Metrics, Status Distribution, Hero, and Recent Activity render cleanly.
- Run:
  - `npm --prefix pawlum-web run test:file -- src/app/features/dashboard/pages/dashboard-page/dashboard-page.spec.ts`
  - `npm --prefix pawlum-web run verify:quiet`
- Tier-1 Doc Sync: Check `[x]` for Task `28B.4` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md` and commit with `refactor(dashboard): remove redundant 6-month chart and rebalance 2x2 bento grid`.
