# Task 23D.4: Multi-Viewport Playwright E2E Regressions, `v2.12.0` Bump & Tier-2 Sync

## Objective

Verify end-to-end stability for PWA manifest/shortcuts, dynamic localized `<title>`, WCAG skip link, global keyboard shortcuts + Command Palette, and 5-second delete Undo recovery across mobile and desktop viewports; bump to `v2.12.0`; and complete Tier-2 documentation synchronization.

---

## Target Files

- `tests/e2e/navigation.spec.ts`
- `tests/e2e/books.spec.ts`
- `package.json`
- `package-lock.json`
- `docs/tasks/phase-23/phase-23d-pwa-a11y-shortcuts-and-undo/index.md`
- `docs/TASKS.md`
- `CONTEXT.md`
- `README.md`
- `README.es.md`

---

## Implementation Plan

1. **Playwright E2E Regressions:**
   - Verify dynamic `<title>` updates across `/`, `/books`, `/series`, `/stats`, `/settings`, and `/about`, and switches language immediately on locale toggle.
   - Verify Tab from page load focuses the `Skip to main content` link and moves focus to `#main-content`.
   - Verify `Control+k` opens the Command Palette, filters books/settings, and navigates on Enter; verify `N` opens Create Book modal and respects `keyboardShortcutsEnabled: false`.
   - Verify deleting a book shows the Undo toast and clicking _"Undo"_ restores the book and its logs cleanly.
   - Validate `manifest.webmanifest` exposes `shortcuts` and `file_handlers`.
2. **Quality Gate & Version Bump:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump semantic version via `npm version minor --no-git-tag-version` (`2.11.0` $\to$ `2.12.0`).
3. **Tier-2 Sync & Branch Hygiene:**
   - Mark Phase 23D `index.md` as `Completed (v2.12.0)`, move to `Completed Phases` in `docs/TASKS.md`, update `CONTEXT.md` & `README*.md`, merge to `develop`, push `origin/develop`, and delete completed branch (`AGENTS.md` Rule 5).
