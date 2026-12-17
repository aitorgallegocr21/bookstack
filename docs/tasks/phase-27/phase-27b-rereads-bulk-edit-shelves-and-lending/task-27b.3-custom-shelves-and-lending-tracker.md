# Task 27B.3: Custom Shelves & Physical Book Lending Tracker

## Objective

Give readers free-form custom shelves independent of genres/sagas (e.g., _"Favorites"_, _"Signed Editions"_, _"Gift Ideas"_) and a lightweight physical book lending tracker (_"Lent to Alex since 2026-11-10"_) with catalog filtering, bulk shelf assignment, and a 1-click _"Mark as returned"_ flow.

---

## Target Files & Line Pointers

- `src/app/domain/books/models/book.model.ts` _(L1–L170: add `BookLoanInfo` interface and optional `shelves?: string[]` & `loan?: BookLoanInfo` on `Book`)_
- `src/app/domain/books/schemas/book.schema.ts` _(L1–L151: add `BookLoanInfoSchema` & bounded `shelves` array validation on `BookSchema`)_
- `src/app/features/books/components/form/book-form-fields/` _(add Custom Shelves chips input reusing `<app-tag-chips-input>` + collapsible Lending section with explicit `id`/`name` attributes)_
- `src/app/features/books/components/modals/book-detail-modal/` _(display shelves pills, active loan banner with 1-click *"Mark as returned"*, and *"Lend book"* trigger)_
- `src/app/features/books/components/cards/{book-grid-card,book-detailed-card,book-compact-row}/` _(subtle high-contrast *"Lent"* indicator badge when `book.loan` is active)_
- `src/app/features/books/models/catalog-filter.model.ts` _(L1–L63)_, `src/app/features/books/utils/catalog-filter.utils.ts` _(L1–L445)_, `src/app/features/books/services/catalog-filter.service.ts` _(L1–L314)_, & `src/app/features/books/components/modals/catalog-advanced-filters-modal/` _(filter by Shelf and *"Currently lent"* toggle + dismissible active filter chips)_
- `src/app/features/books/components/catalog/catalog-bulk-action-bar/` _(wire *"Assign Shelf"* action from Task 27B.2)_
- `src/app/core/i18n/domains/books/`

---

## Implementation Plan

1. **Schema & Domain Contracts (`@domain/books`):**
   - Add `BookLoanInfo { borrower: string; lentDate: string; notes?: string }` and optional `shelves?: string[]` (normalized, deduplicated, max 20 shelves per book, bounded string lengths) with strict Zod validation.
2. **Form, Detail & Card UI:**
   - Reuse `<app-tag-chips-input>` in `<app-book-form-fields>` for custom shelves (suggesting existing user shelves across the library).
   - In `BookDetailModal`, show an active loan banner (_"Lent to <borrower> · <date>"_) with a 1-click _"Mark as returned"_ button, or a discreet _"Lend"_ action when not lent.
   - Show a compact, high-contrast _"Lent"_ badge on catalog cards when `book.loan` is present.
3. **Catalog Filtering & Bulk Integration:**
   - Add Shelf selector and _"Currently lent"_ toggle to `CatalogAdvancedFiltersModalComponent` + dismissible active filter chips in `BooksPage`.
   - Wire _"Assign Shelf"_ inside `CatalogBulkActionBarComponent`.
4. **Unit Tests:**
   - Test Zod validation, shelf normalization, lending/return state transitions, and catalog filter predicates (including fast-path short-circuit when shelf/lent filters are empty).

---

## Verification & Sync

- Run `npm run test:file` on modified specs (`catalog-filter.utils.spec.ts`, `catalog-filter.service.spec.ts`, `book-detail-modal.spec.ts`).
- Run `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27/phase-27b-rereads-bulk-edit-shelves-and-lending/index.md` (Tier-1 sync) and commit (`feat(books): add custom shelves and physical book lending tracker`).
