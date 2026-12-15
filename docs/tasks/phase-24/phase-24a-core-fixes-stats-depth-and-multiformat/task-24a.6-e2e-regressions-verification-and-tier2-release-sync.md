# Task 24A.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (High) — Playwright E2E regression suite + Tier-2 documentation & release sync

---

## Objective

Lock in end-to-end browser regression coverage for every fix and capability introduced in Phase 24A, pass all unit/build/E2E verification gates, bump the semantic version, complete the Tier-2 Documentation Sync, integrate into `develop` (`origin/develop`), and execute Autonomous Branch Hygiene cleanup.

---

## Scope & Implementation Details

### 1. Playwright E2E Regression Coverage (`tests/e2e/`)

- Add or extend E2E specs verifying:
  1. **Tablet Theme Toggle Bounds (`768px`, `820px`, `1024px`):** Verify the Light/Dark theme toggle button bounding box stays strictly inside the viewport (`x >= 0`, `right <= viewportWidth`, `y >= 0`, `bottom <= viewportHeight`) across dock positions with zero horizontal page overflow.
  2. **Dashboard (`/`) ↔ `/stats` Annual Pages Parity:** Seed completed books without manual logs + partial logged sessions, verify Dashboard annual pages matches `/stats` current-year hybrid pages.
  3. **Multi-Format Book Flow:** Create/edit a book with `Physical` + `eBook` formats simultaneously, verify `/books` format filter matches both, and verify `/stats` Format Distribution counts both formats.
  4. **Analytics Accuracy, Enriched Heatmap Drill-Down & Shortcuts:**
     - Verify an unread `pending` long book does not appear as `longestBook` by default, and appears when switching Hall of Fame to `All library`.
     - Verify multiple `10/10` books show the `+N tied` badge and open the drill-down modal with all tied books.
     - Click an active day in the Daily Activity Heatmap and verify per-book pages read are displayed inside the modal.
     - Click a direct Book shortcut and a direct Saga shortcut from `/stats` and verify navigation to Book Detail and Saga Detail.

### 2. Full Verification Gates

- Run `npm run verify:quiet` (must pass `check`, `lint`, `format`, `test`, and production `build` with zero errors).
- Run `npm run test:e2e` (all Playwright E2E specs must pass).
- Evaluate whether any anti-regression guardrail from Phase 24A warrants a 1-line addition to `AGENTS.md` Section 6 (`AGENTS.md` Rule 12).

### 3. Tier-2 Documentation Sync, Version Bump & Branch Hygiene (`AGENTS.md` Rules 3, 5, 10)

- Bump semantic version in `package.json` and `package-lock.json` via `npm version minor --no-git-tag-version`.
- Mark `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` as `Status: Completed` with all tasks `[x]`.
- Move Phase 24A to `Completed Phases` in `docs/TASKS.md` and prune Phase 24A from `docs/ROADMAP.md`.
- Update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md` (if new UI patterns/pills were added), `README.md`, and `README.es.md`.
- Merge `feat/phase-24a-core-fixes-stats-depth-and-multiformat` into `develop`, push `origin/develop`, and autonomously delete the completed feature branch locally (`git branch -d`) and remotely (`git push origin --delete`).
