# Task 27C.3: `BookCreateModal` & `BookEditModal` Wide 2-Column Desktop Layout

## Objective

Expand `BookCreateModal` and `BookEditModal` on wide screens (`max-w-4xl`) and organize `<app-book-form-fields>` into a clean, scannable 2-column desktop workspace that significantly reduces vertical scrolling while preserving effortless single-column ergonomics on mobile devices.

---

## Target Files & Line Pointers

- `src/app/features/books/components/modals/book-create-modal/book-create-modal.html` _(L1–L168: expand `max-w-2xl` -> `max-w-4xl`)_
- `src/app/features/books/components/modals/book-edit-modal/book-edit-modal.html` _(L1–L182: expand `max-w-2xl` -> `max-w-4xl`)_
- `src/app/features/books/components/form/book-form-fields/book-form-fields.html` _(reorganize field groups into balanced 2-column desktop layout)_
- `src/app/features/books/components/form/book-form-fields/book-form-fields.spec.ts`
- `src/app/features/books/components/modals/book-create-modal/book-create-modal.spec.ts`
- `src/app/features/books/components/modals/book-edit-modal/book-edit-modal.spec.ts`

---

## Implementation Plan

1. **Widen Modal Shells (`lg:`):**
   - Upgrade `BookCreateModal` and `BookEditModal` panel width from `max-w-2xl` (`672px`) to `max-w-4xl` (`896px`), keeping `max-h-[90dvh]` and sticky header/footer action bars so Save/Cancel are always reachable without scrolling.
2. **2-Column Desktop Form Architecture in `<app-book-form-fields>`:**
   - Keep the Metadata Lookup / ISBN / eBook import strip cleanly spanning full width at the top of `BookCreateModal` (compact horizontal toolbar on desktop).
   - Organize core fields into a responsive 2-column desktop grid (`grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6` for the top identity block + `lg:grid-cols-2` for secondary editorial sections):
     - **Identity & Cover Band:** Visual cover uploader/preview rail on the left (`lg:w-[240px]`) paired with Title, Author, Status, Rating, Formats, and Page Progress (`currentPage` / `totalPages`) on the right.
     - **Organization & Publishing Band (2 balanced columns on `lg:`):**
       - Left column: Series/Saga selector + volume number, Genres (`<app-tag-chips-input>`), Custom Shelves (`<app-tag-chips-input>`).
       - Right column: ISBN, Publisher, Publication Year, Start/End dates, and Discarded reason (when `status === 'discarded'`).
     - **Editorial Text Band (2 columns on `lg:`):** Synopsis and Personal Notes side by side on desktop (`lg:grid-cols-2`), stacked cleanly on mobile.
3. **Form A11y & Validation Parity:**
   - Ensure every `<input>`, `<textarea>`, and `<app-ui-select>` keeps explicit `id`/`name`, error states, dirty-form guards, and `>= 44px` touch targets on mobile.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/components/form/book-form-fields/book-form-fields.spec.ts`
- Run `npm run test:file -- src/app/features/books/components/modals/book-create-modal/book-create-modal.spec.ts`
- Run `npm run test:file -- src/app/features/books/components/modals/book-edit-modal/book-edit-modal.spec.ts`
- Run `npm run verify:quiet`
- Mark Task 27C.3 `[x]` in `docs/tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md` and commit (`feat(books): widen BookCreateModal and BookEditModal with 2-column desktop form layout`).
