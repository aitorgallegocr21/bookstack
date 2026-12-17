# Task 26B.1: `discarded` Book Status, `discardReason`, `SeriesMetadata.userStatus` Domain, Zod & Portability

- **Phase:** 26B — Discarded / Vetoed Books & Discontinued Sagas
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — well-specified domain model, Zod schema, i18n, and backup portability updates

---

## Objective

Extend the core book and series domain models, Zod schemas, display metadata, i18n dictionaries, and JSON/CSV/`.ZIP` portability layer to support the 5th `BookStatus` (`'discarded'`), optional `Book.discardReason`, and `SeriesMetadata.userStatus` (`'active' | 'dropped'`) with 100% backward compatibility.

---

## Scope & Implementation Details

### 1. Book & Series Domain Models + Zod Schemas (`@core/` & `@domain/`)

- **Inspect & Edit:**
  - `src/app/core/models/book-status.model.ts`
  - `src/app/domain/books/models/book.model.ts`
  - `src/app/domain/books/schemas/book.schema.ts`
  - `src/app/domain/series/models/series.model.ts`
  - `src/app/domain/series/schemas/series.schema.ts`
  - `src/app/shared/utils/book-display.utils.ts`
- **Requirements:**
  - Add `'discarded'` to `BookStatus`: `'pending' | 'reading' | 'completed' | 'abandoned' | 'discarded'`.
  - Add muted neutral/slate styling for `discarded` in `BOOK_STATUS_CONFIG` (clearly distinct from rose `abandoned` and amber `pending`, WCAG AA contrast in both light and dark themes) and add `discarded: 'Descartado'` to `BOOK_STATUS_LABELS`.
  - Add `discardReason?: string` to `Book` and `BookCreateDto`, validated in `BookSchema` with `discardReason: z.string().max(300).optional()`.
  - Add `SeriesUserStatus = 'active' | 'dropped'` to `series.model.ts` and `userStatus?: SeriesUserStatus` to `SeriesMetadata` (defaulting semantically to `'active'` when omitted). Validate in `SeriesMetadataSchema` with `userStatus: z.enum(['active', 'dropped']).optional()`.
  - Update any exhaustive `Record<BookStatus, ...>` maps across `core`, `shared`, `domain`, and `features` so `tsc --noEmit` stays 100% strict with zero `any`.

### 2. Bilingual i18n Dictionaries (`es` & `en`)

- **Inspect & Edit:**
  - `src/app/core/i18n/domains/books/{core,form,filters,modals}.i18n.ts`
  - `src/app/core/i18n/domains/series.i18n.ts`
- **Requirements:**
  - Add localized labels for `discarded` (`Descartado` / `Discarded`), `discardReason` label + placeholder + quick presets (`Saga no continuada` / `Discontinued saga`, `Ya no me interesa` / `No longer interested`, `No es para mí` / `Not for me`), **Reconsider / Move to Want to Read** CTA, discarded duplicate warning copy, and **Discontinue saga / Resume saga** + cascade checkbox copy.

### 3. Data Portability (JSON, CSV, `.ZIP`) & Backward Compatibility

- **Inspect & Edit:**
  - `src/app/features/settings/utils/csv-catalog.utils.ts`
  - `src/app/features/settings/schemas/backup.schema.ts` (verify `BookSchema` & `SeriesMetadataSchema` propagation)
  - `src/app/features/settings/utils/backup-merge.utils.ts`
- **Requirements:**
  - Include `discardReason` in RFC 4180 CSV export/import with CSV Formula Injection neutralization (`=`, `+`, `-`, `@`) and accept `'discarded'` in status import normalization (including Spanish `'descartado'` alias).
  - Verify JSON and `.ZIP` backups round-trip `book.status = 'discarded'`, `book.discardReason`, and `seriesMetadata.userStatus = 'dropped'` cleanly.
  - Guarantee legacy backups without `discardReason` or `userStatus` import with zero validation errors.

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/domain/books/schemas/book.schema.spec.ts`: Verify `'discarded'` status acceptance, `discardReason` `.max(300)` enforcement, and backward compatibility when omitted.
  - `src/app/domain/series/schemas/series.schema.spec.ts`: Verify `userStatus: 'active' | 'dropped'` validation and omission fallback.
  - `src/app/features/settings/utils/csv-catalog.utils.spec.ts`: Verify CSV round-trip of `status: 'discarded'` and formula-sanitized `discardReason`.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/utils/csv-catalog.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26B.1 `[x]` in `docs/tasks/phase-26/phase-26b-discarded-books-and-discontinued-sagas/index.md` and commit with `feat(domain): add discarded book status, discardReason and series userStatus with backup parity`.
