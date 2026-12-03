# Task 21.7: Multi-Viewport Playwright E2E Suite, `v2.7.0` Bump & Tier 2 Sync

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Verify every Phase 21 capability end-to-end across mobile (`375×812`) and desktop (`1280×800`) viewports, run all quality gates, bump BookStack to `v2.7.0`, complete Tier 2 documentation synchronization, merge into `develop`, and execute Autonomous Branch Hygiene cleanup.

---

## Target Files & Line Pointers

- `tests/e2e/catalog-flow.spec.ts` — Add E2E scenarios for `/books` Advanced Filters modal, smart genre expansion (`Top 8` + search + `Show all`), `Sin portada` filter, publication/reading year & publisher filters, and 1-click active filter chip removal.
- `tests/e2e/series-flow.spec.ts` — Add E2E scenarios for `/series` Advanced Filters modal (publication status, volume tiers, missing covers, genres) and active filter chips.
- `tests/e2e/settings-flow.spec.ts` — Add E2E scenarios for full `.ZIP` export $\to$ import round-trip parity, enrichment report direct navigation to `/books?bookId=`, and verifying `quick-page-step` is no longer shown in `/settings?tab=catalog`.
- `tests/e2e/dashboard-flow.spec.ts` — Add E2E regression verifying updating annual page goal to `5.000` / `8000` persists accurately (never resets to `10`) and verifying `quick-page-increment-btn` is absent on `/`.
- `package.json` & `package-lock.json` — Bump semantic version to `2.7.0` (`npm version 2.7.0 --no-git-tag-version`).
- Tier 2 Sync docs: `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md`, `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`.

---

## Acceptance & Release Checklist

1. **Playwright E2E Verification:**
   - All new and existing E2E specs pass with zero console errors and zero horizontal overflow down to `320px–375px`.
2. **Full Quality Gates:**
   - `npm run verify:quiet` passes (`check`, `lint`, `format`, `test`, `build`).
   - `npm run test:e2e` passes 100%.
3. **Version Bump & Tier 2 Documentation Sync (`AGENTS.md` Rules 3 & 10):**
   - Bump `package.json` & `package-lock.json` to `2.7.0`.
   - Mark all Phase 21 checkboxes `[x]` and `Status: Completed` in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md`.
   - Move Phase 21 into `Completed Phases` in `docs/TASKS.md` and update `docs/ROADMAP.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
4. **Integration & Branch Hygiene (`AGENTS.md` Rule 5):**
   - Merge `feature/phase-21-advanced-filters-and-ux-fixes` into `develop`, push `origin/develop`, and delete the completed feature branch locally and on GitHub once verified.
