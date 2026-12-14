# Phase 23E: Architecture Boundaries, Shared Domain Extraction & Structural Refactoring (`v2.12.1`)

- **Status:** Completed (`v2.12.1` — Behavior-preserving architecture & structural maintainability subphase)
- **Target Version:** `2.12.1` (Patch release via `npm version patch --no-git-tag-version`)
- **Planned Branch:** `refactor/phase-23e-architecture-and-structural-refactoring`
- **Primary Objective:** Eliminate cross-feature coupling and structural bottlenecks accumulated through Phase 23 without introducing unnecessary architectural bureaucracy. Introduce TypeScript path aliases (`@core/*`, `@shared/*`, `@domain/*`, `@features/*`) backed by automated ESLint boundary rules, extract the shared library domain (`books`, `reading-logs`, `ebooks`, `series`) into `src/app/domain/` to eliminate the 52 cross-feature imports and the `books <-> series` cycle, sub-group overcrowded flat `components/` folders (`books` and `analytics`), and split the remaining large monoliths (`book-metadata.schema.ts`, `data-portability-section`, and `reader-page.ts`) below the `< 400 lines` modularity guideline.

---

## Atomic Task Breakdown

- [x] **[Task 23E.1: TypeScript Path Aliases, ESLint Boundary Enforcement, `shared/ui/` Cleanup & Naming Hygiene](task-23e.1-path-aliases-eslint-boundaries-and-hygiene.md)** — Configure `@core/*`, `@shared/*`, `@domain/*`, and `@features/*` in `tsconfig.json`, enforce Clean Architecture layer rules via ESLint `no-restricted-imports` in `eslint.config.mjs`, remove the empty `src/app/shared/ui/` folder, and rename `lucide-icon.component.ts` to suffixless `lucide-icon.ts`.
- [x] **[Task 23E.2: Shared Library Domain Extraction (`src/app/domain/`) & `books <-> series` Cycle Elimination](task-23e.2-shared-domain-extraction-and-cycle-elimination.md)** — Move shared library entities, Zod schemas, pure domain utils, and singleton domain services (`books`, `reading-logs`, `ebooks`, `series`) into `src/app/domain/`, update cross-feature consumers to `@domain/*`, and break the circular `features/books <-> features/series` dependency completely.
- [x] **[Task 23E.3: Feature Component Sub-Grouping (`books/components/` & `analytics/components/`)](task-23e.3-feature-component-subgrouping.md)** — Organize the 15 flat components in `features/books/components/` into `cards/`, `modals/`, `form/`, and `catalog/`, and the 19 flat components in `features/analytics/components/` into `layout/`, `modals/`, and `widgets/`.
- [x] **[Task 23E.4: Monolith Splitting — `book-metadata.schema.ts` & `data-portability-section`](task-23e.4-monolith-splitting-metadata-schemas-and-portability-ui.md)** — Split `book-metadata.schema.ts` (933 lines) into per-provider schema modules under `schemas/metadata/` behind a thin re-export facade, and split `data-portability-section` (640 lines TS / 871 lines HTML) into cohesive `backup-export-panel` and `backup-import-panel` child components.
- [x] **[Task 23E.5: `reader-page.ts` Decomposition, Full E2E Regression Verification, `v2.12.1` Bump & Tier-2 Sync](task-23e.5-reader-page-decomposition-verification-and-release-sync.md)** — Extract reader persistence/bookmark/re-attach orchestration from `reader-page.ts` (753 lines) into `ReaderPersistenceService` so the page coordinator stays `< 400 lines`, pass `npm run verify:quiet` + full `npm run test:e2e`, bump to `v2.12.1`, and execute Tier-2 documentation sync (`CONTEXT.md`, `docs/TASKS.md`, `README*.md`, `AGENTS.md`).

---

## Governance & Quality Gates

- **Behavior-Preserving Invariant:** Zero user-facing visual, UX, routing, storage-schema, or reduced-motion regressions. All existing unit, integration, and Playwright E2E tests must pass unchanged (updating only import paths in unit specs where files moved).
- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):** No new user-facing features or animations are introduced; existing `reducedMotion`, `adaptiveCoverTint`, and `offlineMode` behaviors must remain strictly intact across split components.
- **Anti-Regression Guardrails (`AGENTS.md` Rule 12):** ESLint `no-restricted-imports` rules added in Task 23E.1 permanently prevent `core/`, `shared/`, and `domain/` from importing `@features/*` or `features/*`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 23E.5 must also pass `npm run test:e2e`.
- **Recommended Model Routing (`AGENTS.md` Section 3):**
  - **Tasks 23E.1 & 23E.3:** Gemini 4 Hydrogen (Medium) — mechanical path/move refactors with clear target lists.
  - **Tasks 23E.2, 23E.4 & 23E.5:** Gemini 4 Neon (Medium) — architectural domain extraction, monolith decomposition, full E2E verification, and Tier-2 documentation sync.
