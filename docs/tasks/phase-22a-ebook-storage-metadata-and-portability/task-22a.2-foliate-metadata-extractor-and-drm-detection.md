# Task 22A.2: Lazy-Loaded `foliate-js` Metadata/Cover Extractor, DRM Guard & Merge Planner

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Integrate `foliate-js` as a strictly lazy-loaded ES module to extract rich metadata, embedded covers, TOC summaries, and estimated virtual page counts from `.epub`, `.mobi`, `.azw3`/`kf8`, `.fb2`, and `.cbz` files 100% locally in the browser, paired with friendly DRM detection and a pure metadata merge planner.

---

## Target Files & Line Pointers

- `package.json` / `package-lock.json` — Install `foliate-js` (verify esbuild/Angular 22 bundling keeps it out of the initial chunk via dynamic `import()`).
- `src/app/features/books/services/ebook-metadata-extractor.service.ts` _(New)_ — Lazy-loaded `foliate-js` parser extracting `EbookExtractedMetadata` + optimized cover data URL (`ImageOptimizerService`) + DRM detection.
- `src/app/features/books/utils/ebook-metadata-merge.utils.ts` _(New)_ — Pure helper functions: `detectEbookFormat(file)`, `estimateVirtualPages(book)`, `buildEbookMetadataMergePlan(existingBook, extracted, preferences)`, and `applyEbookMetadataMergePlan(bookPatch, plan, selectedFields)`.
- `src/app/features/books/services/ebook-metadata-extractor.service.spec.ts` _(New)_ — Unit tests covering format detection, EPUB metadata/cover extraction, DRM error detection, and fallback behavior.
- `src/app/features/books/utils/ebook-metadata-merge.utils.spec.ts` _(New)_ — Unit tests verifying `'ask'`, `'fill-empty'`, `'never'`, and `ebookPreservePhysicalPages` rules.

---

## Functional & Architectural Requirements

1. **Strict Lazy Loading (Zero Initial Bundle Impact):**
   - Load `foliate-js` modules exclusively via dynamic `import(...)` inside `EbookMetadataExtractorService` so initial app startup (`main.js`) gains `0 kB`.
   - Ensure zero CDN fetches (100% offline/PWA safe).
2. **Format Detection & Supported Extensions:**
   - Map file extensions (case-insensitive) to `EbookFormat`:
     - `.epub` $\to$ `'epub'`
     - `.mobi`, `.prc` $\to$ `'mobi'`
     - `.azw3`, `.kf8` $\to$ `'azw3'`
     - `.fb2`, `.fb2.zip` $\to$ `'fb2'`
     - `.cbz` $\to$ `'cbz'`
   - Reject unsupported formats (e.g., `.pdf`, `.acsm`, `.kfx`) with a clear typed error (`UNSUPPORTED_FORMAT` or `DRM_PROTECTED`).
3. **DRM Detection:**
   - Inspect EPUB `META-INF/encryption.xml` (distinguishing standard font obfuscation like Adobe/IDPF font mangling from content encryption) and MOBI/AZW3 DRM header flags.
   - If content DRM is detected, abort cleanly with typed error `DRM_PROTECTED` so the UI displays a helpful message explaining that only DRM-free files are supported.
4. **Metadata, Cover & Virtual Page Extraction:**
   - Extract and sanitize:
     - `title`, `author` (join multiple creators cleanly), `isbn` (normalized via `isbn.utils.ts` if present in `identifier`), `publisher`, `publicationYear` (validated via `temporal-bounds.utils.ts`), `language`, `synopsis` (stripped of unsafe HTML tags), `genres` (normalized via `tag-normalization.utils.ts`), `seriesName` + `seriesVolume` (from EPUB `belongs-to-collection` / Calibre `calibre:series` meta tags if available).
     - `coverDataUrl`: extract cover `Blob` via `book.getCover()`, then compress through `ImageOptimizerService` using the user's configured max dimension and quality settings.
     - `estimatedPages`: prefer embedded EPUB `pageList` length when available; for `.cbz`, use total comic page image count; otherwise compute a deterministic character/section estimate (~1,200 characters per virtual page, minimum `1`).
     - `tocCount` / `chapterTitles` preview (lightweight summary).
5. **Pure Merge Planner (`buildEbookMetadataMergePlan`):**
   - Compares each extractable field (`title`, `author`, `coverUrl`, `totalPages`, `isbn`, `publisher`, `publicationYear`, `genre`, `series`, `notes`/synopsis) against an optional `existingBook`.
   - Default selection rules:
     - **New book (`existingBook === null`):** All extracted non-empty fields default to selected (`checked: true`), with `totalPages` flagged with an explicit source selector (`ebook-estimate` vs. `manual-physical` vs. `metadata-lookup`).
     - **Existing book (`existingBook !== null`):**
       - If `ebookMetadataMergePolicy === 'never'`: no fields selected; skip modal and attach binary directly.
       - If `ebookMetadataMergePolicy === 'fill-empty'`: auto-select ONLY empty fields on `existingBook` (and NEVER overwrite `totalPages` when `ebookPreservePhysicalPages` is `true` and `existingBook.totalPages > 0`); apply automatically without blocking modal.
       - If `ebookMetadataMergePolicy === 'ask'` (default): pre-select empty fields; keep already-populated fields unchecked by default, and keep `totalPages` unchecked with a `"Physical pages preserved"` badge whenever `ebookPreservePhysicalPages` is `true` and `existingBook.totalPages > 0`.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/books/utils/ebook-metadata-merge.utils.spec.ts`.
- Run `npm run test:file -- src/app/features/books/services/ebook-metadata-extractor.service.spec.ts`.
- Run `npm run verify:quiet` and inspect build chunk output to confirm `foliate-js` is in a lazy chunk.
- Update Task 22A.2 checkbox in `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md` (Tier 1 sync).
