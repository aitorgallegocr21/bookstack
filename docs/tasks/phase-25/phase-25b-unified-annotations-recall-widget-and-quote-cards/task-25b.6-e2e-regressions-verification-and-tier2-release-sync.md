# Task 25B.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (High) — Playwright E2E suite, performance check, full verification gate, and Tier-2 release sync

---

## Objective

Add comprehensive multi-viewport Playwright E2E regression tests covering all Phase 25B workflows (unified annotations CRUD, `/reader/:id` bidirectional bookmark/quote sync & `?cfi=` deep-link, Dashboard Random Recall Widget + `/settings` toggle, Quote Card PNG preview modal, and `.ZIP` backup round-trip), pass all quality gates, bump the semantic version to `v2.16.0`, execute Tier-2 documentation sync, merge into `develop`, and clean up the branch.

---

## Scope & Implementation Details

### 1. Playwright E2E Regressions (`tests/e2e/`)

- **Inspect & Update / Create:**
  - `tests/e2e/annotations-and-quote-cards.spec.ts` (new focused spec)
  - `tests/e2e/dashboard-flow.spec.ts` (Recall Widget + `/settings` toggle visibility)
- **Required E2E Scenarios (Desktop `1280px` & Mobile `375px`):**
  1. **Unified Annotations CRUD & Persistence:** Add a Quote, Note, and Bookmark inside `BookDetailModal`, filter by type, favorite, edit, reload page, and confirm persistence in IndexedDB v7.
  2. **Reader Bidirectional Sync & `?cfi=` Deep-Link:** Attach `sample-book.epub`, save a bookmark in `/reader/:id`, verify it appears in `BookDetailModal`, and click **"Go to reader"** to confirm `/reader/:id?cfi=...` opens cleanly.
  3. **Dashboard Recall Widget & `/settings` Governance:** Confirm `<app-quote-recall-widget>` displays on `/` with Shuffle and Open Book working; disable `showDashboardQuoteRecall` in `/settings?tab=general` and confirm the widget disappears on `/`.
  4. **Quote Card PNG Preview Modal:** Open the Quote Card preview modal from both `BookDetailModal` and `<app-quote-recall-widget>`, switch across the 4 styles and 3 aspect ratios (`1:1`, `4:5`, `9:16`), and verify clean Canvas render + download trigger without console/CSP errors.
  5. **Cascade Delete & Backup Round-Trip:** Verify `.ZIP` / JSON backup export + import preserves annotations, and deleting a book cascades cleanly.
  6. **Zero Horizontal Overflow (`375px`) & Clean Console:** Verify zero horizontal overflow and zero CSP / form-a11y warnings.

### 2. Quality Gates, Version Bump & Tier-2 Sync

- Run `npm run verify:quiet` and `npm run test:e2e`.
- Bump version to `2.16.0` via `npm version minor --no-git-tag-version` (`package.json` & `package-lock.json`, `AGENTS.md` Rule 10).
- Execute **Tier-2 Documentation Sync** (`AGENTS.md` Rule 3):
  - Mark Phase 25B `Completed (v2.16.0)` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md`.
  - Move Phase 25B to `Completed Phases` in `docs/TASKS.md` and prune it from `docs/ROADMAP.md`.
  - Update `CONTEXT.md` (IndexedDB v7 `readingAnnotations`, new services/components), `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
- Integrate branch into `develop`, push `origin/develop`, and delete the completed feature branch locally and remotely (`AGENTS.md` Rule 5).

---

## Verification & Tests

- `npm run verify:quiet` — 100% green.
- `npm run test:e2e` — 100% green.
- Commit release sync with `chore(release): bump v2.16.0 and sync Phase 25B Tier-2 docs`.
