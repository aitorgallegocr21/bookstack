# Task 22B.5: Multi-Viewport Playwright E2E Suite, `v2.9.0` Bump & Tier 2 Sync

- **Phase:** [Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking](index.md)
- **Status:** Completed
- **Goal:** Validate the complete `/reader/:id` experience across mobile (`375px`) and desktop (`1280px`) viewports, verify zero horizontal overflow and strict preference persistence, pass all quality gates, bump BookStack to `v2.9.0`, execute Tier 2 documentation sync, and merge into `develop`.

---

## Target Files & Line Pointers

- `tests/e2e/ebook-reader-flow.spec.ts` _(New)_ — Multi-viewport Playwright E2E suite using `tests/e2e/fixtures/sample-book.epub`:
  1. Attach `sample-book.epub` to a book (with physical `totalPages = 300`), open `/reader/:id` from `BookDetailModal` / Dashboard, and verify global sidebar/bottom-nav are hidden and `100dvh` viewport has zero horizontal overflow (`375px` & `1280px`).
  2. Navigate forward/backward via keyboard (`ArrowRight`/`ArrowLeft`) and tap zones; toggle HUD visibility.
  3. Open TOC drawer and jump directly to Chapter 2; open Search drawer, search a known phrase from `sample-book.epub`, and jump to match.
  4. Change reading theme (`Warm Sepia`) and font size in the Appearance (`Aa`) panel, reload `/reader/:id`, and verify both appearance settings and exact CFI reading position persist.
  5. Add a CFI bookmark, verify it appears in the Bookmarks drawer, and jump back to it from another chapter.
  6. Exit `/reader/:id` back to `/books` and verify `Book.currentPage` updated proportionally to `totalPages = 300` (physical total pages untouched) and an automatic `ReadingLog` entry was created when `ebookAutoLogSessions` is enabled.
- `package.json` & `package-lock.json` — Bump version to `2.9.0` (`npm version 2.9.0 --no-git-tag-version`).
- Tier 2 Sync files: `docs/TASKS.md`, `docs/tasks/phase-22b-integrated-ebook-reader/index.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`.

---

## Verification & Release Checklist

1. Run `npm run verify:quiet` (must pass with 0 errors).
2. Run `npm run test:e2e` (all existing + new Phase 22B specs passing).
3. Bump semantic version to `2.9.0` in `package.json` and `package-lock.json`.
4. Execute Tier 2 documentation sync across `docs/TASKS.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
5. Merge `feature/phase-22b-integrated-ebook-reader` into `develop`, push `origin/develop`, and execute Autonomous Branch Hygiene cleanup (`AGENTS.md` Rule 5).
