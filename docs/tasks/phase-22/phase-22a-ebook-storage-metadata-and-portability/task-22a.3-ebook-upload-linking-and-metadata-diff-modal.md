# Task 22A.3: eBook Upload/Link Flow, Metadata Diff Modal & Catalog Indicators

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Provide seamless, ergonomic UI flows to attach an eBook to an existing book or create a new book directly from an eBook file, with a clear field-by-field metadata diff selector, physical vs. eBook page-count choice, and clean catalog/detail indicators.

---

## Target Files & Line Pointers

- `src/app/features/books/components/ebook-attach-modal/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Accessible modal handling drag & drop / file picker (`.epub,.mobi,.azw3,.kf8,.fb2,.cbz`), extraction progress/error states (including DRM notice), per-field `Current vs. eBook` diff checkboxes, and new-book Page Count Strategy.
- `src/app/features/books/components/book-create-modal/` — Add an _"Import from eBook file"_ dropzone/button that extracts metadata, lets the user pick fields & page-count strategy (eBook estimate, manual physical pages, or 5-source metadata lookup to pull physical edition details), and persists the attached binary alongside the newly created book.
- `src/app/features/books/components/book-edit-modal/` — Add an _"eBook File"_ section displaying the linked file (format badge, filename, human-readable size) with actions to **Attach**, **Replace**, or **Remove eBook file** (via `ConfirmDialogService`, preserving book metadata).
- `src/app/features/books/components/book-detail-modal/` — Display attached eBook file summary badge + **Attach / Replace / Remove eBook** action (and prepare the primary CTA slot for Phase 22B's `"Read now"` button).
- `src/app/features/books/components/book-grid-card/`, `book-detailed-card/`, `book-compact-row/` — Show a subtle, accessible format pill (e.g., `EPUB`) when `book.ebook` is attached without causing mobile overflow.
- `src/app/core/i18n/domains/books.i18n.ts` — Add complete bilingual (`es` + `en`) keys for eBook upload, diff modal, page-count strategy, DRM errors, and remove confirmations.

---

## Functional & Architectural Requirements

1. **Modal Ergonomics & Accessibility (`<app-ebook-attach-modal>`):**
   - Uses BookStack's `.modal-backdrop`, `.modal-panel`, `.no-scrollbar`, `.modal-scroll-area`, `UiStateService.acquireScrollLock()` / `releaseScrollLock()`, `Escape` dismissal, programmatic focus via `viewChild()`, and `>= 44×44px` touch targets down to `320px–375px`.
   - Honors `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
2. **Diff & Selection Experience (Existing Book):**
   - When `ebookMetadataMergePolicy === 'ask'`, shows a clean comparison list of extracted fields (`Cover` thumbnail side-by-side, `Title`, `Author`, `Total Pages`, `ISBN`, `Publisher`, `Year`, `Genres`, `Saga`, `Synopsis`).
   - Fields that already exist on the book display `"Current"` vs. `"From eBook"` and remain unchecked by default; `Total Pages` clearly indicates when physical pages are being preserved.
   - Quick toggle buttons: `"Select empty fields only"`, `"Select all"`, `"Attach file only (no metadata)"`.
3. **New Book from eBook — Page Count Strategy:**
   - When creating a new book directly from an eBook file (where no physical page count exists yet), present 3 clear options for `totalPages`:
     1. **Use eBook estimated pages** (default prefilled value from extractor).
     2. **Enter physical edition pages** (inline numeric input right inside the modal/form).
     3. **Search physical edition online** (pre-populates `<app-book-metadata-lookup>` with the extracted ISBN or Title+Author—disabled gracefully when `offlineMode` is enabled—so the user can pull physical page count/cover while keeping the eBook binary attached!).
4. **Replace & Remove Flows:**
   - Replacing an existing eBook prompts confirmation via `ConfirmDialogService` (noting that the previous binary will be replaced) and optionally runs the metadata merge policy.
   - Removing an eBook binary prompts confirmation via `ConfirmDialogService` clarifying that the book card, cover, progress, and reading logs will remain intact.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/books/components/ebook-attach-modal/ebook-attach-modal.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22A.3 checkbox in `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md` (Tier 1 sync).
