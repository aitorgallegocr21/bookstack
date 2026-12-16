# Task 25A.2: Smarter Book Metadata Matching, Language Scoring & Synopsis Extraction

- **Phase:** 25A — Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — multi-provider scoring heuristics, Zod schemas, and fusion logic

---

## Objective

Upgrade BookStack's 5-source metadata lookup engine (`Open Library`, `Google Books`, `Wikidata`, `Apple Books ES`, `Internet Archive / Crossref`) to rank editions more intelligently (better title/subtitle/author matching, UI language prioritization, richer field completeness scoring) and extract clean editorial `synopsis` text that auto-fills `Book.synopsis` without overwriting personal notes.

---

## Scope & Implementation Details

### 1. Candidate Model & Provider Extraction

- **Inspect & Edit:**
  - `src/app/features/books/models/book-metadata.model.ts`
  - `src/app/features/books/schemas/metadata/*.ts` (Open Library, Google Books, Apple Books, Wikidata)
  - `src/app/features/books/utils/metadata-providers.utils.ts`
- **Requirements:**
  - Add optional `synopsis?: string` and `language?: string` to `BookMetadataCandidate`.
  - Extract and sanitize plain-text editorial descriptions (stripping HTML tags/entities safely, normalizing whitespace, truncating safely within schema bounds) from Google Books (`volumeInfo.description`), Apple Books (`description`), and Open Library (`description` string or `{ value }` object during `enrichCandidateOnApply()`).
  - Extract ISO-639 language hints (`volumeInfo.language`, Open Library `language[]`, Apple Books locale) so the ranking engine can favor editions matching the active UI language (`es` or `en`) when relevance scores tie.

### 2. Smarter Matching, Deduplication & Fusion Scoring

- **Inspect & Edit:**
  - `src/app/features/books/utils/metadata-fusion.utils.ts`
  - `src/app/features/books/services/book-metadata.service.ts`
  - `src/app/features/books/utils/book-form.utils.ts` (`buildMetadataFormPatch`)
  - `src/app/features/books/components/form/book-metadata-lookup/book-metadata-lookup.{ts,html}`
- **Requirements:**
  - Upgrade candidate scoring in `metadata-fusion.utils.ts` to combine:
    1. Exact/primary title & subtitle similarity (handling leading articles like _El/La/The_, punctuation, and edition suffixes like `(Edición ilustrada)` or `[Tapa dura]`).
    2. Author surname + token overlap scoring (tolerating inverted `Last, First` formats and middle initials).
    3. Field completeness bonus (`coverUrl`, `totalPages`, `isbn`, `synopsis`, `genres`, `seriesName`).
    4. Soft language affinity bonus matching the user's current `I18nService` locale (`es` / `en`) without hiding valid English/original editions.
  - Fuse `synopsis` into the merged candidate (preferring the cleanest description matching the active locale).
  - Update `buildMetadataFormPatch()` so applying a metadata candidate populates `synopsis` (respecting existing non-empty user synopsis unless explicitly overwritten) and never touches personal `notes`.
  - Preserve strict `appPreferences.offlineMode()` checks and `AbortSignal` cancellation on all network calls (`AGENTS.md` Section 6).

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/features/books/utils/metadata-fusion.utils.spec.ts`: Add tests for subtitle/edition-noise normalization, inverted author names, locale affinity tie-breaking, and `synopsis` fusion.
  - `src/app/features/books/utils/metadata-providers.utils.spec.ts`: Verify HTML stripping and safe plain-text extraction for Google Books, Apple Books, and Open Library descriptions.
  - `src/app/features/books/utils/book-form.utils.spec.ts`: Verify `buildMetadataFormPatch()` fills `synopsis` while leaving `notes` untouched.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/books/utils/metadata-fusion.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25A.2 `[x]` in `docs/tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md` and commit with `feat(metadata): improve book matching scoring, language affinity and synopsis extraction`.
