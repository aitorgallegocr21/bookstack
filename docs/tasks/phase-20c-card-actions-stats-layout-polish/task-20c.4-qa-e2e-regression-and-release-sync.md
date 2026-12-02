# Task 20C.4: Multi-Viewport E2E Regression Suite, `v2.6.2` Version Bump & Tier 2 Sync

## Objective

Lock in automated Playwright E2E regression tests covering all 3 fixes (4-sided card button bounds across mobile & desktop, desktop Format Distribution label legibility, and balanced desktop Bento grid), verify all quality gates, bump the application version to `2.6.2`, complete Tier 2 documentation sync, merge into `develop`, and clean up the branch.

---

## Target Files & Line Pointers

- `tests/e2e/overflow.spec.ts` (L203–L242) — Upgrade card quick-action bounds test from right-only mobile check to full 4-sided (`left`, `right`, `top`, `bottom`) check across mobile and desktop widths (`320`, `375`, `768`, `1024`, `1280`, `1440`)
- `tests/e2e/analytics-flow.spec.ts` — Add desktop (`1280×800` & `1440×900`) regression tests for:
  - Format Distribution labels (`Físico`, `Ebook`, etc.) fully visible without truncation (`scrollWidth <= clientWidth + 1`)
  - Default `editorial` Bento layout rendering `goal-projection` and `library-composition` with `data-widget-span="full"` and pairing `genre-distribution` + `top-authors` on the same row
- `package.json` & `package-lock.json` — Bump version `2.6.1` $\to$ `2.6.2` (`npm version patch --no-git-tag-version`)
- `docs/TASKS.md` — Move Phase 20C to `Completed Phases`
- `docs/tasks/phase-20c-card-actions-stats-layout-polish/index.md` — Mark `Status: Completed` and check all `[x]` boxes
- `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md` — Tier 2 documentation sync

---

## Implementation Plan

1. **Upgrade `tests/e2e/overflow.spec.ts`:**
   - Extend the `/books` card quick-actions test to inspect both `detailed` and `grid` modes across `[320, 375, 768, 1024, 1280, 1440]` widths.
   - Assert for every button inside `[data-testid="detailed-card-quick-actions"]` and `[data-testid="grid-card-quick-actions"]`:
     - `btnRect.left >= cardRect.left - 1`
     - `btnRect.right <= cardRect.right + 1`
     - `btnRect.top >= cardRect.top - 1`
     - `btnRect.bottom <= cardRect.bottom + 1`
2. **Add Desktop Stats Layout Regressions in `tests/e2e/analytics-flow.spec.ts`:**
   - Verify at `1280×800` and `1440×900` that:
     - `app-analytics-widget-shell[data-widget-id="goal-projection"]` and `[data-widget-id="library-composition"]` have `data-widget-span="full"`.
     - `genre-distribution` and `top-authors` sit on the same horizontal row (`Math.abs(genreRect.top - authorsRect.top) < 2`) and share matching rendered heights (`Math.abs(genreRect.height - authorsRect.height) <= 2`).
     - Every format legend label in `[data-testid^="format-legend-item-"]` has `scrollWidth <= clientWidth + 1` (zero ellipsis truncation) in both `full` and `compact` spans.
3. **Full Verification Gate:**
   - Run `npm run verify:quiet` (must pass all 5 gates with 0 errors).
   - Run `npm run test:e2e` (must pass 100% of Playwright specs).
4. **Tier 2 Sync & Autonomous Branch Hygiene (`AGENTS.md` Rules 3, 5, 10):**
   - Run `npm version patch --no-git-tag-version` (`2.6.1` $\to$ `2.6.2`).
   - Update `docs/TASKS.md`, `docs/tasks/phase-20c-card-actions-stats-layout-polish/index.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
   - Commit, merge/fast-forward into `develop`, push `origin/develop`, and delete `fix/phase-20c-card-actions-stats-layout-polish` locally and on `origin`.

---

## Acceptance Criteria

- [ ] `npm run verify:quiet` passes 5/5 gates.
- [ ] `npm run test:e2e` passes 100% including the new 4-sided card bounds and desktop `/stats` regressions.
- [ ] Version bumped to `2.6.2` in `package.json` and `package-lock.json`.
- [ ] Tier 2 docs synced, merged into `develop`, pushed to `origin/develop`, and feature branch deleted.
