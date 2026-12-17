# Task 26B.2: `/books` Discarded Isolation, Reason/Reconsider UI & Duplicate Veto Guard

- **Phase:** 26B — Discarded / Vetoed Books & Discontinued Sagas
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — catalog filter semantics, modal/form flows, and duplicate detector UX

---

## Objective

Integrate `discarded` books cleanly into `/books` by hiding them from the default `"All"` view, exposing them via their own `"Discarded"` status chip with live counter, adding optional `discardReason` and 1-click **Reconsider** controls in forms and `BookDetailModal`, and alerting users if they try to add or scan a book they already discarded.

---

## Scope & Implementation Details

### 1. Catalog Filter Isolation & `"Discarded"` Chip (`@features/books/`)

- **Inspect & Edit:**
  - `src/app/features/books/models/catalog-filter.model.ts` (`StatusCounts`, `CatalogFilterState`)
  - `src/app/features/books/utils/catalog-filter.utils.ts`
  - `src/app/features/books/services/catalog-filter.service.ts`
  - `src/app/features/books/components/toolbar/catalog-toolbar/` (and mobile status menu / chips)
- **Requirements:**
  - Update `StatusCounts` to include `discarded: number`. Keep `all` representing the **active library count** (excluding `discarded` books) so counts stay intuitive and consistent.
  - When `filter.status === 'all'`, exclude books with `book.status === 'discarded'` from the visible catalog list.
  - When `filter.status === 'discarded'`, display only `discarded` books (supporting search, sort, format, genre, and view density modes normally).
  - Add a dedicated **`"Discarded"` / `"Descartados"`** status chip (with live counter) in the desktop toolbar and accessible mobile status selector.
  - Ensure `/books?bookId=<discardedBookId>` deep-links still open `BookDetailModal` cleanly even when the default filter is `'all'`.

### 2. Forms, `BookDetailModal` Reason & 1-Click Reconsider Flow

- **Inspect & Edit:**
  - `src/app/features/books/components/form/book-form-fields/book-form-fields.{ts,html}`
  - `src/app/features/books/utils/book-form.utils.ts`
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.{ts,html}`
- **Requirements:**
  - In `<app-book-form-fields>`:
    - Include `discarded` in the status selector.
    - When `status === 'discarded'`, reveal an optional `discardReason` input (`id="book-discard-reason" name="discardReason"`, `maxlength="300"`) plus clickable quick-reason preset pills (_"Discontinued saga"_, _"No longer interested"_, _"Not for me"_) that populate the input without overwriting user edits unexpectedly.
    - When transitioning away from `discarded` to another status (`pending`, `reading`, `completed`), clear `discardReason` cleanly.
  - In `<app-book-detail-modal>`:
    - When `book.status === 'discarded'`, render a clear, calm banner displaying the saved `discardReason` (if present) and a prominent 1-click **"Reconsider / Move to Want to Read"** button (`>= 44px` touch target) that updates the book to `status: 'pending'` and clears `discardReason` with a confirmation toast.
    - When `book.status === 'pending'`, offer a subtle secondary action (or via Edit) to mark the book as `discarded` cleanly without confusing it with `abandoned`.

### 3. Duplicate Detector Veto Warning

- **Inspect & Edit:**
  - `src/app/features/books/services/book-metadata.service.ts` (`findLocalDuplicate` / duplicate check)
  - `src/app/features/books/components/modals/book-create-modal/book-create-modal.{ts,html}`
- **Requirements:**
  - When `book-create-modal` detects an existing local duplicate whose `status === 'discarded'`, render a distinct warning notice: _"You already marked this book as Discarded"_ + `discardReason` (if set), along with a 1-click **"Reconsider & open"** button (which moves the existing book to `pending`, closes the create modal, and opens its `BookDetailModal`) instead of encouraging a duplicate entry.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/books/utils/catalog-filter.utils.spec.ts`: Verify `'all'` excludes `discarded` books, `'discarded'` returns only `discarded` books, and `StatusCounts.all` vs `StatusCounts.discarded` are exact.
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`: Verify `discardReason` banner renders and clicking **Reconsider** restores `status: 'pending'` and clears `discardReason`.
  - `src/app/features/books/components/modals/book-create-modal/book-create-modal.spec.ts`: Verify discarded duplicate warning renders with reason and **Reconsider & open** action.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/books/utils/catalog-filter.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26B.2 `[x]` in `docs/tasks/phase-26/phase-26b-discarded-books-and-discontinued-sagas/index.md` and commit with `feat(books): isolate discarded books in catalog, add reconsider flow and duplicate veto guard`.
