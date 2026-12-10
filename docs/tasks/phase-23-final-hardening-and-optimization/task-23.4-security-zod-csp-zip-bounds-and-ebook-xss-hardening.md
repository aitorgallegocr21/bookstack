# Task 23.4: Security Hardening (Zod `jitless` CSP, Schema Bounds, ZIP Bomb Guards, eBook XSS & `offlineMode`)

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 2 (Security, CSP, Zod & Input Guards) — resolves `tmp/IssueCSP.log` & `tmp/localhost-*.log` (`foliate-js` sandbox + XSS)
- **Status:** Pending

---

## Objective

Close every identified security vulnerability and browser CSP/sandbox console warning: disable Zod v4 JIT `new Function()` probing under strict CSP, enforce complete `.max()` bounds across all Zod schemas, harden `zip-archive.utils.ts` against ZIP bombs and path traversal, eliminate the critical Same-Origin XSS vector inside `foliate-js` eBook iframes (plus suppress Chromium's `allow-scripts` + `allow-same-origin` warning on non-WebKit browsers), and seal the 2 remaining `offlineMode` network leaks.

---

## Detailed Requirements

### 1. Eliminate Zod v4 CSP Eval Violation (`tmp/IssueCSP.log`)

- Call `z.config({ jitless: true })` at the top of `src/main.ts` (before `bootstrapApplication`) and in `src/test-setup.ts`.
- Keep `src/index.html` strict CSP untouched (zero `'unsafe-eval'`).

### 2. ZIP Bomb, Entry Count & Path Traversal Hardening (`zip-archive.utils.ts` + `DataPortabilityService`)

- In `src/app/features/settings/utils/zip-archive.utils.ts`:
  - Add typed `ZipArchiveError` (`code`: `'INVALID_ZIP' | 'ENTRY_LIMIT_EXCEEDED' | 'ENTRY_SIZE_EXCEEDED' | 'TOTAL_SIZE_EXCEEDED' | 'PATH_TRAVERSAL' | 'CRC_MISMATCH' | 'UNSUPPORTED_COMPRESSION'`).
  - Enforce explicit constants (overridable via optional `ReadZipOptions` for unit testing):
    - `MAX_ZIP_ENTRIES = 10_000`
    - `MAX_ZIP_ENTRY_BYTES = 120 * 1024 * 1024` (120 MiB)
    - `MAX_ZIP_TOTAL_UNCOMPRESSED_BYTES = 250 * 1024 * 1024` (250 MiB)
  - Inside `inflateRawBytes(compressed, maxBytes)`, abort the stream immediately via `await reader.cancel()` when `totalLength > maxBytes` (preventing memory exhaustion before buffering).
  - Track cumulative uncompressed bytes across **both** `STORE_METHOD` and `DEFLATE_METHOD` entries.
  - Reject any ZIP path containing `..` path segments, drive letters, or `\0` null bytes inside `normalizeZipPath()`.
- In `DataPortabilityService` / `zip-backup.utils.ts`:
  - Enforce `MAX_BACKUP_FILE_BYTES` inside the service layer (`analyzeImportFile`, `analyzeImportZipFile`, `decryptBackupFile`), not only in `DataPortabilitySectionComponent`.
  - Validate imported eBook `item.mimeType` against `EBOOK_MIME_TYPES` whitelist and reject traversal paths in manifest entries; cap rehydrated cover image binary bytes before `binaryToDataUrl()`.

### 3. Complete Zod Schema Bounds & Missing Schema Unit Specs

- `src/app/features/settings/schemas/backup.schema.ts`:
  - `L57`: Cap `EncryptedBackupEnvelopeSchema.ciphertext` with `.max(140_000_000)`.
  - `L36-38`: Cap `BackupPreferencesSchema.confirmSuppressions` with `.max(16)`.
  - `L76`: Cap `BackupEbookManifestEntrySchema.sizeBytes` with `.max(1_073_741_824)` and align `fileName` (`500`) / `bookId` (`128`) bounds with `ebook.schema.ts`.
  - `L375-376`: In `parseBackupJson(raw)` for legacy raw `Book[]` arrays, enforce `raw.length <= MAX_BACKUP_RECORDS` before `filterBooks(raw)`.
- `src/app/core/schemas/app-preferences.schema.ts`:
  - `L180`: Cap `lastBackupExportedAt` with `z.string().max(64).nullable()`.
  - `L138-146`: Slice `raw.slice(0, 64)` in `normalizeMetadataProviders(raw)`.
- `src/app/core/schemas/analytics-layout.schema.ts`:
  - `L33-45`: Slice `raw.slice(0, 64)` in `normalizeAnalyticsWidgetSlots(raw)`.
- `src/app/features/books/schemas/book-metadata.schema.ts`:
  - Add defensive `.max()` caps across all external API schemas (Open Library Bibkey/Search/Editions, Google Books, Wikidata SPARQL, Apple Books, Internet Archive, Crossref): e.g. `MAX_API_ITEMS = 100`, `MAX_API_ARRAY = 50`, `MAX_API_STRING = 2_000`, `MAX_API_PAGES = 100_000`; cap `parsePositiveInt` at `100_000`.
- Add the 2 missing unit test files:
  - `src/app/core/schemas/app-preferences.schema.spec.ts`
  - `src/app/features/books/schemas/ebook.schema.spec.ts`

### 4. Eliminate Same-Origin eBook XSS & Chromium `foliate-js` Sandbox Warning

- Create **`src/app/features/reader/utils/foliate-sanitizer.utils.ts`** (pure, thoroughly unit-tested):
  - `sanitizeEbookDocumentMarkup(markup: string, mimeType: string): string`: parses XHTML/HTML/SVG with `DOMParser`, removes all `<script>`, `<iframe>`, `<object>`, `<embed>`, `<applet>`, `<base>`, and `<meta http-equiv="refresh">` elements, strips all `on*` event handler attributes and `javascript:`/`vbscript:`/`data:text/html` URIs across `href`/`src`/`xlink:href`/`action`/`formaction`, and injects `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline' blob:; img-src blob: data:; font-src blob: data:; media-src blob: data:;" />` into `<head>` (or root element).
  - `attachEbookSanitizer(book: FoliateBook): void`: attaches a `'data'` listener on `book.transformTarget` (EPUB) AND wraps `section.load` for non-EPUB formats (MOBI/AZW3/FB2/CBZ) so every rendered chapter is sanitized and CSP-locked before `URL.createObjectURL()`.
- Update `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts:299-325` to construct the book via `makeBook(normalizedFile)`, invoke `attachEbookSanitizer(book)`, and pass the sanitized `book` to `view.open(book)`.
- Add idempotent **`scripts/patch-foliate-sandbox.mjs`** wired to `"postinstall"` in `package.json`:
  - Patches `node_modules/foliate-js/paginator.js:234` and `node_modules/foliate-js/fixed-layout.js:87` to detect WebKit/Safari (`/^((?!chrome|android).)*safari/i.test(navigator.userAgent)`) and set `sandbox="allow-same-origin"` on Chromium/Firefox (eliminating the Chromium sandbox escape warning) while preserving `allow-same-origin allow-scripts` strictly on Safari/WebKit (where the injected `<meta CSP script-src 'none'>` + sanitizer still blocks all script execution).
  - Run the script immediately during Task 23.4 and document it cleanly.

### 5. Seal Remaining `offlineMode` & Image Pipeline Guards

- `src/app/features/books/services/image-optimizer.service.ts:70-118`:
  - Return `''` immediately if `this.appPreferences.offlineMode()` is `true`.
  - Validate `isSafeCoverUrl(trimmed)` before `fetch()`.
  - Check `Content-Length` header and `blob.size <= this.maxInputSizeBytes` before constructing `File`.
- `src/app/core/services/cover-color.service.ts:241-275`:
  - Skip remote `http(s):` cover extraction (returning deterministic fallback hue) when `this.preferences.offlineMode()` is `true`.
  - Add a `5000ms` timeout guard to `extractDominantHue()` so hung remote images release their concurrency slot cleanly.

---

## Target Files & Line Pointers

- `src/main.ts` (`L1-5`), `src/test-setup.ts` (`L1-28`)
- `src/app/features/settings/utils/zip-archive.utils.ts` (`L181-321`) & `zip-archive.utils.spec.ts`
- `src/app/features/settings/services/data-portability.service.ts` / `zip-backup.utils.ts`
- `src/app/features/settings/schemas/backup.schema.ts` (`L30-95`, `L370-390`) & `backup.schema.spec.ts`
- `src/app/core/schemas/app-preferences.schema.ts` (`L135-190`)
- `src/app/core/schemas/analytics-layout.schema.ts` (`L30-55`)
- `src/app/features/books/schemas/book-metadata.schema.ts` (`L13-38`, `L125-860`)
- `src/app/features/books/schemas/ebook.schema.ts` (`L1-22`)
- `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts` (`L290-335`)
- `src/app/features/books/services/image-optimizer.service.ts` (`L70-118`)
- `src/app/core/services/cover-color.service.ts` (`L241-275`)
- `package.json` (`scripts`), `scripts/patch-foliate-sandbox.mjs` (new)

---

## Acceptance Criteria & Verification

- Dedicated regression unit tests verify:
  - Oversized Deflate ZIP bomb aborts streamingly with `ZipArchiveError('ENTRY_SIZE_EXCEEDED' | 'TOTAL_SIZE_EXCEEDED')`, excessive entries throw `ENTRY_LIMIT_EXCEEDED`, and `../evil.txt` throws `PATH_TRAVERSAL`.
  - `foliate-sanitizer.utils.spec.ts` verifies `<script>`, `onerror`, `javascript:` href, `<iframe>`, and `<meta http-equiv="refresh">` are stripped and `<meta CSP script-src 'none'>` is injected.
  - `ImageOptimizerService` and `CoverColorService` issue zero outbound fetches when `offlineMode` is `true` and enforce timeouts / byte caps.
  - `app-preferences.schema.spec.ts` and `ebook.schema.spec.ts` pass.
- `node scripts/patch-foliate-sandbox.mjs` is idempotent (re-running exits 0 with no duplicate edits).
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
