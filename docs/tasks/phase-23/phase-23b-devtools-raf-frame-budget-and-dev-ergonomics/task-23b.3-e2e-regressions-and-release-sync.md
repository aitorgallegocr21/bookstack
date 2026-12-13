# Task 23B.3: Playwright E2E Regressions, `v2.10.1` Bump & Tier-2 Sync

## Objective

Lock in multi-viewport Playwright E2E regression coverage for progressive catalog windowing, search debounce, zero dark-mode FOUC, and strict CSP compliance; bump the app version to `v2.10.1`; and complete Tier-2 documentation synchronization.

---

## Target Files

- `tests/e2e/books.spec.ts`
- `tests/e2e/theme.spec.ts` (or `tests/e2e/csp-console.spec.ts`)
- `package.json`
- `package-lock.json`
- `docs/tasks/phase-23/phase-23b-devtools-raf-frame-budget-and-dev-ergonomics/index.md`
- `docs/TASKS.md`
- `CONTEXT.md`
- `README.md`
- `README.es.md`

---

## Implementation Plan

1. **Playwright E2E Regressions (`tests/e2e/`):**
   - Seed a >40-book catalog and verify `/books` mounts the initial `36`-card window cleanly (`375px` & `1280px`), auto-expands on scroll via the sentinel, and finds books beyond index `36` via debounced omni-search.
   - Seed `bookstack_theme_v1 = 'dark'` and `bookstack_accent_v1 = 'emerald'` in `localStorage` before navigation and verify `html.dark` and `data-accent="emerald"` are already present at `domcontentloaded` (zero FOUC).
   - Assert zero CSP violations and zero uncaught `pageerror` events across routes.
2. **Full Quality Gate & Version Bump:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump semantic version via `npm version patch --no-git-tag-version` (`2.10.0` $\to$ `2.10.1`).
3. **Tier-2 Documentation Sync & Branch Hygiene:**
   - Mark Phase 23B `index.md` as `Completed (v2.10.1)` with all checkboxes `[x]`, move Phase 23B to `Completed Phases` in `docs/TASKS.md`, update `CONTEXT.md` / `README*.md`, merge to `develop`, push `origin/develop`, and delete the completed feature branch (`AGENTS.md` Rule 5).
