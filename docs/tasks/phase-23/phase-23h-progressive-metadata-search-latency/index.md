# Phase 23H: Progressive Metadata Search, Provider Latency Tuning & Abort Cancellation (`v2.13.2`)

- **Status:** In Progress (Planned — Ready for Task 23H.1)
- **Target Version:** `2.13.2` (Patch release via `npm version patch --no-git-tag-version`)
- **Planned Branch:** `perf/phase-23h-progressive-metadata-search-latency`
- **Primary Objective:** Dramatically reduce perceived and actual book metadata search latency (from ~2.5–6.5 s blocking waits down to ~0.3–0.6 s time-to-first-results) **without sacrificing 5-provider search intelligence or cross-edition fusion**:
  1. **Eliminate slowest-provider UI blocking:** Stream progressive fused results from `BookMetadataService.searchByQuery()` via an `onProgress` callback as each provider settles, so fast providers (Apple Books, Google Books) render immediately while slower providers (Open Library, Wikidata, Internet Archive, Crossref) enrich the list seamlessly.
  2. **Remove sequential blocking waterfalls & slow SPARQL scans:** Decouple Open Library `fetchOpenLibraryWorkEditions` from the search critical path (running it on-demand when applying an incomplete candidate), replace Wikidata's expensive `wdt:P31/wdt:P279* wd:Q571` recursive property path with a bounded `VALUES ?bookType` class set, and apply tiered per-provider timeouts.
  3. **Add `AbortController` cancellation & race protection:** Propagate `AbortSignal` end-to-end from `BookMetadataLookupComponent` to `fetchJsonWithTimeout`, aborting superseded searches on re-submit, panel close, or component destroy.

---

## Atomic Task Breakdown

- [ ] **[Task 23H.1: Tiered Provider Timeouts, Wikidata SPARQL Optimization, `AbortSignal` Propagation & Non-Blocking Open Library Search](task-23h.1-provider-timeouts-sparql-and-abort-signal.md)** — Add `AbortSignal` support to `fetchJsonWithTimeout` and all provider fetch helpers in `metadata-providers.utils.ts`; introduce tiered primary/secondary timeouts (`4500ms` / `3500ms`); replace `wdt:P31/wdt:P279* wd:Q571` with bounded `VALUES ?bookType` in `buildWikidataTitleSearchSparql`; decouple `fetchOpenLibraryWorkEditions` from `fetchOpenLibrarySearchCandidates`; and add unit tests.
- [ ] **[Task 23H.2: Progressive Streaming `BookMetadataService.searchByQuery()` & On-Demand Edition Enrichment](task-23h.2-progressive-streaming-search-service.md)** — Extend `searchByQuery()` with optional `{ signal, onProgress }` streaming fused/ranked results as each provider settles; add `enrichCandidateOnApply()` for on-demand Open Library work-editions fallback; ensure aborted searches never pollute `queryCache` or throw `LOOKUP_FAILED`; and add unit tests.
- [ ] **[Task 23H.3: Progressive `<app-book-metadata-lookup>` UI, Abort Lifecycle, i18n, E2E Regressions, `v2.13.2` Bump & Tier-2 Sync](task-23h.3-progressive-lookup-ui-e2e-and-tier2-sync.md)** — Wire progressive rendering, non-blocking source-progress indicator, `AbortController` lifecycle, and `enrichCandidateOnApply()` into `BookMetadataLookupComponent`; add `es`/`en` i18n keys; add component unit tests and Playwright E2E progressive-search regression tests; bump to `v2.13.2`; and complete Tier-2 documentation sync & branch cleanup.

---

## Governance & Quality Gates

- **Rule 11 — Settings Relevance & Reduced-Motion Gate:**
  - _Settings:_ No new `/settings` toggle is needed — progressive streaming, `AbortController` cancellation, and SPARQL optimization strictly improve latency for all users while honoring existing `offlineMode`, `metadataProviders` enable/priority order, and `metadataSearchQuota` settings.
  - _Reduced Motion:_ Any progress spinner or live status indicator in `BookMetadataLookupComponent` MUST honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
- **Offline & Security Compliance (`AGENTS.md` Section 6):** All network calls MUST continue to respect `appPreferences.offlineMode()` and use `credentials: 'omit'` + `referrerPolicy: 'no-referrer'`.
- **Verification Gate:** Every task must pass `npm run verify:quiet`; Task 23H.3 must also pass `npm run test:e2e`.
- **Recommended Model Routing (`AGENTS.md` Section 3):**
  - **Task 23H.1:** Gemini 4 Hydrogen (Medium) — targeted provider utils refactor + unit specs.
  - **Task 23H.2:** Gemini 4 Neon (Medium) — progressive streaming orchestration, abort semantics, and fusion cache safety.
  - **Task 23H.3:** Gemini 4 Neon (Medium) — Angular Signals UI streaming, i18n, Playwright E2E route-timing regressions, and Tier-2 sync.
