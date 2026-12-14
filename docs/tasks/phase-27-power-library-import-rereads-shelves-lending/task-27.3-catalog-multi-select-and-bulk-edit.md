# Task 27.3: Catalog Multi-Select & Bulk Edit Mode (`/books`)

## Objective

Enable fast library organization by letting users toggle Selection Mode in `/books`, select multiple books across all 3 view modes (`grid`, `detailed`, `compact`), and apply batch actions (status, genres/tags, saga, shelf, or delete) in a single ACID IndexedDB transaction.

---

## Target Files

- `src/app/features/books/pages/books-page/books-page.ts` & `books-page.html`
- `src/app/features/books/components/catalog-bulk-action-bar/` _(new standalone floating bottom action bar respecting mobile dock clearance & `env(safe-area-inset-bottom)`)_
- `src/app/features/books/components/{book-grid-card,book-detailed-card,book-compact-row}/` _(optional `selectionMode` & `isSelected` signal inputs with accessible checkbox overlay)_
- `src/app/features/books/services/books.service.ts` _(ACID `removeMany(ids)` alongside `updateMany(books)`)_
- `src/app/core/i18n/domains/books/`

---

## Implementation Plan

1. **Selection State in `BooksPage`:**
   - Add `isSelectionMode = signal(false)` and `selectedBookIds = signal<ReadonlySet<string>>(new Set())` with _"Select all visible"_ and _"Clear selection"_ helpers.
   - Exit selection mode cleanly on Escape or clicking _"Done"_.
2. **Floating Bulk Action Bar:**
   - Display selected count and accessible `>= 44x44px` controls for: Change Status, Add Genre/Tag, Assign Saga, Assign Shelf (wired in Task 27.4), and Delete Selected (with `ConfirmDialogService` + Undo toast).
   - Ensure zero horizontal overflow down to `320px` and strict `reducedMotion` compliance.
3. **ACID Batch Persistence & Unit Tests:**
   - Persist batch updates via `BooksService.updateMany()` and batch deletes via `BooksService.removeMany()` (cascading logs, covers, and eBooks).
   - Add Vitest component/service specs for selection toggling, batch status/tag updates, and batch deletion.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27-power-library-import-rereads-shelves-lending/index.md` (Tier-1 sync) and commit.
