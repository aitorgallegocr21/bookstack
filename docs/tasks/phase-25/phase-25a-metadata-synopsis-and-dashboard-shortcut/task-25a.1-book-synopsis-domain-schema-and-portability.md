# Task 25A.1: Dedicated `Book.synopsis` Domain Model, Zod Schema, Forms, Detail View & Portability

- **Phase:** 25A — Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — well-specified model, schema, form, modal, and portability wiring

---

## Objective

Introduce a dedicated, optional `synopsis` field on `Book` so editorial book descriptions are cleanly separated from personal user `notes`, wiring it end-to-end through domain models, Zod validation, Create/Edit forms, Book Detail, eBook metadata extraction, and JSON/CSV/`.ZIP` backups without touching existing `notes`.

---

## Scope & Implementation Details

### 1. Domain Model & Zod Schema (`@domain/books/`)

- **Inspect & Edit:**
  - `src/app/domain/books/models/book.model.ts` (`Book`, `BookCreateDto`)
  - `src/app/domain/books/schemas/book.schema.ts`
  - `src/app/domain/books/models/ebook.model.ts` (`EbookMetadataFieldKey`)
- **Requirements:**
  - Add `synopsis?: string` to `Book` and `BookCreateDto`.
  - Add `synopsis: z.string().max(10_000).optional()` to `BookSchema` (enforcing explicit Zod `.max()` bounds per `AGENTS.md` Section 6).
  - Add `'synopsis'` to `EbookMetadataFieldKey` and map extracted eBook `description` to `synopsis` (instead of overwriting `notes`) in `src/app/features/books/utils/ebook-metadata-merge.utils.ts`.

### 2. Book Forms & Book Detail UI (`@features/books/`)

- **Inspect & Edit:**
  - `src/app/features/books/components/form/book-form-fields/book-form-fields.{ts,html}`
  - `src/app/features/books/utils/book-form.utils.ts`
  - `src/app/features/books/components/modals/book-create-modal/book-create-modal.ts`
  - `src/app/features/books/components/modals/book-edit-modal/book-edit-modal.ts`
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.{ts,html}`
  - `src/app/core/i18n/domains/books/{form,modals}.i18n.ts` (bilingual `es` / `en`)
- **Requirements:**
  - Add a clean `<textarea>` for `synopsis` in `<app-book-form-fields>` with explicit `id` and `name` attributes (`AGENTS.md` Section 6), clear placeholder differentiating editorial synopsis from personal notes, and character counter/limit safety.
  - Display `book.synopsis` in `<app-book-detail-modal>` in its own clearly labeled editorial section above personal `notes`, with clean collapsible "Show more / Show less" truncation for long synopses (`> 400` chars) and zero layout shift.
  - Ensure `reducedMotion` is respected on any expand/collapse transition.

### 3. Data Portability (JSON, CSV, `.ZIP`) & Search Indexing

- **Inspect & Edit:**
  - `src/app/features/settings/utils/csv-catalog.utils.ts`
  - `src/app/features/settings/schemas/backup.schema.ts` (verify `BookSchema` propagation)
  - `src/app/features/books/utils/catalog-filter.utils.ts` (keep `synopsis` optional/non-breaking)
- **Requirements:**
  - Include `synopsis` column in RFC 4180 CSV export/import with CSV Formula Injection neutralization (`=`, `+`, `-`, `@`).
  - Guarantee legacy backups without `synopsis` import cleanly without warnings or data loss.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/domain/books/schemas/book.schema.spec.ts` (or existing schema spec): Validate `synopsis` acceptance, `.max()` rejection, and backward compatibility when omitted.
  - `src/app/features/books/utils/ebook-metadata-merge.utils.spec.ts`: Verify eBook `description` maps to `synopsis` and never overwrites personal `notes`.
  - `src/app/features/settings/utils/csv-catalog.utils.spec.ts`: Verify CSV round-trip of `synopsis` including formula-injection sanitization and multiline quotes.
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`: Verify separate rendering of `synopsis` and `notes`, plus long-synopsis toggle.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/utils/csv-catalog.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25A.1 `[x]` in `docs/tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md` and commit with `feat(books): add dedicated book synopsis field across domain, UI and backups`.
