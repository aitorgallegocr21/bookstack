# Task 23.2: Service Monolith Decomposition (8 Core & Feature Services)

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 1 (AI Token Hygiene & Monolith Splitting) & Pillar 7 (Clean Architecture)
- **Status:** Pending

---

## Objective

Decompose the 8 largest TypeScript service monoliths (`685L–1,818L`, totaling `8,432L`) into cohesive, pure, single-responsibility utility modules while preserving **100% of existing `@Injectable({ providedIn: 'root' })` public facades and backward-compatible exports**, reducing per-task AI token consumption by 60–80% for all remaining Phase 23 and future phases.

---

## Detailed Requirements

Preserve existing service class names, public methods, signals, and exported symbols (re-export moved pure functions from the original file whenever tests or features import them directly):

1. **`AnalyticsService` (`1,818L` $\to$ `~260–320L`):**
   - Extract pure domain computation modules under `src/app/features/analytics/utils/`:
     - `analytics-period.utils.ts` (period windows, previous comparison windows, `isIsoDateInWindow`, `filterBooksForWindow`, date range helpers)
     - `analytics-kpi.utils.ts` (KPI metrics, previous-period deltas, goal projection, highlights)
     - `analytics-distributions.utils.ts` (genre, format, status, rating, top authors, weekday pace, length/longevity, publication eras, session depth, backlog/publishers)
     - `analytics-records.utils.ts` (all-time personal records, top-longest/top-rated rankings, `getDrilldownBooks`)
   - Keep `AnalyticsService` as a thin reactive Signal graph wiring these pure helpers.
2. **`DataPortabilityService` (`1,606L` $\to$ `~380–420L`):**
   - Extract pure modules under `src/app/features/settings/utils/`:
     - `csv-catalog.utils.ts` (RFC 4180 CSV serializer/parser, formula-injection guard, book row mapper)
     - `zip-backup.utils.ts` (ZIP cover & eBook packing, `rehydrateZipCovers`, `extractZipEbooks`, structured Calibre-style eBook ZIP builder)
     - `backup-merge.utils.ts` (`countBookConflicts`, `buildMergedCollections`, `mergeSeriesMetadata`)
     - `storage-breakdown.utils.ts` (`computeStorageBreakdown`, `resolveStorageHealthStatus`, quota calculations)
   - Keep `DataPortabilityService` focused on reactive Export / Import / Reset / Quota orchestration.
3. **`BookMetadataService` (`1,041L` $\to$ `~280–320L`):**
   - Extract under `src/app/features/books/utils/`:
     - `metadata-fusion.utils.ts` (text normalization, strict title/author verification, candidate completeness scoring, cross-source merging, balanced quota ranking)
     - `metadata-providers.utils.ts` (URL builders, SPARQL query builder, shared `fetchJsonWithTimeout`, and individual Open Library / Google Books / Apple Books / Wikidata / Internet Archive / Crossref fetchers)
   - Keep `BookMetadataService` focused on waterfall orchestration, bounded LRU caches, `offlineMode` guards, and duplicate detection.
4. **`CoverEnrichmentService` (`972L` $\to$ `~420L`):**
   - Extract under `src/app/features/settings/utils/`:
     - `cover-enrichment-merge.utils.ts` (`mergeCandidateIntoBook`, `bookNeedsMoreFields`, `computeMissingCoverSummary`)
     - `cover-visual-assistant.utils.ts` (interactive visual assistant state/queue pure transitions)
5. **`SeriesService` (`833L` $\to$ `~400L`):**
   - Extract `src/app/features/series/utils/series-aggregation.utils.ts` (`buildSagaAggregations`, `buildExistingSeriesOptions`, `computeSagaFacetCounts`).
   - Extract shared `buildReadingYearsByBookMap()` into `src/app/core/utils/temporal-bounds.utils.ts` (standardizing `log.pagesRead > 0` consistency between `CatalogFilterService` and `SeriesService`).
6. **`CatalogFilterService` (`791L` $\to$ `~260L`):**
   - Move the 15 exported pure filter/sort/count functions (`L28-513`) into `src/app/features/books/utils/catalog-filter.utils.ts` and re-export them from `catalog-filter.service.ts` for zero caller churn.
7. **`DataHealthService` (`686L` $\to$ `~260L`):**
   - Extract `src/app/features/settings/utils/data-health-analyzers.utils.ts` (`collectBookIssues`, `collectReadingLogIssues`, `collectDuplicateBookIssues`, `collectFragmentedSagaIssues`, `computeHealthScore`, `scoreBookCompleteness`).
8. **`StorageAdapterService` (`685L` $\to$ `~260L`):**
   - Extract under `src/app/core/utils/`:
     - `indexeddb-client.utils.ts` (low-level IDB open/upgrade, transaction helpers, binary store helpers)
     - `local-storage-prefs.utils.ts` (typed localStorage preference & fallback store helpers)
   - Keep `StorageAdapterService` as the clean DI facade (making Task 23.5's ACID + `ebookMetadata` v4 upgrade surgical and tiny).

_(Note: `reader-page.ts` and `ebook-reader-viewport.ts` decomposition is paired directly with reader hardening in Task 23.6 so those files are touched once.)_

---

## Target Files & Line Pointers

- `src/app/features/analytics/services/analytics.service.ts` (`L1-1818`)
- `src/app/features/settings/services/data-portability.service.ts` (`L1-1606`)
- `src/app/features/books/services/book-metadata.service.ts` (`L1-1041`)
- `src/app/features/settings/services/cover-enrichment.service.ts` (`L1-972`)
- `src/app/features/series/services/series.service.ts` (`L1-833`)
- `src/app/features/books/services/catalog-filter.service.ts` (`L1-791`)
- `src/app/features/settings/services/data-health.service.ts` (`L1-686`)
- `src/app/core/services/storage-adapter.service.ts` (`L1-685`)
- `src/app/core/utils/temporal-bounds.utils.ts`

---

## Acceptance Criteria & Verification

- All 8 refactored service facades are $\le 450$ lines, and every new utility module is $\le 420$ lines.
- Zero behavioral regressions; all existing unit tests pass without needing public API rewrites.
- Add direct unit tests for any newly extracted non-trivial pure utils if not already covered by existing service specs.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
