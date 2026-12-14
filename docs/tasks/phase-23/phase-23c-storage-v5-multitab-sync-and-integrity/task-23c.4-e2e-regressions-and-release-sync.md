# Task 23C.4: Unit & Playwright E2E Regressions, `v2.11.0` Bump & Tier-2 Sync

## Objective

Verify end-to-end stability for IndexedDB v5 `bookCovers` migration, multi-tab `BroadcastChannel` sync, backup SHA-256 integrity, and orphan cleanup; bump to `v2.11.0`; and execute Tier-2 documentation synchronization.

---

## Target Files

- `tests/e2e/settings-portability.spec.ts`
- `tests/e2e/books.spec.ts`
- `package.json`
- `package-lock.json`
- `docs/tasks/phase-23/phase-23c-storage-v5-multitab-sync-and-integrity/index.md`
- `docs/TASKS.md`
- `CONTEXT.md`
- `README.md`
- `README.es.md`

---

## Implementation Plan

1. **Playwright E2E Regressions:**
   - Verify legacy base64 cover migrates cleanly to `bookCovers` and renders identically across `/`, `/books`, and `/series`.
   - Open two browser pages (`context.newPage()`) and verify adding/editing a book in Page 2 updates Page 1 automatically via `BroadcastChannel`.
   - Verify passphrase strength meter renders in `/settings` and `.ZIP` export/import round-trips with SHA-256 manifest verification.
2. **Quality Gate & Version Bump:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump semantic version via `npm version minor --no-git-tag-version` (`2.10.1` $\to$ `2.11.0`).
3. **Tier-2 Sync & Branch Hygiene:**
   - Mark Phase 23C `index.md` as `Completed (v2.11.0)`, move to `Completed Phases` in `docs/TASKS.md`, update `CONTEXT.md` & `README*.md`, merge to `develop`, push `origin/develop`, and delete completed branch (`AGENTS.md` Rule 5).
