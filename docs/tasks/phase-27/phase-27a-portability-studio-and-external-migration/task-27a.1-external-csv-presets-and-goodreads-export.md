# Task 27A.1: External CSV Import Presets (Goodreads, StoryGraph, Calibre) & Goodreads-Compatible CSV Export

## Objective

Enable seamless bidirectional library migration with external reading platforms by auto-detecting and normalizing **Goodreads**, **The StoryGraph**, and **Calibre** CSV exports into valid BookStack `Book` records, and providing a **Goodreads-compatible CSV exporter** (also accepted by The StoryGraph and standard catalog tools) with strict CSV Formula Injection protection.

---

## Target Files & Line Pointers

- `src/app/features/settings/utils/csv-external-presets.utils.ts` _(new pure preset detectors, row normalizers, and Goodreads CSV serializer)_
- `src/app/features/settings/utils/csv-external-presets.utils.spec.ts` _(new comprehensive Vitest suite with anonymized real-world CSV fixtures)_
- `src/app/features/settings/models/data-portability.model.ts` _(L1–L141: add `ExternalCsvPresetId = 'goodreads' | 'storygraph' | 'calibre'` and optional `detectedSourcePreset?: ExternalCsvPresetId` on `ImportPreviewSummary`)_
- `src/app/features/settings/utils/csv-catalog.utils.ts` _(L1–L324: delegate external CSV header detection to `csv-external-presets.utils.ts` before generic fallback, returning `detectedSourcePreset` in parse result)_
- `src/app/features/settings/utils/csv-catalog.utils.spec.ts` _(add delegation & preset-detection integration tests)_
- `src/app/features/settings/services/data-portability.service.ts` _(L1–L715: expose `exportGoodreadsCsvCatalog()` & `downloadGoodreadsCsvCatalog()`, propagate `detectedSourcePreset` in `analyzeImportFile()`)_
- `src/app/core/i18n/domains/settings/settings-portability.i18n.ts` _(add bilingual `es` / `en` strings for detected source badges and Goodreads CSV export feedback)_

---

## Implementation Plan

1. **External Preset Auto-Detection (`csv-external-presets.utils.ts`):**
   - Define `export type ExternalCsvPresetId = 'goodreads' | 'storygraph' | 'calibre';`.
   - Implement `detectExternalCsvPreset(normalizedHeaders: readonly string[]): ExternalCsvPresetId | null`:
     - **Goodreads:** Matches characteristic headers (`book id` + `exclusive shelf` + `my rating`, or `exclusive shelf` + `date read` + `isbn13`).
     - **The StoryGraph:** Matches characteristic headers (`read status` + `star rating` + (`last date read` or `isbn/uid` or `moods`)).
     - **Calibre:** Matches characteristic headers (`title` + `authors` + (`series_index` or `author_sort` or `library_name` or (`isbn` + `publisher` + `tags`))).
2. **Lossless Row Normalizers (Per Preset):**
   - **Goodreads:**
     - Strip Excel formula wrappers (`="9780141036144"` $\to$ `9780141036144`) from `ISBN13` and `ISBN` (prefer `ISBN13` when non-empty).
     - Map `Exclusive Shelf`: `read` $\to$ `completed`, `currently-reading` $\to$ `reading`, `to-read` $\to$ `pending`, `dnf` / `did-not-finish` $\to$ `abandoned`.
     - Map `My Rating` (`1..5`, treating `0` as `undefined`), `Number of Pages` (clamped positive integer), `Year Published` / `Original Publication Year`, `Date Read` (`YYYY/MM/DD` $\to$ `YYYY-MM-DD`), `Publisher`, `Bookshelves` (split comma-separated tags excluding exclusive shelves $\to$ normalized `genre`), and `My Review` / `Private Notes` $\to$ `notes`.
     - Extract optional series hints embedded in Goodreads titles when formatted as `"Book Title (Saga Name, #2)"` $\to$ `title`, `series`, `seriesOrder` cleanly without breaking titles lacking series parentheses.
   - **The StoryGraph:**
     - Map `Read Status`: `read` $\to$ `completed`, `currently-reading` $\to$ `reading`, `to-read` $\to$ `pending`, `did-not-finish` $\to$ `abandoned`.
     - Map `Star Rating` (supports half/quarter stars like `4.5`, `4.25` $\to$ rounded/clamped to BookStack's `BookSchema` rating bounds).
     - Map `ISBN/UID`, `Format` (`paperback`/`hardcover`/`ebook`/`audiobook` $\to$ `formats`), `Last Date Read` (`YYYY/MM/DD` $\to$ `YYYY-MM-DD`), `Moods` + `Tags` $\to$ normalized `genre`, `Review` $\to$ `notes`.
   - **Calibre:**
     - Map `title`, `authors` (normalize `&` separators cleanly), `isbn` (also check `identifiers` for `isbn:...` if `isbn` is empty), `series` & `series_index` (positive number), `tags` $\to$ normalized `genre`, `rating` (handle Calibre's `0..10` or `0..5` scale cleanly), `publisher`, `pubdate` (extract 4-digit year), and `comments` (strip HTML tags safely $\to$ `synopsis`).
3. **Goodreads-Compatible CSV Exporter (`exportBooksToGoodreadsCsv`):**
   - Generate RFC 4180 CSV with standard Goodreads headers:
     `Book Id,Title,Author,ISBN,ISBN13,My Rating,Publisher,Binding,Number of Pages,Year Published,Date Read,Date Added,Bookshelves,Exclusive Shelf,My Review`
   - Map BookStack `status`: `completed` $\to$ `read`, `reading` $\to$ `currently-reading`, `pending` $\to$ `to-read`, `abandoned` $\to$ `did-not-finish`, `discarded` $\to$ `discarded`.
   - Neutralize **CSV Formula Injection** (`=`, `+`, `-`, `@`, `\t`, `\r`) via the existing safe cell sanitizer on every user-controlled string column (`AGENTS.md` Section 6).
   - Expose `downloadGoodreadsCsvCatalog()` on `DataPortabilityService` downloading `bookstack-goodreads-YYYY-MM-DD.csv`.
4. **Unit & Regression Tests:**
   - Test Goodreads (including `="978..."` ISBN wrappers and `(Series, #1)` title extraction), StoryGraph (half-star ratings, `did-not-finish`, moods/tags), and Calibre (`series_index`, `0..10` rating scale, HTML stripping in `comments`).
   - Test Goodreads CSV export round-trip and CSV formula injection neutralization (`=CMD|...`, `+1`, `-2`, `@SUM`).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/utils/csv-external-presets.utils.spec.ts`
- Run `npm run test:file -- src/app/features/settings/utils/csv-catalog.utils.spec.ts`
- Run `npm run verify:quiet`.
- Check off Task 27A.1 in `docs/tasks/phase-27/phase-27a-portability-studio-and-external-migration/index.md` (Tier-1 sync) and commit (`feat(settings): add Goodreads, StoryGraph & Calibre CSV presets and Goodreads export`).
