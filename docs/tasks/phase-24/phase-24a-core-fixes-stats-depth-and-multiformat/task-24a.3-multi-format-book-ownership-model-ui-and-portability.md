# Task 24A.3: Multi-Format Book Ownership (`formats[]`), UI, Analytics & Portability

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — well-specified schema, UI, filter, and portability extension

---

## Objective

Evolve BookStack from single-format books to simultaneous multi-format ownership (e.g., Physical + eBook + Audiobook on the same book), with 100% backward-compatible migration of legacy single `format` data, automatic `ebook` addition when attaching an eBook file, multi-format counting in `/stats` Format Distribution, and lossless JSON/CSV/`.ZIP` export/import.

---

## Scope & Implementation Details

### 1. Domain Model, Zod Schema & Normalization SSOT

- **Inspect & Update:**
  - `src/app/domain/books/models/book.model.ts`
  - `src/app/domain/books/schemas/book.schema.ts`
  - Create or extend a dedicated pure helper (e.g., `src/app/domain/books/utils/book-format.utils.ts`)
- **Requirements:**
  - Add `formats?: (BookFormat | string)[]` to `Book` and `BookCreateDto` while keeping legacy `format?: BookFormat | string` optional for backward compatibility.
  - Enforce Zod bounds on `formats` (e.g., `.max(10)` entries, bounded string/id/name lengths per `AGENTS.md` Section 6).
  - Implement SSOT helpers:
    - `getBookFormats(book)`: returns deduplicated normalized format list from `book.formats` (falling back to `[book.format]` when `formats` is absent/empty).
    - `withAddedBookFormat(book, format)`: immutably appends a format without duplicates and keeps `format` synced to the primary (first) format for legacy consumers.
  - Ensure `BooksService` and import/migration paths normalize legacy books seamlessly with zero data loss.

### 2. Multi-Select Format UI & Auto-Add `ebook` on Attachment

- **Inspect & Update:**
  - Book form fields component (`src/app/features/books/components/modals/book-form-fields/` or equivalent)
  - `src/app/features/reader/services/reader-persistence.service.ts` (`attachEbook`)
  - `src/app/features/books/utils/ebook-metadata-merge.utils.ts`
  - `src/app/core/i18n/es.ts` & `src/app/core/i18n/en.ts`
- **Requirements:**
  - Replace single-format radio/select with accessible multi-select toggle pills (`role="group"`, `aria-pressed`, keyboard operable, $\ge 44\times44\text{px}$ touch targets, `reducedMotion`-compliant) allowing any combination of formats (e.g., Physical / Paperback / Hardcover, eBook, Audiobook).
  - When attaching a local eBook file to a book, automatically include `ebook` in `Book.formats` (preserving any existing formats such as Physical or Audiobook).
  - Display subtle multi-format pills/badges on Book Detail and compact indicators on Book Cards without causing mobile overflow down to `320px`.

### 3. Catalog Filters, `/stats` Format Distribution & JSON/CSV/`.ZIP` Portability

- **Inspect & Update:**
  - Catalog filter pipeline (`src/app/features/books/services/` & `catalog-filter.model.ts`)
  - `src/app/features/analytics/utils/analytics-distributions.utils.ts` & `analytics-period.utils.ts`
  - CSV & Backup export/import utilities (`csv-catalog.utils.ts`, backup services)
- **Requirements:**
  - **Catalog Filter (`/books`):** Filtering by a format (e.g., `eBook`) matches any book whose `getBookFormats(book)` includes that format.
  - **Analytics (`/stats` Format Distribution):** Count **each owned format** on multi-format books (a book owned in both Physical and eBook increments both Physical and eBook bars), and ensure drill-down for a format returns all books owning that format.
  - **Portability:**
    - JSON & `.ZIP` backups serialize and validate `formats[]` losslessly while still importing legacy single-`format` backups cleanly.
    - CSV export writes all formats joined cleanly (e.g., `physical | ebook`) with CSV formula-injection neutralization preserved, and CSV import parses both multi-format (`|`, `;`, `,`) and legacy single-format values.

---

## Verification & Tests

- **Unit Tests:**
  - `book.schema.spec.ts` (multi-format validation + legacy single `format` backward compatibility)
  - `book-format.utils.spec.ts` (deduplication, `withAddedBookFormat`, primary format fallback)
  - `ebook-metadata-merge.utils.spec.ts` / `reader-persistence.service.spec.ts` (attaching an eBook auto-adds `ebook` while preserving `physical`)
  - Analytics Format Distribution & drill-down specs (multi-format book counted in each owned format)
  - CSV / JSON backup round-trip specs
- **Verification Gate:**
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 24A.3 `[x]` in `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` and commit with `feat(books): add multi-format book ownership with analytics and portability support`.
