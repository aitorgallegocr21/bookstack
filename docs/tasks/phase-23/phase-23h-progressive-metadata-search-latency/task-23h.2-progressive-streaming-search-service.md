# Task 23H.2: Progressive Streaming `BookMetadataService.searchByQuery()` & On-Demand Edition Enrichment

## Objective

Upgrade `BookMetadataService` so text/title/author searches stream fused, ranked candidates progressively as each provider finishes—delivering first results in ~300–600 ms while preserving full 5-provider cross-edition fusion—and provide an on-demand Open Library work-editions enrichment helper for candidate application.

## Targeted Files

- `src/app/features/books/models/book-metadata.model.ts` (add `MetadataSearchProgress` & `MetadataSearchOptions` types)
- `src/app/features/books/services/book-metadata.service.ts`
- `src/app/features/books/services/book-metadata.service.spec.ts`

## Implementation Specification

1. **Streaming Types (`book-metadata.model.ts`):**
   - Export:
     ```ts
     export interface MetadataSearchProgress {
       candidates: BookMetadataCandidate[];
       completedProviders: number;
       totalProviders: number;
       isFinal: boolean;
     }

     export interface MetadataSearchOptions {
       signal?: AbortSignal;
       onProgress?: (progress: MetadataSearchProgress) => void;
     }
     ```
2. **Progressive `searchByQuery(rawQuery, hints?, options?)` (`book-metadata.service.ts`):**
   - Keep `hints` and `options` optional so all existing callers (`searchByQuery(query)` / `searchByQuery(query, hints)`) continue working with zero breaking changes.
   - If `options?.signal?.aborted` is true at entry, return `[]` immediately.
   - If the query hits `this.queryCache`, invoke `options?.onProgress?.({ candidates: cached, completedProviders: enabledProviders.length, totalProviders: enabledProviders.length, isFinal: true })` and return `cached`.
   - If `isValidIsbn(query)`, forward `options?.signal` to `this.lookupByIsbn(query, options?.signal)` and emit final progress if not aborted.
   - Launch all enabled providers in parallel, passing `options?.signal` to every provider helper.
   - Attach a `.then(..., ...)` settlement handler to **each** provider promise:
     - Track `completedProviders`, `failedProviders`, and a shared `collected: BookMetadataCandidate[]` buffer.
     - Whenever a provider resolves with new candidates (or finishes the final provider) and `!options?.signal?.aborted`, compute:
       ```ts
       const fused = fuseEquivalentCandidates(collected);
       const ranked = rankBalancedCandidates(fused, quotaLimit, expandedOrder);
       ```
       and emit `options?.onProgress?.({ candidates: ranked, completedProviders, totalProviders, isFinal: completedProviders === totalProviders })`.
   - Await all provider promises. If `options?.signal?.aborted`, return `[]` without throwing `LOOKUP_FAILED` and **without** writing partial results into `this.queryCache`.
   - If all providers rejected (and not aborted), throw `BookMetadataError('LOOKUP_FAILED', ...)`.
   - Otherwise, compute the final fused/ranked list, store it in `this.queryCache`, and return it.
3. **On-Demand Edition Enrichment (`enrichCandidateOnApply`):**
   - Add `async enrichCandidateOnApply(candidate: BookMetadataCandidate, signal?: AbortSignal): Promise<BookMetadataCandidate>`:
     - If `this.appPreferences.offlineMode()`, `signal?.aborted`, `!candidate.workKey`, or `(candidate.totalPages && candidate.coverUrl)`, return `candidate` immediately.
     - If `'openlibrary'` is not in enabled providers, return `candidate`.
     - Fetch `fetchOpenLibraryWorkEditions(candidate.workKey, { title: candidate.title, author: candidate.author }, signal)` and merge editions via `mergeCandidates` until `hasAllKeyFields` is satisfied; swallow transient errors and return the best candidate so applying never fails.
4. **ISBN Lookup Signal Forwarding:**
   - Add optional `signal?: AbortSignal` to `lookupByIsbn(rawIsbn: string, signal?: AbortSignal)` and forward it to primary/secondary/cover-probe requests.

## Tests & Verification

- Add unit tests in `book-metadata.service.spec.ts` covering:
  - Progressive emission: a fast provider (e.g., Apple Books resolving immediately) triggers `onProgress` with `isFinal: false` and `completedProviders: 1` BEFORE a slower provider (e.g., Wikidata resolving via deferred Promise) finishes, followed by a fused `isFinal: true` update once the slow provider resolves.
  - Cache hit emits `onProgress` immediately with `isFinal: true` and skips network requests.
  - Aborting `signal` mid-flight suppresses subsequent `onProgress` callbacks, resolves cleanly without `LOOKUP_FAILED`, and does NOT cache partial results in `queryCache`.
  - `enrichCandidateOnApply` fetches `workEditions` when `workKey` is present and `totalPages`/`coverUrl` is missing, skips when already complete or offline, and falls back gracefully on error.
- Run `npm run test:file -- src/app/features/books/services/book-metadata.service.spec.ts` and `npm run verify:quiet`.
- **Tier-1 Doc Sync:** Mark Task 23H.2 `[x]` in `docs/tasks/phase-23/phase-23h-progressive-metadata-search-latency/index.md` and commit.
