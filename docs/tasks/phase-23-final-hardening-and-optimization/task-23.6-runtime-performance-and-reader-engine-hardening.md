# Task 23.6: Runtime Performance, Memoized `Intl`, Reactivity Hygiene & Reader Engine Hardening

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 5 (Runtime Algorithmic Efficiency, Reactivity Hygiene & Leak Prevention) — resolves `tmp/localhost-*.log` (`[Violation] 'setTimeout' handler took <N>ms`)
- **Status:** Completed

---

## Objective

Eliminate main-thread timer violations, redundant all-time `computed()` recalculations, unmemoized `Intl.*` / `.localeCompare()` allocations, timezone drift in monthly pages, `effect()` feedback loops, uncleaned timers/ObjectURLs, and memory/race bugs inside the integrated eBook reader engine (while also decomposing `reader-page.ts` and `ebook-reader-viewport.ts`).

---

## Detailed Requirements

### 1. Eliminate `[Violation] 'setTimeout' handler took <N>ms` Hotspots

- **`SettingsPage` & `computeStorageBreakdown()` (`settings-page.ts:160-164`, `storage-breakdown.utils.ts`):**
  - Gate `refreshStorageBreakdown()` so it only runs when `activeTab() === 'data' || activeTab() === 'advanced'`.
  - Debounce refreshes (`300ms`, cleaned up via `DestroyRef.onDestroy`) and track `ebookStorage.ebookIndex()` + `seriesService.metadata()` in addition to `books()` and `readingLogs()`.
  - Compute `booksMetadataBytes` without calling `JSON.stringify(books)` on multi-MB base64 `coverUrl` strings (omit `coverUrl` during metadata byte sizing and sum `coverUrl.length` / UTF-8 byte lengths separately).
- **`CoverColorService` (`cover-color.service.ts:65-99, 179-189, 400-437`):**
  - Lazy-create `entrySignals` on demand instead of eagerly allocating up to 500 signals synchronously in `hydrateFromStorage()`.
  - Move extraction scheduling out of reactive `computed()` read paths (schedule via `queueMicrotask` / idle queue without allocating reactive nodes during template evaluation).
  - Run `persistToStorage()` inside `requestIdleCallback` (with safe fallback) rather than a raw `setTimeout` handler.

### 2. Signal Graph Separation, Single-Pass $O(N)$ Loops & Structural `equal` Comparators

- **`AnalyticsService` (`analytics.service.ts` + extracted utils):**
  - Split `hybridDataset` into:
    1. `baseHybridData = computed(...)` depending strictly on `books()`, `readingLogs()`, `referenceDate()` (produces `parsedLogs`, `allHybridEntries`, `allCompletedBooks`, `hybridLogsForStreaks`, and **once-computed `streakInfo`**).
    2. `periodDataset = computed(...)` depending on `baseHybridData()` + `periodWindow()`.
  - Wire `allTimeRecords` and `goalProjection` directly to `baseHybridData()` so switching period/year tabs never recomputes all-time hybrid spans or duplicates `calculateStreakInfo()`.
  - Collapse multi-pass `.filter().map().reduce()` chains (`kpiSummary` prev-period delta, `goalProjection`, `backlogAndPublishers`, `topLongestBooks`, `topRatedBooks`) into single-pass `for` loops.
- **`ReadingStatsService` (`reading-stats.service.ts:27-306`):**
  - Split `logMetrics = computed(() => ...)` (depends on `readingLogs()`) from `bookMetrics = computed(() => ...)` (depends on `books()`) so editing a book's notes/cover does not recompute streaks or monthly pages.
  - **Fix timezone bug in `calculateMonthlyPages()` (`L275-282`):** Extract `YYYY-MM` directly via `extractIsoDate(log.date)?.slice(0, 7)` instead of `new Date(log.date).getUTCFullYear()/getUTCMonth()`.
  - Pre-parse sorted dates once into integer epoch-days in `calculateLongestStreak()` instead of allocating `2 * N` `Date` objects inside the loop; collapse `.filter().reduce()` passes in `calculateStreakInfo` and `calculateAnnualProgress`.
- **`CatalogFilterService` & `SeriesService`:**
  - Add `booksSearchIndex = computed(...)` pre-normalizing `title`, `author`, `series`, `publisher`, `format`, and `genreKeys` once when `books()` changes.
  - Pre-normalize `criteria` once per pass and introduce `secondaryFilteredBooks = computed(...)` shared by both `filteredBooks` and `statusCounts` (eliminating 2× catalog scanning).
  - In `SeriesService`, share the secondary-filtered saga list between `filteredSagas` and `statusCounts`, and extract a `sagaTimedMinutesByBook` `computed()` with a structural map `equal` comparator so non-saga / zero-minute reading logs don't trigger full saga rebuilds.
- **Structural `equal` comparators:** Add flat structural `equal` comparators to `ReadingStatsService` summary computeds, `AnalyticsService` (`kpiSummary`, `goalProjection`, `statusDistribution`, `formatDistribution`, `ratingDistribution`, `sessionDepth`, `highlights`, `availableTrendMetrics`), `BooksPage.publicationYearBounds`, and `AppPreferencesService.enabledMetadataProviders`.

### 3. Memoize All `Intl.*`, `toLocaleDateString('sv')` & `.localeCompare()` Hot Loops

- Add a lightweight 64-entry safety cap to caches in `src/app/core/utils/date-formatter.ts`.
- Replace all 5 direct `new Intl.*` allocations with memoized `date-formatter.ts` helpers:
  1. `src/app/features/reader/components/reader-bookmarks-drawer/reader-bookmarks-drawer.ts:74`
  2. `src/app/features/analytics/components/personal-records-widget/personal-records-widget.ts:79`
  3. `src/app/features/analytics/components/activity-heatmap-widget/activity-heatmap-widget.ts:86`
  4. `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.ts:39`
  5. `src/app/features/settings/components/data-portability-section/data-portability-section.ts:120`
- Replace all 3 `new Date().toLocaleDateString('sv')` calls with `formatLocalIsoDate(new Date())`:
  - `books.service.ts:105, 109`, `reader-page.ts:378`, `reader-session-tracker.service.ts:213`.
- Replace all 10 unmemoized `.localeCompare()` calls inside `.sort()` loops with `getLocaleCollator()` in `series.service.ts` (`L355, 449, 478, 507`) and `analytics.service.ts` / extracted analytics utils (`L773, 965, 1244, 1328, 1590, 1603`).

### 4. Reader Engine Decomposition & Lifecycle / Memory Leak Fixes

- Decompose `reader-page.ts` (`761L` $\to$ `~380L`) and `ebook-reader-viewport.ts` (`651L` $\to$ `~380L`):
  - Extract `src/app/features/reader/utils/reader-keyboard.utils.ts`, `reader-bookmarks.utils.ts`, and `reader-iframe-gestures.utils.ts`.
  - Delete dead `applyStyles()` and `buildReaderCss()` (`ebook-reader-viewport.ts:204-231, 448-468`).
- **Fix chapter `Document` retention leak (`ebook-reader-viewport.ts:83, 284-289, 503-607`):** Track cleanup callbacks per active `Document` (`Map<Document, () => void>` or active `renderer.getContents()` diff) and invoke + evict cleanups for detached chapter documents on every `'load'` event instead of retaining all chapters until book close.
- **Eliminate double CSS injection (`ebook-reader-viewport.ts:113-123, 343-358`):** Remove manual `applyLayoutAttributes()`/`applyReaderTypography()` calls right before `isReady.set(true)` so the reactive `effect()` applies them once.
- **Fix `ReaderSessionTrackerService` singleton race & remove unused 1Hz signal tick (`reader-session-tracker.service.ts:30, 100-110, 159-165`):**
  - Guard `stopSession()` with a monotonic `sessionToken` (or scope the service to `ReaderPageComponent` providers) so rapid `/reader/:idA` $\to$ `/reader/:idB` navigation cannot clobber session B.
  - Replace the 1-second `setInterval` writing an unobserved `activeSeconds` signal with timestamp-delta tracking (`Date.now() - resumedAt`) + periodic 60s checkpoint flush.
- **Fix `reader-page.ts` bookmark vs debounced progress write race (`L381-398, L549-584`) & `effect()` dependency leak (`L206-209`):**
  - Re-read the latest book from `booksService.getById(id)` right before applying progress or bookmark updates so an 800ms debounced progress write never clobbers a freshly added bookmark.
  - Wrap `void this.loadReaderContext(id)` inside `untracked()` in the route-param `effect()`.

### 5. Timer, `effect()` & `ObjectURL` Hygiene Across Modals & Downloads

- Clean up `window.setTimeout` handles via `DestroyRef.onDestroy()` in:
  - `book-detail-modal.ts:275`, `book-create-modal.ts:505`, `book-edit-modal.ts:432`, `reading-log-editor.ts:157`, `ebook-attach-modal.ts:369`, `tag-chips-input.ts:110` (also clear on re-focus!), and `ui-state.service.ts:78`.
- Fix `books-page.ts:84-115` query-param `effect()` by wrapping `catalogFilterService` reads in `untracked()` and separating `bookIdParam` handling so URL params never revert subsequent user filter changes.
- Defer `URL.revokeObjectURL(url)` with `setTimeout(..., 1000)` and `try/finally` DOM cleanup in `data-portability.service.ts:1597-1604`, `settings-advanced-section.ts:271-278`, and `reading-card-export.utils.ts:344-352`.

---

## Target Files & Line Pointers

- `src/app/features/settings/pages/settings-page/settings-page.ts` (`L155-185`)
- `src/app/features/settings/utils/storage-breakdown.utils.ts`
- `src/app/core/services/cover-color.service.ts` (`L65-105`, `L175-195`, `L395-438`)
- `src/app/features/analytics/services/analytics.service.ts` & `src/app/features/analytics/utils/*`
- `src/app/features/books/services/reading-stats.service.ts` (`L25-329`)
- `src/app/features/books/services/catalog-filter.service.ts` & `src/app/features/series/services/series.service.ts`
- `src/app/core/utils/date-formatter.ts` (`L1-175`)
- `src/app/features/reader/pages/reader-page/reader-page.ts` (`L1-761`)
- `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts` (`L1-651`)
- `src/app/features/reader/services/reader-session-tracker.service.ts` (`L1-278`)
- `src/app/features/books/pages/books-page/books-page.ts` (`L80-120`, `L160-180`)
- `src/app/core/services/app-preferences.service.ts` (`L35-55`)
- `src/app/features/books/components/{book-detail-modal,book-create-modal,book-edit-modal,reading-log-editor,ebook-attach-modal,tag-chips-input}/*.ts`
- `src/app/features/analytics/components/{activity-heatmap-widget,backlog-publishers-widget,personal-records-widget}/*.ts`
- `src/app/features/settings/components/{data-portability-section,settings-advanced-section}/*.ts`
- `src/app/features/analytics/utils/reading-card-export.utils.ts` (`L340-355`)

---

## Acceptance Criteria & Verification

- `grep -rn "new Intl\.\|toLocaleDateString('sv')\|\.localeCompare(" src/app/ --include="*.ts" | grep -v "spec.ts" | grep -v "date-formatter.ts"` returns **0** matches.
- Regression unit tests cover:
  - `calculateMonthlyPages` local-timezone boundary (e.g. `'2026-03-01T00:30:00'` stays in `'2026-03'`).
  - `AnalyticsService` period switching does not recompute `baseHybridData` / `allTimeRecords`.
  - `ebook-reader-viewport` evicts detached chapter `docCleanups` on chapter change and does not double-apply styles.
  - `ReaderSessionTrackerService` rapid book switch does not clobber the new session.
  - `books-page` user filter change is not reverted by a sticky query param.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
