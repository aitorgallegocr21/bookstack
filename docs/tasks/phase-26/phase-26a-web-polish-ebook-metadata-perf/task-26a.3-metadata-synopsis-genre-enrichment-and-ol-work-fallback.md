# Task 26A.3: Full `synopsis` & `genre` Enrichment Engine & Open Library Work Description Fallback

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — multi-provider metadata waterfall, Zod validation, and non-destructive merge logic

---

## Objective

Extend the bulk enrichment engine to non-destructively backfill missing `synopsis` and `genre` fields, and upgrade `BookMetadataService` with an on-demand Open Library `/works/{key}.json` description fallback when search hits omit a description.

---

## Scope & Implementation Details

### 1. Open Library Work Description Fallback (`@features/books/`)

- **Inspect & Edit:**
  - `src/app/features/books/services/book-metadata.service.ts`
  - `src/app/features/books/schemas/metadata/open-library.schema.ts`
- **Requirements:**
  - Add a strict Zod schema for the Open Library `/works/{key}.json` response (`description: z.union([z.string().max(15_000), z.object({ value: z.string().max(15_000) })]).optional()`, `subjects: z.array(z.string().max(120)).max(50).optional()`).
  - Inside `enrichCandidateOnApply()` (and bulk enrichment lookup when `synopsis` is missing), if an Open Library candidate has a `workKey` (e.g., `/works/OL...W`) and no `synopsis` yet, perform a guarded `fetch()` to `https://openlibrary.org${workKey}.json` honoring:
    - `appPreferences.offlineMode()` guard (hard block before any network call).
    - `AbortSignal` propagation and tiered timeout (`3500ms`).
    - Safe plain-text normalization (stripping markdown links/excess whitespace and clamping to `BookSchema`'s `10_000` char bound).
  - Never fail the overall candidate apply if the optional `/works/{key}.json` fetch times out or returns 404.

### 2. Extend Bulk Enrichment Engine for `synopsis` & `genre` (`@features/settings/`)

- **Inspect & Edit:**
  - `src/app/features/settings/models/cover-enrichment.model.ts`
  - `src/app/features/settings/utils/cover-enrichment-merge.utils.ts`
  - `src/app/features/settings/services/cover-enrichment.service.ts`
- **Requirements:**
  - Extend `EnrichableBookField` / missing-field detection to include `'synopsis'` and `'genre'` alongside `'cover'`, `'totalPages'`, `'publicationYear'`, `'publisher'`, `'isbn'`, and `'series'`.
  - Update `buildEnrichmentPatch()` in `cover-enrichment-merge.utils.ts` so:
    - `synopsis` is filled **only** when the existing `book.synopsis` is empty/whitespace and the fetched candidate provides a non-empty normalized synopsis. Never touch `book.notes`.
    - `genre` is filled **only** when `book.genre` is empty (`!book.genre?.length`) and the candidate provides validated, deduplicated genre tags (capped to schema limits).
  - Allow targeted enrichment runs in `CoverEnrichmentService` to filter candidates by specific missing field(s) (e.g., all books missing `synopsis`, or all books missing any metadata field) while preserving pause/cancel, rate limiting, `offlineMode()` enforcement, and incremental `BooksService.updateMany()` ACID batch persistence.
  - Record newly filled `synopsis` and `genre` counts in the enrichment verification report.

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/features/books/services/book-metadata.service.spec.ts`: Verify Open Library `/works/{key}.json` description extraction (both string and `{ value }` shapes), `offlineMode()` blocking, `AbortSignal` cancellation, and graceful timeout fallback.
  - `src/app/features/settings/utils/cover-enrichment-merge.utils.spec.ts`: Verify non-destructive `synopsis` and `genre` backfill (never overwriting existing values or `notes`).
  - `src/app/features/settings/services/cover-enrichment.service.spec.ts`: Verify targeted missing-field filtering (e.g., `synopsis`-only run) and report field counts.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/utils/cover-enrichment-merge.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26A.3 `[x]` in `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` and commit with `feat(metadata): backfill synopsis and genre in enrichment engine with Open Library work fallback`.
