# Task 28B.2: `@defer` Custom Shelves Manager Modal (Cover Previews, 1-Click Filter, ACID Rename & Remove)

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas`
- **Estimated Scope:** Small–medium, atomic (5–6 files)

---

## 1. Objective

Deliver a lazy-loaded (`@defer`) **Custom Shelves Manager Modal** (`CustomShelvesModalComponent`) accessible from the `/books` shelves strip so power users can browse all their custom shelves with cover previews and book counts, filter `/books` to a shelf in 1 click, rename a shelf globally across all assigned books, or remove a shelf tag cleanly (with ACID `BooksService.updateMany()` batching and Undo support).

---

## 2. Target Files & Line Pointers

- `src/app/domain/books/services/books.service.ts` (verify `updateMany()` ACID batch helper & Undo support — add `renameShelf(oldName, newName)` and `removeShelf(name)` domain helpers or call `updateMany()` cleanly)
- `src/app/features/books/components/modals/custom-shelves-modal/` *(new standalone `OnPush` component: `custom-shelves-modal.{ts,html,spec.ts}`)*
- `src/app/features/books/pages/books-page/books-page.{ts,html,spec.ts}` (enable `[showManageButton]="true"` on `<app-catalog-shelves-strip>` and mount `<app-custom-shelves-modal>` inside `@defer (when isShelvesModalOpen())`)
- `src/app/core/i18n/domains/books/books-modals.i18n.ts` (localized `es`/`en` strings for the shelves modal, rename validation, remove confirmation, and toast messages)
- `src/app/core/icons/lucide-icons.ts` (reuse existing `LucideEdit2`, `LucideTrash2`, `LucideCheck`, `LucideX`, `LucideFilter` / `LucideBookOpen`)

---

## 3. Implementation Requirements

1. **Domain-Level Shelf Operations (`BooksService`):**
   - Add two clean, pure-data ACID methods on `BooksService` (or a small helper in `@domain/books/utils/tag-normalization.utils.ts` + `BooksService`):
     - `renameShelf(oldShelf: string, newShelf: string): Promise<number>`:
       - Normalizes `newShelf` via `normalizeShelfTag()`. Rejects empty strings or no-op renames.
       - Finds all books containing a shelf matching `normalizeShelfKey(oldShelf)`, replaces it with `newShelf`, deduplicates via `normalizeShelfList()`, and persists via a single ACID `updateMany()` call (inheriting Undo history + `TabSyncService` broadcast). Returns the number of updated books.
     - `removeShelf(shelf: string): Promise<number>`:
       - Finds all books containing `normalizeShelfKey(shelf)`, strips that shelf tag (preserving all books intact!), and persists via a single ACID `updateMany()` call (with Undo support). Returns the number of updated books.
2. **Create `CustomShelvesModalComponent`** (`src/app/features/books/components/modals/custom-shelves-modal/`):
   - Standalone, `ChangeDetectionStrategy.OnPush`, zero `CommonModule`, zero `transition-all`.
   - Follows Pawlum modal invariants (`AGENTS.md` Section 5 & `CONTEXT.md` ADR 6):
     - `host: { '(document:keydown.escape)': 'onEscape()' }`
     - `UiStateService.acquireScrollLock()` / `releaseScrollLock()` via `DestroyRef.onDestroy()`
     - Programmatic initial focus on close button via `viewChild()`
     - `100dvh` safe container + `.modal-scroll-area` + `>= 44x44px` touch targets on mobile.
   - Displays each custom shelf card (`grid-cols-1 sm:grid-cols-2` inside `max-w-3xl`):
     - Shelf name, book count badge, and stacked mini cover previews (up to 3 books from that shelf, resolved strictly through `ResolveCoverPipe` — never raw `book.coverUrl` — with `loading="lazy" decoding="async"`).
     - **1-Click Filter:** Clicking the shelf body/filter CTA emits `shelfSelected` (`string`), which sets `catalogFilterService.setShelves([tag])`, syncs `?shelf=<tag>`, and closes the modal.
     - **Inline Rename:** Toggle an inline `<input id="shelf-rename-input" name="shelfRename">` (explicit `id` + `name` per Section 6 guardrail) with Save (`Enter`) and Cancel (`Escape`). If renaming into an existing shelf name, merges cleanly via `normalizeShelfList()`. Also updates active filter criteria in `CatalogFilterService` if the renamed shelf was currently selected.
     - **Remove Shelf:** Prompts via `ConfirmDialogService.confirm()` (clarifying that **books will NOT be deleted**, only the shelf label is removed), then calls `booksService.removeShelf(tag)` and clears the shelf from `CatalogFilterService` if it was active. Shows a localized Undo-capable toast via `UiStateService`.
3. **Lazy Mounting in `BooksPage`:**
   - Mount `<app-custom-shelves-modal>` inside `@defer (when isShelvesModalOpen())` so it adds zero bytes to the initial `/books` bundle.
   - Wire `(manageRequested)="openShelvesModal()"` on `<app-catalog-shelves-strip [showManageButton]="true">`.
4. **Settings & Reduced-Motion Governance (`AGENTS.md` Rule 11):**
   - No new `/settings` toggle required.
   - Modal transitions and hover states must honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.

---

## 4. Verification & Tests

- Unit tests in `books.service.spec.ts`:
  - `renameShelf()` updates all matching books in 1 ACID batch, deduplicates merges, and supports Undo.
  - `removeShelf()` strips the shelf tag from matching books without deleting any book.
- Unit tests in `custom-shelves-modal.spec.ts`:
  - Renders shelves with counts and cover previews.
  - Emits `shelfSelected` on 1-click filter.
  - Executes inline rename and remove-shelf flows (with `ConfirmDialogService` mock).
- Run:
  - `npm --prefix pawlum-web run test:file -- src/app/domain/books/services/books.service.spec.ts`
  - `npm --prefix pawlum-web run test:file -- src/app/features/books/components/modals/custom-shelves-modal/custom-shelves-modal.spec.ts`
  - `npm --prefix pawlum-web run verify:quiet`
- Tier-1 Doc Sync: Check `[x]` for Task `28B.2` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md` and commit with `feat(books): add lazy custom shelves manager modal with ACID rename and remove`.
