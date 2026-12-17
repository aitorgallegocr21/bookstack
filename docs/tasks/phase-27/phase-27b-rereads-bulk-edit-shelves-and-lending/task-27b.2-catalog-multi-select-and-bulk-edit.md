# Task 27B.2: Catalog Multi-Select & Bulk Edit Mode (`/books`)

## Objective

Enable fast library organization by letting users toggle Selection Mode in `/books`, select multiple books across all 3 view modes (`grid`, `detailed`, `compact`), and apply batch actions (status, genres/tags, saga, shelf, or delete) in a single ACID IndexedDB transaction.

---

## Target Files & Line Pointers

- `src/app/features/books/pages/books-page/books-page.ts` _(L1–L455: add `isSelectionMode`, `selectedBookIds`, select-all-visible, clear-selection, and Escape exit)_
- `src/app/features/books/pages/books-page/books-page.html` _(L1–L204: wire selection mode toggle, pass selection inputs to cards, and mount `@defer` `<app-catalog-bulk-action-bar>`)_
- `src/app/features/books/components/catalog/catalog-toolbar/` _(add Selection Mode toggle button with `>= 44×44px` hit target)_
- `src/app/features/books/components/catalog/catalog-bulk-action-bar/` _(new standalone floating bottom action bar respecting mobile dock clearance & `env(safe-area-inset-bottom)`)_
- `src/app/features/books/components/cards/{book-grid-card,book-detailed-card,book-compact-row}/` _(optional `selectionMode` & `isSelected` signal inputs with accessible checkbox overlay)_
- `src/app/domain/books/services/books.service.ts` _(L1–L333: add ACID `removeMany(ids)` cascading logs, covers, eBooks, and annotations alongside `updateMany(books)`)_
- `src/app/core/i18n/domains/books/`

---

## Implementation Plan

1. **Selection State in `BooksPage`:**
   - Add `isSelectionMode = signal(false)` and `selectedBookIds = signal<ReadonlySet<string>>(new Set())` with _"Select all visible"_ and _"Clear selection"_ helpers.
   - Exit selection mode cleanly on `Escape` or clicking _"Done"_.
2. **Floating Bulk Action Bar (`<app-catalog-bulk-action-bar>`):**
   - Display selected count and accessible `>= 44×44px` controls for: Change Status, Add Genre/Tag, Assign Saga, Assign Shelf (wired in Task 27B.3), and Delete Selected (with `ConfirmDialogService` + 5-second Undo toast).
   - Respect mobile dock position (`DockPositionService`) and `env(safe-area-inset-bottom)` with zero horizontal overflow down to `320px`, and strictly honor `html[data-reduced-motion='reduce']` / `prefers-reduced-motion: reduce`.
3. **ACID Batch Persistence & Unit Tests:**
   - Persist batch updates via `BooksService.updateMany()` (1 IndexedDB transaction, 1 signal emission) and batch deletes via `BooksService.removeMany()` (cascading reading logs, covers, eBooks, and annotations).
   - Add Vitest component/service specs for selection toggling, batch status/tag/saga updates, and batch deletion with cascade cleanup.

---

## Verification & Sync

- Run `npm run test:file` on modified specs (`books.service.spec.ts`, `books-page.spec.ts`, `catalog-bulk-action-bar.spec.ts`).
- Run `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27/phase-27b-rereads-bulk-edit-shelves-and-lending/index.md` (Tier-1 sync) and commit (`feat(books): add catalog multi-select and ACID bulk edit bar`).
