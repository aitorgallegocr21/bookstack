# Task 25B.3: Unified Notes, Quotes & Bookmarks UI in `BookDetailModal` & `/reader/:id` Sync

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium) — bidirectional `/reader/:id` CFI sync, deep-linking, and modular annotation panel UI

---

## Objective

Build a clean, modular unified annotations experience inside `<app-book-detail-modal>` (create, edit, filter, favorite, delete Notes, Quotes, and Bookmarks; jump directly to `/reader/:id?cfi=...` for eBook locations) and synchronize `/reader/:id` (`ReaderPersistenceService` & `ReaderBookmarksDrawerComponent`) with `ReadingAnnotationsService` so bookmarks and quick quotes/notes saved in the reader immediately appear in Book Detail and vice versa.

---

## Scope & Implementation Details

### 1. Modular `BookAnnotationsSectionComponent` (`@features/books/`)

- **Create:**
  - `src/app/features/books/components/modals/book-annotations-section/book-annotations-section.{ts,html}`
- **Inspect & Edit:**
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.{ts,html}`
  - `src/app/core/i18n/domains/books/modals.i18n.ts`
- **Requirements:**
  - Render filter chips (`All`, `Quotes`, `Notes`, `Bookmarks`) with live counts and a compact inline Add/Edit composer supporting:
    - Type selector (`quote` | `note` | `bookmark`)
    - Content `<textarea>` (with explicit `id` & `name`)
    - Optional location inputs: `pageNumber` (bounded `0..book.totalPages`) and `chapter` (with explicit `id` & `name`)
    - Optional `commentary` input for quotes/bookmarks
  - Each annotation item displays its type badge, location badge (e.g., `p. 142 · Cap. 7` or `42%`), content (styled with editorial left-border quote typography for `quote`), commentary, Favorite toggle, Edit/Delete actions (with `<app-confirm-dialog>`), **"Export Quote Card"** hook (`exportQuoteCard.emit(annotation)` for Task 25B.5), and—when `annotation.cfi` exists and the book has an attached eBook—a **"Go to reader"** button navigating to `/reader/:bookId?cfi=<encodedCfi>`.
  - Keep `BookDetailModalComponent` lean (`< 400` lines) by delegating the section to `BookAnnotationsSectionComponent`.

### 2. `/reader/:id` Unified Sync & Deep-Link Target (`@features/reader/`)

- **Inspect & Edit:**
  - `src/app/features/reader/services/reader-persistence.service.ts`
  - `src/app/features/reader/pages/reader-page/reader-page.{ts,html}`
  - `src/app/features/reader/components/reader-bookmarks-drawer/reader-bookmarks-drawer.{ts,html}`
  - `src/app/core/i18n/domains/reader.i18n.ts`
- **Requirements:**
  - Refactor `ReaderPersistenceService` bookmark operations to read/write directly through `ReadingAnnotationsService` (creating `type: 'bookmark'` entries with `cfi`, `chapter`, `progressFraction`, and projected `pageNumber`).
  - Allow adding a quick **Quote** or **Note** at the current reader location directly inside `ReaderBookmarksDrawerComponent` (upgraded to show Bookmarks / Notes / Quotes for the active book), immediately visible in `BookDetailModal`.
  - Support `?cfi=<encodedCfi>` query parameter in `ReaderPage` so clicking an annotation's **"Go to reader"** button from `BookDetailModal` (or Dashboard Recall Widget) opens the book directly at that exact CFI location.

---

## Verification & Tests

- **Component & Service Tests:**
  - `src/app/features/books/components/modals/book-annotations-section/book-annotations-section.spec.ts`: Verify CRUD, type filtering, form validation, favorite toggle, and `cfi` reader navigation.
  - `src/app/features/reader/services/reader-persistence.service.spec.ts`: Verify bookmark/quote/note persistence delegates to `ReadingAnnotationsService` and syncs bidirectionally.
  - `src/app/features/reader/pages/reader-page/reader-page.spec.ts`: Verify `?cfi=` query param jumps to the requested CFI location on load.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/books/components/modals/book-annotations-section/book-annotations-section.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25B.3 `[x]` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md` and commit with `feat(annotations,reader): add unified annotations UI in BookDetailModal and sync with eBook reader`.
