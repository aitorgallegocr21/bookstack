# Task 23F.5: Full Verification, Opt-In Benchmark Baseline, `v2.13.0` Bump & Tier-2 Sync

- **Phase:** Phase 23F (`v2.13.0`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Validate the entire application end-to-end after IndexedDB v6, Crypto v2, LRU covers, gallery optimizations, and Web Worker offloading; bump the release version to `v2.13.0`; and perform full Tier-2 documentation sync and branch hygiene.

---

## Target Files & Line Pointers

- `tests/e2e/phase-23c-regressions.spec.ts` (verify v4/v5 $\to$ v6 migration compatibility)
- `tests/perf/large-scale.perf.spec.ts` (update IndexedDB seed to v6 with secondary indexes)
- `package.json` & `package-lock.json` (bump `2.12.2` $\to$ `2.13.0`)
- `CONTEXT.md` (update IndexedDB v6, Crypto v2, `PortabilityWorkerService`, LRU cache, and line pointers)
- `docs/TASKS.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`
- `docs/tasks/phase-23/phase-23f-extreme-scale-crypto-and-idb-v6/index.md`

---

## Implementation Requirements

1. **E2E & Perf Seed Alignment:**
   - Update `tests/perf/large-scale.perf.spec.ts` to seed `bookstackDB` v6 with `by_bookId`, `by_date`, and `by_status` indexes.
   - Add or extend Playwright E2E regression assertions confirming encrypted backup round-trip succeeds with Web Worker active and zero CSP/console errors.
2. **Quality Gates:**
   - Run `npm run verify:quiet` (must pass 100%).
   - Run `npm run test:e2e` (all Playwright E2E tests pass).
   - Run opt-in `npm run test:perf` (record baseline timings in PR/commit notes); ask user before running heavy `npm run test:e2e:perf` if they prefer silent mode.
3. **Version Bump & Tier-2 Sync (`AGENTS.md` Rules 3, 5 & 10):**
   - Bump version via `npm version minor --no-git-tag-version` (`2.13.0`).
   - Mark all tasks `[x]` and `Status: Completed` in `docs/tasks/phase-23/phase-23f-extreme-scale-crypto-and-idb-v6/index.md`.
   - Move Phase 23F to `Completed Phases` in `docs/TASKS.md` and update `CONTEXT.md`, `README.md`, `README.es.md`, and `docs/DESIGN_SYSTEM.md` (if CSS containment patterns were updated).
   - Integrate into `develop` (`origin/develop`) and execute Autonomous Branch Hygiene (`AGENTS.md` Rule 5).
