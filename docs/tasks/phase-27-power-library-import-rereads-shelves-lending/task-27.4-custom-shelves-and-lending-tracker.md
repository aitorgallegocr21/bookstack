# Task 27.4: Custom Shelves & Physical Book Lending Tracker

## Objective

Give readers free-form custom shelves independent of genres/sagas (e.g., _"Favorites"_, _"Signed Editions"_, _"Gift Ideas"_) and a lightweight physical book lending tracker (_"Lent to Alex since 2026-11-10"_) with catalog filtering and a 1-click _"Mark as returned"_ flow.

---

## Target Files

- `src/app/features/books/models/book.model.ts` & `src/app/features/books/schemas/book.schema.ts` _(add optional `shelves?: string[]` and `loan?: BookLoanInfo`)_
- `src/app/features/books/components/book-form-fields/` _(add Custom Shelves chips input + collapsible Lending section)_
- `src/app/features/books/components/book-detail-modal/` _(display shelves pills, active loan banner with 1-click *"Mark as returned"*, and *"Lend book"* trigger)_
- `src/app/features/books/components/{book-grid-card,book-detailed-card,book-compact-row}/` _(subtle *"Lent"* indicator badge when `book.loan` is active)_
- `src/app/features/books/models/catalog-filter.model.ts`, `catalog-filter.utils.ts`, `catalog-filter.service.ts`, & `catalog-advanced-filters-modal/` _(filter by Shelf and *"Lent out only"* toggle)_
- `src/app/core/i18n/domains/books/`

---

## Implementation Plan

1. **Schema & Domain Contracts:**
   - Add `BookLoanInfo { borrower: string; lentDate: string; notes?: string }` and optional `shelves?: string[]` (normalized, deduplicated, max 20 shelves per book) with strict Zod bounds.
2. **Form, Detail & Card UI:**
   - Reuse `<app-tag-chips-input>` in `<app-book-form-fields>` for custom shelves (suggesting existing user shelves across the library).
   - In `BookDetailModal`, show an active loan banner (_"Lent to <borrower> · <date>"_) with a 1-click _"Mark as returned"_ button, or a discreet _"Lend"_ action when not lent.
   - Show a compact, high-contrast _"Lent"_ badge on catalog cards when `book.loan` is present.
3. **Catalog Filtering & Bulk Integration:**
   - Add Shelf selector and _"Currently lent"_ filter to `CatalogAdvancedFiltersModalComponent` + dismissible active filter chips.
   - Wire _"Assign Shelf"_ inside `CatalogBulkActionBarComponent` from Task 27.3.
4. **Unit Tests:**
   - Test Zod validation, shelf normalization, lending/return state transitions, and catalog filter predicates.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27-power-library-import-rereads-shelves-lending/index.md` (Tier-1 sync) and commit.
