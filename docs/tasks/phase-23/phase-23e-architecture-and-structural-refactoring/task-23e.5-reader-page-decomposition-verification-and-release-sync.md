# Task 23E.5: `reader-page.ts` Decomposition, Full E2E Regression Verification, `v2.12.1` Bump & Tier-2 Sync

## Objective

Decompose `reader-page.ts` (753 lines) by extracting reader persistence, debounced progress sync, bookmark mutations, and eBook re-attach coordination into a dedicated `ReaderPersistenceService` so `reader-page.ts` drops below `< 400 lines`; verify the entire Phase 23E structural refactor against the full unit + Playwright E2E suite; bump BookStack to `v2.12.1`; and complete the Tier-2 documentation sync and branch hygiene.

---

## Target Files & Line Pointers

- `src/app/features/reader/pages/reader-page/reader-page.ts` (L1–753; focus on L340–465 progress/session flush & L585–732 bookmark CRUD + eBook attach orchestration)
- `src/app/features/reader/pages/reader-page/reader-page.spec.ts`
- `src/app/features/reader/services/reader-persistence.service.ts` _(new — encapsulates debounced CFI/page progress persistence, session-summary toast formatting, bookmark add/remove persistence, and eBook re-attach updates)_
- `src/app/features/reader/services/reader-persistence.service.spec.ts` _(new — unit tests for debounced progress persistence, `flush()` on `pagehide`/destroy, bookmark CRUD, and status transitions)_
- Tier-2 Sync files:
  - `package.json` & `package-lock.json` (`2.12.0` -> `2.12.1`)
  - `CONTEXT.md` (update Section 3 Semantic Source Map with `src/app/domain/`, sub-grouped `books`/`analytics` components, `schemas/metadata/`, `backup-export-panel`/`backup-import-panel`, `reader-persistence.service.ts`, and suffixless `lucide-icon.ts`)
  - `docs/TASKS.md` (move Phase 23E to `Completed Phases` and restore `Active Phase` to `_None_`)
  - `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md` (mark `Status: Completed`)
  - `README.md` & `README.es.md` (update architecture summary if directory tree is listed)
  - `AGENTS.md` (add 1-line Anti-Regression Guardrail in Section 6 noting the `@core/*` / `@shared/*` / `@domain/*` / `@features/*` path aliases and ESLint `no-restricted-imports` layer boundary rules)

---

## Implementation Plan

1. **Extract `ReaderPersistenceService` (`src/app/features/reader/services/reader-persistence.service.ts`):**
   - Move debounced progress persistence (`scheduleProgressPersist`, timer cleanup via `DestroyRef`, immediate `flushProgress()` on `pagehide`/destroy), session-summary toast formatting (`formatSessionToast`), bookmark add/remove persistence, and eBook re-attach persistence logic out of `reader-page.ts`.
   - Keep `reader-page.ts` strictly focused on route/book loading, viewport/HUD/drawer UI state, tap-hint onboarding, fullscreen, and keyboard delegation (`< 400 lines`).
   - Write dedicated unit tests in `reader-persistence.service.spec.ts` and ensure `reader-page.spec.ts` passes with zero regressions.
2. **Full Verification Gate:**
   - Run `npm run verify:quiet` (TypeScript, ESLint layer boundaries, Prettier, all Vitest specs, production build & bundle budgets).
   - Run `npm run test:e2e` (all Playwright E2E specs across viewports, including `ebook-reader-flow`, `settings-flow`, `books-flow`, `analytics-flow`, `series-flow`, `dashboard-flow`, and `phase-23*` regressions).
3. **Version Bump & Tier-2 Documentation Sync:**
   - Bump patch version: `npm version patch --no-git-tag-version` (`2.12.0` -> `2.12.1`).
   - Update `CONTEXT.md`, `docs/TASKS.md`, `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md`, `AGENTS.md` Section 6, `README.md`, and `README.es.md`.
   - Integrate branch into `develop`, push `origin/develop`, and execute Autonomous Branch Hygiene cleanup (`AGENTS.md` Rule 5).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/reader/services/reader-persistence.service.spec.ts` and `npm run test:file -- src/app/features/reader/pages/reader-page/reader-page.spec.ts`.
- Run `npm run verify:quiet` and `npm run test:e2e`.
- Commit with `refactor(reader): extract ReaderPersistenceService and finalize Phase 23E v2.12.1`.
