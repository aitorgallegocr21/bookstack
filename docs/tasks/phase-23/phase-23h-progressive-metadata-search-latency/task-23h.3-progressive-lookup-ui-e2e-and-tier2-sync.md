# Task 23H.3: Progressive `<app-book-metadata-lookup>` UI, Abort Lifecycle, i18n, E2E Regressions, `v2.13.2` Bump & Tier-2 Sync

## Objective

Connect `BookMetadataLookupComponent` to the progressive streaming search API with clean `AbortController` cancellation, show immediate interactive results while slower sources finish in the background, localize the non-blocking progress indicator, add unit + Playwright E2E regression tests, bump to `v2.13.2`, and complete Tier-2 documentation sync & branch cleanup.

## Targeted Files

- `src/app/features/books/components/form/book-metadata-lookup/book-metadata-lookup.ts`
- `src/app/features/books/components/form/book-metadata-lookup/book-metadata-lookup.html`
- `src/app/features/books/components/form/book-metadata-lookup/book-metadata-lookup.spec.ts`
- `src/app/core/i18n/translations/es/books.es.ts`
- `src/app/core/i18n/translations/en/books.en.ts`
- `src/app/core/i18n/i18n.types.ts` (if lookup keys are explicitly typed)
- `tests/e2e/phase-23h-progressive-search.spec.ts` (new)
- Tier-2 Sync files: `package.json`, `package-lock.json`, `docs/TASKS.md`, `docs/tasks/phase-23/phase-23h-progressive-metadata-search-latency/index.md`, `CONTEXT.md`, `README.md`, `README.es.md`

## Implementation Specification

1. **Abort Lifecycle & Race-Condition Guard (`book-metadata-lookup.ts`):**
   - Inject `DestroyRef` and hold a `private activeSearchController: AbortController | null = null` plus a monotonic `private searchSequence = 0`.
   - Implement `private cancelActiveSearch(): void` (aborts `activeSearchController`, sets it to `null`, increments `searchSequence`).
   - Call `cancelActiveSearch()` on:
     - New `onSearchSubmit()` or `executeDirectIsbnLookup()`.
     - Collapsing the panel (`toggleExpanded()` when collapsing, `openTab()` when collapsing).
     - `DestroyRef.onDestroy()`.
2. **Progressive Rendering & Non-Blocking Status (`book-metadata-lookup.ts` & `.html`):**
   - Add signals:
     - `readonly isEnrichingSources = signal(false);`
     - `readonly completedSourcesCount = signal(0);`
     - `readonly totalSourcesCount = signal(0);`
   - In `onSearchSubmit()`:
     - Pass `{ signal, onProgress }` to `bookMetadataService.searchByQuery(query, undefined, { signal, onProgress })`.
     - Inside `onProgress` (only if `sequence === this.searchSequence` and `!signal.aborted`):
       - Update `completedSourcesCount` and `totalSourcesCount`.
       - If `progress.candidates.length > 0`, immediately update `this.results.set(progress.candidates.slice(0, 8))`, set `this.hasSearched.set(true)`, set `this.isSearching.set(false)` (unlocking the UI), and set `this.isEnrichingSources.set(!progress.isFinal)`.
       - If `progress.isFinal`, ensure `this.isSearching.set(false)`, `this.isEnrichingSources.set(false)`, and `this.hasSearched.set(true)`.
   - Keep the Search submit button usable even while `isEnrichingSources()` is true (so the user can immediately refine their query, which aborts the previous background requests).
   - Render a subtle, accessible `role="status" aria-live="polite"` pill above or beside the results list while `isEnrichingSources()` is true (e.g., `Buscando en más fuentes… (2/5)` / `Searching more sources… (2/5)`), with spinner animation neutralized under `html[data-reduced-motion='reduce']` / `prefers-reduced-motion: reduce` (`motion-reduce:animate-none` + global reduced-motion rule).
3. **On-Demand Enrichment on Candidate Apply (`book-metadata-lookup.ts`):**
   - In `applyCandidate()`, call `await this.bookMetadataService.enrichCandidateOnApply(candidate)` before `this.resolveCandidateCover(...)` so Open Library candidates that lacked pages/cover during fast search still get full edition metadata on selection.
4. **i18n (`books.es.ts` & `books.en.ts`):**
   - Add `searchingMoreSources` (e.g. `es`: `'Buscando en más fuentes…'`, `en`: `'Searching more sources…'`).
5. **Unit & Playwright E2E Regressions:**
   - **Unit (`book-metadata-lookup.spec.ts`):**
     - Verify fast first `onProgress` renders results immediately and sets `isEnrichingSources() === true`, then clears `isEnrichingSources()` on `isFinal: true`.
     - Verify submitting a second search aborts the first `AbortSignal` and ignores stale callbacks.
   - **Playwright E2E (`tests/e2e/phase-23h-progressive-search.spec.ts`):**
     - Mock external metadata routes with Playwright `page.route()`: Apple Books / Google Books responding in ~50 ms, Wikidata / Archive / Crossref delayed by ~900 ms.
     - Open "Add Book" -> Search -> assert first result card appears quickly (< 500 ms) while the progressive status indicator (`[data-testid="lookup-enriching-indicator"]`) is visible, then assert the indicator disappears and enriched/additional results appear once slow providers complete.
     - Verify rapid re-search aborts/replaces the previous query cleanly with zero console errors.
6. **Release Bump, Full Verification & Tier-2 Documentation Sync:**
   - Bump version to `2.13.2` via `npm version patch --no-git-tag-version`.
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Complete Tier-2 doc sync (`docs/TASKS.md`, `docs/tasks/phase-23/phase-23h-progressive-metadata-search-latency/index.md` -> `Completed`, `CONTEXT.md`, `README.md`, `README.es.md`).
   - Integrate into `develop`, push to `origin/develop`, and delete the completed `perf/phase-23h-progressive-metadata-search-latency` branch locally and remotely (`AGENTS.md` Rule 5).
