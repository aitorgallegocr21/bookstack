# Task 23H.1: Tiered Provider Timeouts, Wikidata SPARQL Optimization, `AbortSignal` Propagation & Non-Blocking Open Library Search

## Objective

Eliminate unnecessary latency inside the provider HTTP layer (`metadata-providers.utils.ts`) and add clean `AbortSignal` cancellation support across all metadata fetch helpers before introducing progressive streaming in Task 23H.2.

## Targeted Files

- `src/app/features/books/utils/metadata-providers.utils.ts`
- `src/app/features/books/utils/metadata-providers.utils.spec.ts` (new or update existing spec coverage)

## Implementation Specification

1. **Tiered Provider Timeouts (`metadata-providers.utils.ts`):**
   - Keep `export const DEFAULT_METADATA_TIMEOUT_MS = 6500;` for backwards compatibility.
   - Export explicit tiered constants:
     - `PRIMARY_METADATA_TIMEOUT_MS = 4500` (used for Open Library, Google Books, Apple Books).
     - `SECONDARY_METADATA_TIMEOUT_MS = 3500` (used for Wikidata SPARQL, Internet Archive, Crossref).
   - Apply the corresponding timeout in each provider search helper so slow/hung secondary APIs fail fast without holding open connections or UI indicators for 6.5 s.
2. **Composable `AbortSignal` Support in `fetchJsonWithTimeout` & `probeOpenLibraryIsbnCover`:**
   - Extend signature: `fetchJsonWithTimeout(url: string, timeoutMs = DEFAULT_METADATA_TIMEOUT_MS, externalSignal?: AbortSignal): Promise<unknown>` (and similarly for `probeOpenLibraryIsbnCover`).
   - If `externalSignal?.aborted` is already `true`, throw an `AbortError` (`new DOMException('The operation was aborted.', 'AbortError')`) immediately without calling `fetch()`.
   - Forward external abort events to the internal `AbortController` (registering an `{ once: true }` `'abort'` listener and removing it in `finally` alongside `clearTimeout` to prevent listener leaks).
   - Add optional `signal?: AbortSignal` parameter to all exported provider functions (`fetchOpenLibrarySearchCandidates`, `fetchGoogleBooksSearchCandidates`, `fetchAppleBooksSearchCandidates`, `fetchWikidataSearchCandidates`, `fetchArchiveAndCrossrefCandidates`, `fetchOpenLibraryWorkEditions`, `fetchOpenLibraryIsbnCandidate`, `fetchOpenLibraryIsbnBatch`, `fetchGoogleBooksIsbnCandidate`, `fetchWikidataIsbnCandidates`, `fetchCrossrefIsbnCandidates`, `probeOpenLibraryIsbnCover`).
3. **Wikidata SPARQL Performance Fix (`buildWikidataTitleSearchSparql`):**
   - Replace `?item wdt:P31/wdt:P279* wd:Q571 .` (expensive transitive subclass traversal in Blazegraph) with:
     ```sparql
     VALUES ?bookType { wd:Q571 wd:Q7725634 wd:Q47461344 wd:Q3331189 }
     ?item wdt:P31 ?bookType .
     ```
   - Keep all existing `OPTIONAL` fields (`author`, `pages`, `pubDate`, `publisher`, `isbn13`, `isbn10`, `series`, `seriesOrdinal`, `image`), `mwapi:language "es"`, and `LIMIT 6` unchanged.
4. **Decouple Blocking `fetchOpenLibraryWorkEditions` from `fetchOpenLibrarySearchCandidates`:**
   - Remove the sequential `fetchOpenLibraryWorkEditions(top.workKey, ...)` call from inside `fetchOpenLibrarySearchCandidates` so Open Library returns its search hits immediately in 1 HTTP round-trip (or 2 only when structured `title+author` yields 0 hits and falls back to broad `q`).
   - Keep `fetchOpenLibraryWorkEditions` exported intact for ISBN lookups (`lookupByIsbn`) and for on-demand enrichment in Task 23H.2.

## Tests & Verification

- Add unit tests verifying:
  - `fetchJsonWithTimeout` rejects immediately when passed an already-aborted `AbortSignal` (without calling `fetch`) and aborts an in-flight `fetch` when `controller.abort()` is triggered.
  - `buildWikidataTitleSearchSparql` emits `VALUES ?bookType` and does NOT emit `wdt:P279*`.
  - `fetchOpenLibrarySearchCandidates` returns base candidates without firing a secondary `/editions.json` request even when `totalPages` or `coverUrl` is missing.
  - Existing `book-metadata.service.spec.ts` remains green (updating any test that previously expected `searchByQuery` to eagerly call `editions.json`, moving that expectation to Task 23H.2's on-demand helper if needed).
- Run `npm run test:file -- src/app/features/books/utils/metadata-providers.utils.spec.ts`, `npm run test:file -- src/app/features/books/services/book-metadata.service.spec.ts`, and `npm run verify:quiet`.
- **Tier-1 Doc Sync:** Mark Task 23H.1 `[x]` in `docs/tasks/phase-23/phase-23h-progressive-metadata-search-latency/index.md` and commit.
