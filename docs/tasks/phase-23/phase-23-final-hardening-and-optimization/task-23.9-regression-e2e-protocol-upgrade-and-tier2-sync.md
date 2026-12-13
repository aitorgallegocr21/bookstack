# Task 23.9: Regression E2E Suite, Full Verification, Version Bump (`v2.10.0`) & Tier-2 Documentation Sync

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 8 (Regression E2E Coverage, Verification & Tier-2 Milestone Sync)
- **Status:** Completed

---

## Objective

Lock in every Phase 23 security, DevTools, performance, and Rule 11 improvement with Playwright E2E regression tests, confirm zero console/CSP errors across routes and viewports, bump BookStack to `v2.10.0`, execute full Tier-2 documentation synchronization, and perform Autonomous Branch Hygiene cleanup.

---

## Detailed Requirements

### 1. Playwright E2E Regression Tests (`tests/e2e/`)

Add/update Playwright E2E coverage (without duplicating existing flows):

- **Zero Console/CSP Violation Boot & Route Sweep:** Verify navigating across `/`, `/books`, `/series`, `/stats`, `/settings`, `/about`, and `/reader/:id` (with `sample-book.epub`) emits **0** CSP `securitypolicyviolation` events, **0** `pageerror` exceptions, and **0** Chromium `sandbox` escape console errors/warnings.
- **DevTools Form A11y Assertion:** Assert that visible form inputs across key routes/modals carry non-empty `id` or `name` attributes.
- **`/about` Transparency & Parity Check:** Verify `/about` renders version `2.10.0`, all 5 external metadata providers, `foliate-js` attribution, `.ZIP`/AES-GCM encrypted backups, and eBook reader description in both `es` and `en`.
- **Rule 11 Preferences & Settings Search E2E:**
  - Verify `reducedMotion` sets `html[data-reduced-motion='reduce']` and neutralizes animations/hover transforms.
  - Verify `adaptiveCoverTint` toggles `[data-book-tint-active='true']` on Book cards, Saga Bento cards, and BookDetailModal.
  - Verify `offlineMode` blocks external lookup & cover enrichment requests cleanly.
  - Verify Settings Search finds newly indexed controls (`tint`, `wikidata`, `cache`, `calibre`) and scrolls to them cleanly after `@defer` tab hydration.
- Run full `npm run test:e2e` across all viewports (375px mobile + 1280px desktop) and confirm 100% pass rate.

### 2. Final Verification Gate & Version Bump (`AGENTS.md` Rules 6 & 10)

- Run `npm version minor --no-git-tag-version` (`2.9.2` $\to$ `2.10.0`) updating `package.json` and `package-lock.json`.
- Run `npm run verify:quiet` and confirm:
  - `check`, `lint`, `format`, `test`, and `build` all pass with **0 warnings** and tightened initial bundle budget passing.
- Run `npm run test:e2e` and confirm 100% pass rate.

### 3. Tier-2 Documentation Sync (`AGENTS.md` Rule 3)

Perform the complete milestone synchronization in one clean batch:

1. Mark `docs/tasks/phase-23-final-hardening-and-optimization/index.md` as `Status: Completed` with all checkboxes `[x]`.
2. Update `CONTEXT.md`:
   - Refresh Section 2 ADRs (Zod `jitless` + tree-shaking, pure Lucide SVG data registry, lazy secondary i18n locale, IndexedDB v4 `ebookMetadata` store, eBook XHTML sanitizer + `<meta CSP>`, ZIP decompression bounds, PWA raster icons).
   - Refresh **every** file/directory entry and exact `wc -l` line pointer in Section 3 Semantic Source Map.
3. Update `docs/TASKS.md`: move Phase 23 to `Completed Phases` and set `Active Phase` ready for Phase 24.
4. Prune completed Phase 23 from `docs/ROADMAP.md` (keeping `ROADMAP.md` strictly for upcoming Phases 24–26).
5. Update `docs/DESIGN_SYSTEM.md` (if CSS tokens, reduced-motion rules, or adaptive tint contracts changed).
6. Update `README.md` and `README.es.md` (version `v2.10.0`, halved initial bundle, security/PWA/IndexedDB v4 highlights).
7. Verify `git fetch --all --prune` and execute Autonomous Branch Hygiene (`AGENTS.md` Rule 5) once merged into `develop` and pushed to `origin/develop`.

---

## Target Files & Line Pointers

- `tests/e2e/*.spec.ts` (update existing specs or add `tests/e2e/hardening-regressions.spec.ts`)
- `package.json`, `package-lock.json`
- `docs/tasks/phase-23-final-hardening-and-optimization/index.md`
- `CONTEXT.md` (`L1-173`)
- `docs/TASKS.md`, `docs/ROADMAP.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`

---

## Acceptance Criteria & Verification

- `npm run verify:quiet` passes with 0 warnings.
- `npm run test:e2e` passes 100% with 0 console/CSP errors.
- `package.json` and `package-lock.json` are at `2.10.0`.
- All Tier-2 documentation files are synchronized and pass `npm run format`.
- Working tree is clean and integrated into `develop` (`origin/develop`).
