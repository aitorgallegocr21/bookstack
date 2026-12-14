# Task 23E.2: Shared Library Domain Extraction (`src/app/domain/`) & `books <-> series` Cycle Elimination

## Objective

Decouple BookStack's shared library domain from the `/books` and `/series` UI features by extracting shared models, Zod persistence schemas, pure domain helpers, and singleton domain stores into `src/app/domain/`. This eliminates the 52 cross-feature imports targeting `features/books/` and completely breaks the circular dependency between `features/books/` and `features/series/`.

---

## Target Files & Line Pointers

### Files to Move to `src/app/domain/` (via `git mv` to preserve history)

1. **Books & Reading Logs Domain (`src/app/domain/books/`):**
   - `src/app/features/books/models/book.model.ts` (L1–163) -> `src/app/domain/books/models/book.model.ts`
   - `src/app/features/books/models/ebook.model.ts` (L1–104) -> `src/app/domain/books/models/ebook.model.ts`
   - `src/app/features/books/schemas/book.schema.ts` (+ `.spec.ts`) -> `src/app/domain/books/schemas/book.schema.ts`
   - `src/app/features/books/schemas/ebook.schema.ts` (+ `.spec.ts`) -> `src/app/domain/books/schemas/ebook.schema.ts`
   - `src/app/features/books/schemas/reading-goals.schema.ts` (+ `.spec.ts`) -> `src/app/domain/books/schemas/reading-goals.schema.ts`
   - `src/app/features/books/services/books.service.ts` (+ `.spec.ts`) -> `src/app/domain/books/services/books.service.ts`
   - `src/app/features/books/services/reading-log.service.ts` (+ `.spec.ts`) -> `src/app/domain/books/services/reading-log.service.ts`
   - `src/app/features/books/services/ebook-storage.service.ts` (+ `.spec.ts`) -> `src/app/domain/books/services/ebook-storage.service.ts`
   - `src/app/features/books/services/reading-stats.service.ts` (+ `.spec.ts`) -> `src/app/domain/books/services/reading-stats.service.ts`
   - `src/app/features/books/utils/tag-normalization.utils.ts` (+ `.spec.ts`) -> `src/app/domain/books/utils/tag-normalization.utils.ts`
2. **Series Domain (`src/app/domain/series/`):**
   - `src/app/features/series/models/series.model.ts` -> `src/app/domain/series/models/series.model.ts`
   - `src/app/features/series/schemas/series.schema.ts` (+ `.spec.ts`) -> `src/app/domain/series/schemas/series.schema.ts`
   - `src/app/features/series/services/series.service.ts` (+ `.spec.ts`) -> `src/app/domain/series/services/series.service.ts`
   - `src/app/features/series/utils/series.utils.ts` (+ `.spec.ts`) -> `src/app/domain/series/utils/series.utils.ts`
   - `src/app/features/series/utils/series-aggregation.utils.ts` -> `src/app/domain/series/utils/series-aggregation.utils.ts`

### Files Explicitly Remaining in `src/app/features/books/` (Feature-Specific UI & Workflows)

- `catalog-filter.model.ts`, `book-metadata.model.ts`, `book-metadata.schema.ts`
- `catalog-filter.service.ts`, `book-metadata.service.ts`, `camera-stream.service.ts`, `barcode-decoder.service.ts`, `image-optimizer.service.ts`, `ebook-metadata-extractor.service.ts`, `command-palette-data.service.ts`
- Feature utils (`book-form.utils.ts`, `catalog-filter.utils.ts`, `camera-selection.utils.ts`, `ebook-metadata-merge.utils.ts`, `isbn.utils.ts`, `metadata-fusion.utils.ts`, `metadata-providers.utils.ts`)
- All `pages/` and `components/`

---

## Implementation Plan

1. **Move Shared Domain Files via `git mv`:**
   - Create `src/app/domain/books/{models,schemas,services,utils}` and `src/app/domain/series/{models,schemas,services,utils}`.
   - Move the listed files and their colocated `.spec.ts` files with `git mv`.
2. **Rewrite Imports Using `@domain/*` and `@core/*`:**
   - Inside `src/app/domain/**`, replace all relative references to `core/` with `@core/*` and cross-domain references (e.g., `series` importing `books`) with `@domain/books/*`.
   - Across `src/app/features/{dashboard,books,series,analytics,reader,settings}/**` and `src/app/app.ts`, update every import of the moved files to `@domain/books/*` and `@domain/series/*`.
   - Update `src/app/shared/utils/book-display.utils.ts` (and its spec) if it references `BookStatus` or `Book` types.
3. **Verify Zero `books <-> series` Feature Cycle:**
   - Confirm `grep -rn "features/series" src/app/features/books/` and `grep -rn "../series/" src/app/features/books/` return **0 matches**.
   - Confirm `src/app/domain/` passes ESLint `no-restricted-imports` with zero imports from `@features/*` or `features/*`.
4. **Update `CONTEXT.md` Domain Layer Pointer (Tier-1 Minimal Note):**
   - Only add the new `src/app/domain/` directory note to `CONTEXT.md` if needed for subsequent tasks (full map sync happens in Task 23E.5).

---

## Verification & Sync

- Run `npm run verify:quiet` and confirm 100% of unit tests, ESLint boundary rules, TypeScript checks, and production build pass with zero regressions and unchanged bundle budgets.
- Update checkbox for Task 23E.2 in `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md` (Tier-1 sync) and commit with `refactor(domain): extract shared books and series domain layer`.
