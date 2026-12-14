# Task 23E.1: TypeScript Path Aliases, ESLint Boundary Enforcement, `shared/ui/` Cleanup & Naming Hygiene

## Objective

Establish clean, refactor-resilient TypeScript path aliases (`@core/*`, `@shared/*`, `@domain/*`, `@features/*`), enforce Clean Architecture layer boundaries automatically via ESLint `no-restricted-imports`, remove the unused empty `src/app/shared/ui/` folder, and eliminate the last remaining `.component.ts` naming exception (`lucide-icon.component.ts`).

---

## Target Files & Line Pointers

- `tsconfig.json` (L5–20 — `compilerOptions` block; add `paths` mapping relative to project root without deprecated `baseUrl`)
- `eslint.config.mjs` (L16–50 — add layer-specific `no-restricted-imports` rule blocks for `src/app/core/**`, `src/app/shared/**`, and `src/app/domain/**`)
- `src/app/core/icons/lucide-icon.component.ts` & `src/app/core/icons/lucide-icon.component.spec.ts` _(rename via `git mv` to `lucide-icon.ts` & `lucide-icon.spec.ts`)_
- `src/app/shared/ui/` _(remove empty unused directory)_
- Callers importing `lucide-icon.component` across `src/app/` _(update import path to `@core/icons/lucide-icon`)_

---

## Implementation Plan

1. **Configure TypeScript Path Aliases (`tsconfig.json`):**
   - Add the following `paths` inside `compilerOptions`:
     ```json
     "paths": {
       "@core/*": ["./src/app/core/*"],
       "@shared/*": ["./src/app/shared/*"],
       "@domain/*": ["./src/app/domain/*"],
       "@features/*": ["./src/app/features/*"]
     }
     ```
   - Verify both `tsconfig.app.json` and `tsconfig.spec.json` inherit `paths` cleanly (`npm run check` + `ng test` + `ng build`).
   - Do **not** add mass barrel `index.ts` files; import concrete files directly (e.g., `@core/services/ui-state.service`) to preserve optimal tree-shaking and avoid circular imports.
2. **Automate Clean Architecture Boundaries (`eslint.config.mjs`):**
   - Add targeted ESLint flat-config blocks using `no-restricted-imports`:
     - For `src/app/core/**/*.ts` and `src/app/shared/**/*.ts`: disallow patterns `['@features/*', '**/features/*', '@domain/*', '**/domain/*']` (note: allow `shared/` to import `@domain/*` if needed by shared pipes/utils, or restrict `core/` strictly from both `domain` and `features` and `shared/` strictly from `features`).
     - For `src/app/domain/**/*.ts`: disallow patterns `['@features/*', '**/features/*']` so domain entities/services never depend on UI features.
   - Keep `.spec.ts` files covered by the same layer guards unless a specific test helper legitimately needs an exemption.
3. **Complete Suffixless Naming Hygiene (`lucide-icon`):**
   - Rename `src/app/core/icons/lucide-icon.component.ts` -> `src/app/core/icons/lucide-icon.ts` and `lucide-icon.component.spec.ts` -> `lucide-icon.spec.ts` using `git mv`.
   - Update all imports of `lucide-icon.component` across `src/app/` to `@core/icons/lucide-icon`.
4. **Remove Empty `src/app/shared/ui/` Directory:**
   - Delete the empty `src/app/shared/ui/` directory (`rmdir src/app/shared/ui`) so `src/app/shared/` contains only active shared primitives (`pipes/`, `utils/`).
5. **Convert Cross-Layer Core/Shared Imports (Optional Targeted Pass):**
   - Convert any deep `../../../core/` or `../../../shared/` relative imports touched during the `lucide-icon` rename to `@core/*` / `@shared/*`. (Avoid unrelated mass-churn outside touched files; subsequent tasks 23E.2–23E.4 will migrate their touched files naturally.)

---

## Verification & Sync

- Run `npm run test:file -- src/app/core/icons/lucide-icon.spec.ts`.
- Run `npm run verify:quiet` and confirm `tsc`, `eslint`, `prettier`, `vitest`, and `ng build` all pass with zero warnings/errors.
- Update checkbox for Task 23E.1 in `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md` (Tier-1 sync) and commit with `refactor(arch): add path aliases, eslint layer guards, and suffixless lucide-icon`.
