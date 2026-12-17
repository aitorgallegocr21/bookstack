# Task 26A.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (High) — Playwright E2E coverage, full verification gate, and Tier-2 release documentation sync

---

## Objective

Validate all Phase 26A features end-to-end across desktop and mobile (`375px`) viewports, run the full verification suite, complete Phase 26A Tier-2 documentation sync (deferring the combined `v3.1.0` version bump until Phase 26B completes), merge into `develop`, and execute autonomous completed-branch cleanup.

---

## Scope & Implementation Details

### 1. Playwright E2E Regression Suite (`tests/e2e/`)

- **Inspect & Create / Edit:**
  - `tests/e2e/phase-26a-web-polish-ebook-metadata.spec.ts` (or extend existing focused specs cleanly)
- **Required E2E Scenarios:**
  1. **Mobile `375px` `BookDetailModal` eBook Card & Scrim:** Attach/seed a book with an eBook, open `BookDetailModal` at `375×812`, assert zero horizontal overflow (`scrollWidth <= clientWidth`), verify `Replace` and `Remove` buttons meet `>= 44px` height and stay within viewport bounds, and verify the backdrop omits `backdrop-blur-sm`.
  2. **In-Reader Text Selection Popover (`/reader/:id`):** Open a seeded `.EPUB` in `/reader/:id`, simulate a text selection inside the reader viewport, verify the floating popover renders **Quote**, **Note**, and **Bookmark** actions, save a quote and a note, and confirm both persist and appear in `BookDetailModal`.
  3. **Settings Missing-Fields Audit & Legacy Notes → Synopsis Helper (`/settings?tab=data`):** Seed books missing `synopsis`/`genre` and a legacy book with `notes` populated + empty `synopsis`; verify missing-fields counters render accurately, run the Legacy Notes → Synopsis helper in **Copy** mode, and verify `synopsis` is populated while `notes` stays intact.
  4. **Opt-In Auto-Sync Preference & Search (`/settings`):** Verify `metadataAutoSyncFrequency` defaults to `'off'`, search for it in Settings Search, switch to `'weekly'`, reload, and verify persistence.

### 2. Full Quality Gates & Tier-2 Documentation Sync

- Run `npm run verify:quiet` (must pass 100% with zero warnings/errors).
- Run `npm run test:e2e` (must pass 100%).
- Defer the semantic version bump (`3.0.0` → `3.1.0`) until Phase 26B completes so Phase 26A + Phase 26B ship together as `v3.1.0`.
- Perform Tier-2 documentation sync (`AGENTS.md` Rule 3):
  - Mark `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` as `Completed` with all tasks `[x]`.
  - Move Phase 26A to `Completed Phases` in `docs/TASKS.md` and prune Phase 26A from `docs/ROADMAP.md`.
  - Update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md` (if new modal/popover patterns were added), `README.md`, and `README.es.md`.
  - Add any newly discovered anti-regression rule to `AGENTS.md` Section 6 if applicable.
- Merge `feat/phase-26a-web-polish-ebook-metadata-perf` into `develop`, push `origin/develop`, and execute Autonomous Branch Hygiene (`AGENTS.md` Rule 5) to delete the completed feature branch locally and remotely.

---

## Verification & Tests

- **Verification Gate:**
  - `npm run verify:quiet`
  - `npm run test:e2e`
- **Commit:** `docs(phase-26a): sync Phase 26A Tier-2 docs`
