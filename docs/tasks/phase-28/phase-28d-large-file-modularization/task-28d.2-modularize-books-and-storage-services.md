# Task 28D.2: Modularize Core & Domain Services (`books.service.ts`, `storage-adapter.service.ts`)

- **Phase:** Phase 28D
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Completed

---

## Objective

Split `books.service.ts` (`859` lines) and `storage-adapter.service.ts` (`737` lines) into cohesive `< 400`-line modules with zero public API or behavioral changes.

---

## Target Files

- `src/app/domain/books/services/books.service.ts` → extract pure state/mutation/cascade helpers into `src/app/domain/books/utils/books-mutation.utils.ts` (and/or `books-cascade.utils.ts`)
- `src/app/core/services/storage-adapter.service.ts` → extract IndexedDB multi-store/batch/reset helpers into `src/app/core/utils/storage-adapter-idb.utils.ts` (and/or `storage-adapter-reset.utils.ts`)

---

## Requirements

1. Both `books.service.ts` and `storage-adapter.service.ts` (and every newly extracted helper) MUST be `< 400` lines.
2. Preserve 100% of public signals, method signatures, ACID single-transaction semantics, cascade deletes, Undo history hooks, and `factoryResetAllData()` coverage.
3. Enforce layer boundaries (`@core/*` never imports `@domain/*` or `@features/*`; `@domain/*` never imports `@features/*`).
4. Keep existing unit tests passing without relaxing assertions; add focused unit tests for any newly extracted pure helpers.
5. Pass `npm run verify:quiet`.
