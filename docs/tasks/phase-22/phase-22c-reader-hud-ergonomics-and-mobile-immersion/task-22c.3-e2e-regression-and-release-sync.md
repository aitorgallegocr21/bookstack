# Task 22C.3: Multi-Viewport Playwright E2E Regressions, `v2.9.1` Bump & Tier 2 Sync

- **Phase:** [Phase 22C: Reader HUD Ergonomics, Tap-Zone Coordinate Fix & Mobile Immersion](index.md)
- **Status:** Pending (Depends on [Task 22C.2](task-22c.2-visual-hud-toggle-mobile-parity-and-hints.md))
- **Estimated Scope:** Playwright E2E regression tests (`375px` mobile + `1280px` desktop), full QA gate, `v2.9.1` semantic version bump, Tier 2 documentation sync, and branch merge/cleanup.

---

## 1. Objective

Lock in all Phase 22C fixes with automated multi-viewport Playwright E2E regression tests, verify zero warnings/overflow across the app, bump the release version to `2.9.1`, and perform the Tier 2 documentation sync and branch cleanup per `AGENTS.md`.

---

## 2. Targeted Files

- `tests/e2e/ebook-reader.spec.ts`
- `package.json` & `package-lock.json` (`2.9.0` $\to$ `2.9.1`)
- `docs/TASKS.md`
- `docs/ROADMAP.md`
- `docs/tasks/phase-22c-reader-hud-ergonomics-and-mobile-immersion/index.md`
- `CONTEXT.md`
- `docs/DESIGN_SYSTEM.md`
- `README.md` & `README.es.md`

---

## 3. Implementation & QA Checklist

### 3.1 Playwright E2E Regression Suite (`tests/e2e/ebook-reader.spec.ts`)

Add dedicated assertions covering both **mobile (`375x812`)** and **desktop (`1280x800`)** viewports:

1. **Center-Tap HUD Toggle Across Pages:**
   - Open an EPUB in `/reader/:id`, advance at least 1–2 pages, then tap/click the exact visual center of `#viewportHost`.
   - Assert the HUD toggles visibility **without** changing the current page/progress fraction.
2. **Visual Hide/Show HUD Buttons & Hairline Progress:**
   - Click `reader-hide-hud-btn` $\to$ assert `reader-hud-top` / `reader-hud-bottom` collapse, `reader-show-hud-btn` becomes visible, and `reader-minimal-progress-bar` is rendered.
   - Click `reader-show-hud-btn` $\to$ assert HUD reopens cleanly.
3. **Mobile Bookmarks Parity & Zero Overflow (`375px`):**
   - Assert `reader-bookmarks-btn` is visible and clickable at `375px`, opens the bookmarks drawer, and `document.documentElement.scrollWidth <= window.innerWidth`.
4. **Auto-Hide HUD Preference:**
   - With `autoHideHud` enabled (default), turning a page via Next or edge-tap automatically collapses the HUD.
   - Disable `autoHideHud` in Appearance panel (or `/settings?tab=catalog`) $\to$ turning a page keeps the HUD visible.
5. **One-Time Tap-Zone Hint:**
   - On a fresh storage context, assert `reader-tap-hint` appears, dismisses on interaction, and does not reappear after reloading `/reader/:id`.

### 3.2 Release & Tier 2 Documentation Sync

1. Run `npm run verify:quiet` and `npm run test:e2e` — both must pass 100%.
2. Bump patch version: `npm version patch --no-git-tag-version` (`2.9.0` $\to$ `2.9.1`).
3. Execute **Tier 2 Sync (`AGENTS.md` Rule 3):**
   - Mark all tasks `[x]` and Phase 22C `Status: Completed` in `docs/tasks/phase-22c-reader-hud-ergonomics-and-mobile-immersion/index.md`.
   - Move Phase 22C to `Completed Phases` in `docs/TASKS.md` and prune Phase 22C from `docs/ROADMAP.md`.
   - Update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
4. Commit, merge/fast-forward into `develop`, push `origin/develop`, and execute Autonomous Completed-Branch Cleanup (`AGENTS.md` Rule 5).
