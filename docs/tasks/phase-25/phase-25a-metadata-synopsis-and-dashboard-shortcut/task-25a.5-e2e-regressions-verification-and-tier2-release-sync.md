# Task 25A.5: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync

- **Phase:** 25A — Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (High) — Playwright E2E coverage, full verification gate, and Tier-2 documentation sync

---

## Objective

Add comprehensive multi-viewport Playwright E2E regression tests covering all Phase 25A workflows, verify zero console/CSP/overflow regressions, bump the semantic version to `v2.15.0`, execute Tier-2 documentation sync, merge into `develop`, and execute Autonomous Branch Hygiene cleanup.

---

## Scope & Implementation Details

### 1. Playwright E2E Regressions (`tests/e2e/`)

- **Inspect & Update / Create:**
  - `tests/e2e/dashboard-flow.spec.ts`
  - `tests/e2e/books-flow.spec.ts`
  - `tests/e2e/series-flow.spec.ts`
- **Required E2E Scenarios (Desktop `1280px` & Mobile `375px`):**
  1. **Dashboard "Currently Reading" Shortcut:** Clicking the active book's cover or title on `/` opens `<app-book-detail-modal>` inline without changing the route, displays the book's details and synopsis, and closes cleanly with Escape / Close button.
  2. **Dedicated `Book.synopsis` vs Personal `notes`:** Creating/editing a book with both `synopsis` and `notes` persists both separately across reload, renders them in distinct sections of `BookDetailModal`, and preserves both across CSV/JSON export-import.
  3. **Saga Metadata Lookup (`/series`):** Mocked public provider response inside `SagaDetailModal` auto-fills saga `description` and `expectedVolumes` without overwriting personal `notes`, and gracefully blocks network requests when `offlineMode` is enabled.
  4. **Zero Horizontal Overflow & Clean Console:** Verify zero horizontal overflow at `375px` and zero CSP / form-a11y console warnings.

### 2. Quality Gates, Version Bump & Tier-2 Sync

- Run `npm run verify:quiet` and `npm run test:e2e`.
- Bump version to `2.15.0` via `npm version minor --no-git-tag-version` (`package.json` & `package-lock.json`, `AGENTS.md` Rule 10).
- Execute **Tier-2 Documentation Sync** (`AGENTS.md` Rule 3):
  - Mark Phase 25A `Completed (v2.15.0)` in `docs/tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md`.
  - Move Phase 25A to `Completed Phases` in `docs/TASKS.md` and prune it from `docs/ROADMAP.md`.
  - Update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md` (if new UI patterns were added), `README.md`, and `README.es.md`.
- Integrate branch into `develop`, push `origin/develop`, and delete the completed feature branch locally and remotely (`AGENTS.md` Rule 5).

---

## Verification & Tests

- `npm run verify:quiet` — 100% green.
- `npm run test:e2e` — 100% green.
- Commit release sync with `chore(release): bump v2.15.0 and sync Phase 25A Tier-2 docs`.
