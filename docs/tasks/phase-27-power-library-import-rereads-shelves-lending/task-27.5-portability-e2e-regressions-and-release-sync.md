# Task 27.5: Backup/ZIP Parity, Multi-Viewport E2E Regressions & Tier-2 Sync

## Objective

Guarantee 100% lossless JSON, CSV, and `.ZIP` backup round-trip for `readHistory`, `shelves`, and `loan`; lock in multi-viewport Playwright E2E regression tests; bump the semantic version; and execute Tier-2 documentation synchronization.

---

## Target Files

- `src/app/features/settings/schemas/backup.schema.ts` & `csv-catalog.utils.ts` _(export/import `shelves`, `loan`, and `readHistory` cleanly)_
- `tests/e2e/books.spec.ts` & `tests/e2e/settings-portability.spec.ts`
- `package.json` & `package-lock.json`
- `docs/tasks/phase-27-power-library-import-rereads-shelves-lending/index.md`
- `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `README.md`, `README.es.md`

---

## Implementation Plan

1. **Portability Parity:**
   - Ensure JSON and `.ZIP` backups preserve `readHistory`, `shelves`, and `loan` across Merge and Overwrite restores; include `shelves` and `lentTo` columns in BookStack's CSV export.
2. **Playwright E2E Regressions (`375px` & `1280px`):**
   - Import a sample Goodreads CSV in `/settings` and verify books appear with normalized ISBNs, ratings, and statuses.
   - Start a reread from `BookDetailModal` and verify past read history persists.
   - Multi-select 2+ books in `/books`, bulk-assign a shelf and status, verify zero mobile overflow.
   - Lend a book, filter by _"Currently lent"_, and mark as returned.
3. **Full Quality Gate & Tier-2 Sync:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump semantic version (`npm version minor --no-git-tag-version`), mark Phase 27 `Completed`, prune from `docs/ROADMAP.md`, update `docs/TASKS.md` / `CONTEXT.md` / `README*.md`, merge into `develop`, push `origin/develop`, and delete completed branch (`AGENTS.md` Rule 5).
