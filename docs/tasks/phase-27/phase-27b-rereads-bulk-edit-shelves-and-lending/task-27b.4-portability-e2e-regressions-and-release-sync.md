# Task 27B.4: Backup/ZIP Portability Parity, Multi-Viewport E2E Regressions & Phase 27B Release Sync

## Objective

Guarantee 100% lossless JSON, native CSV, Goodreads CSV, and `.ZIP` backup round-trip for `readHistory`, `shelves`, and `loan`; lock in multi-viewport Playwright E2E regression tests; bump the semantic version; and execute Tier-2 documentation synchronization.

---

## Target Files & Line Pointers

- `src/app/features/settings/schemas/backup.schema.ts` _(L1–L475: verify `BookSchema` portability parity for `readHistory`, `shelves`, and `loan`)_
- `src/app/features/settings/utils/csv-catalog.utils.ts` _(L1–L324: include `shelves` and `lentTo` / `lentDate` columns in native CSV export/import)_
- `src/app/features/settings/utils/csv-external-presets.utils.ts` _(map Goodreads/StoryGraph/Calibre shelves cleanly into `shelves` alongside `genre`, and export `shelves` into Goodreads `Bookshelves` column)_
- `tests/e2e/phase-27b-power-library.spec.ts` _(new multi-viewport `375px` & `1280px` Playwright regression suite)_
- `package.json` & `package-lock.json`
- `docs/tasks/phase-27/phase-27b-rereads-bulk-edit-shelves-and-lending/index.md`
- `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `README.md`, `README.es.md`

---

## Implementation Plan

1. **Portability Parity:**
   - Ensure JSON and `.ZIP` backups (both plain and AES-GCM encrypted) preserve `readHistory`, `shelves`, and `loan` across Merge and Overwrite restores.
   - Include `shelves` and `lentTo` columns in BookStack's native CSV export/import, and map custom `shelves` into Goodreads `Bookshelves` on Goodreads-compatible CSV export/import.
2. **Playwright E2E Regressions (`375px` & `1280px`):**
   - Start a reread from `BookDetailModal` and verify past read history persists across reloads and updates `/stats` annual counts.
   - Multi-select 2+ books in `/books`, bulk-assign a shelf and status, verify ACID persistence and zero horizontal overflow on `375px` mobile.
   - Lend a book, filter by _"Currently lent"_, verify card badge, and mark as returned in 1 click.
   - Verify `.ZIP` backup round-trip preserves `readHistory`, `shelves`, and `loan`.
3. **Full Quality Gate & Tier-2 Sync:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Keep `package.json` / `package-lock.json` at **`3.2.0`** (Phase 27A and Phase 27B ship together as final release `v3.2.0`; do NOT bump to `v3.3.0`), mark Phase 27B `Completed`, prune Phase 27B from `docs/ROADMAP.md`, update `docs/TASKS.md`, `CONTEXT.md`, `README.md`, and `README.es.md`, merge into `develop`, push `origin/develop`, and delete completed branch (`AGENTS.md` Rule 5).

---

## Verification & Sync

- Run `npm run verify:quiet`
- Run `npm run test:e2e`
- Execute Tier-2 documentation sync and semantic commit (`feat(books): complete Phase 27B portability parity, E2E regressions and release sync`).
