# Task 27C.5: Analytics Header Unified 4-Option Period Control, Action Buttons Polish, Multi-Viewport E2E & `v3.2.0` Release Sync

## Objective

Modernize the `/stats` header (`AnalyticsHeaderComponent`) by upgrading the period selector into a crisp, high-contrast 4-option segmented bar that integrates Specific Year as the 4th option (powered by `<app-ui-select>`), rebalance the _Reading Card_ and _Customize_ action buttons for optimal space usage across desktop and mobile, lock in multi-viewport E2E regressions for all of Phase 27C, and execute the final **`v3.2.0`** Tier-2 documentation sync.

---

## Target Files & Line Pointers

- `src/app/features/analytics/components/layout/analytics-header/analytics-header.html` _(L1–L196: segmented period control, integrated 4th Year option, action buttons bar)_
- `src/app/features/analytics/components/layout/analytics-header/analytics-header.ts` _(wire `<app-ui-select>` for the 4th Year segment)_
- `src/app/features/analytics/components/layout/analytics-header/analytics-header.spec.ts`
- `tests/e2e/phase-27c-spatial-ui-and-select.spec.ts` _(new `375px` & `1280px` Playwright regression suite)_
- `docs/tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md`
- `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`

---

## Implementation Plan

1. **Modern 4-Option Segmented Period Control (`analytics-header.html`):**
   - Redesign the period container (`rounded-2xl border border-subtle bg-surface-subtle/80 p-1.5 shadow-inner/20`) so all period options feel cohesive and modern:
     - **Active state:** Clear high-contrast pill (`bg-accent text-white shadow-sm` or `bg-surface-elevated text-ink ring-1 ring-accent-border shadow-sm` with an accent indicator) so the selected option is unmistakable at a glance in both Light and Dark themes.
     - **Inactive hover state:** Distinct tactile surface fill (`hover:bg-surface/80 hover:text-ink`) instead of a barely noticeable text-only color change.
     - **4th Unified Option — Specific Year:** Integrate the year picker directly inside the same segmented bar as the 4th segment (when `availableYears().length > 1`), using `<app-ui-select variant="segment">` displaying the selected year (e.g., `2025 ▾`) with the exact same active/inactive segment styling as the other three options—removing the detached `"Año:"` label + native dropdown next to/below the bar.
2. **Spatial Rebalancing of Header & Action Buttons:**
   - Structure the `/stats` header into a crisp 2-zone layout on desktop:
     - Top/Left: Editorial title + subtitle alongside a clean, unified right-aligned action cluster (`Reading Card` + `Customize / Done`) with consistent height (`min-h-[40px]` desktop / `min-h-[44px]` mobile), refined icon+label rhythm, and subtle tonal contrast so `Reading Card` and `Customize` never wrap awkwardly.
     - Period bar positioned cleanly in a dedicated, full-clarity control row (or balanced opposite the actions when space allows) so neither the 4-option period bar nor the action buttons ever crowd each other from `320px` through `1440px+`.
   - Honor `html[data-reduced-motion='reduce']` on all hover/active transitions.
3. **Multi-Viewport Playwright E2E Suite (`tests/e2e/phase-27c-spatial-ui-and-select.spec.ts`):**
   - **`UiSelectComponent` (`1280px` & `375px`):** Open custom select in `/books` toolbar & `/settings`, verify custom themed listbox opens (no native `<select>`), navigate with `ArrowDown`/`Enter`, dismiss with `Escape` and outside click, verify zero horizontal overflow.
   - **`BookDetailModal` (`375px` & `1280px`):** Verify mobile cover & title sit side-by-side (equal/overlapping Y bounds, no empty gap), and desktop renders the wide 2-column layout (`max-w-5xl`).
   - **`BookCreateModal` / `BookEditModal` (`1280px`):** Verify wide desktop modal width and zero overflow on `375px` mobile.
   - **`/settings?tab=data` (`1280px` & `375px`):** Verify 2-row Export/Import layout (Import below Export), symmetric icon on Include Preferences toggle, and External Migration buttons render with zero overflow.
   - **`/stats` (`1280px` & `375px`):** Verify all 4 period options live inside the unified segmented bar, switching Specific Year via `<app-ui-select>` updates the active segment & KPIs, and _Reading Card_ / _Customize_ align cleanly with zero horizontal overflow.
4. **Full Quality Gate & Final `v3.2.0` Tier-2 Release Sync:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Keep `package.json` / `package-lock.json` at **`3.2.0`** (Phase 27A + 27B + 27C ship together as `v3.2.0`).
   - Mark Phase 27B and Phase 27C `Completed` in `docs/TASKS.md`, prune them from `docs/ROADMAP.md`, update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`, integrate into `develop`, push `origin/develop`, and clean up completed feature branches (`AGENTS.md` Rule 5).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/analytics/components/layout/analytics-header/analytics-header.spec.ts`
- Run `npm run verify:quiet`
- Run `npm run test:e2e`
- Execute final `v3.2.0` Tier-2 documentation sync and semantic commit (`feat(ui): complete Phase 27C analytics header polish, E2E regressions and v3.2.0 sync`).
