# Task 20B.2: Proportional Hybrid Page Distribution & Inferred Daily Sessions Engine

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P1 (Core Analytics Accuracy)
- **Status:** Completed

---

## 1. Problem Statement

Currently, `AnalyticsService.hybridDataset` (`src/app/features/analytics/services/analytics.service.ts:305-325`) dumps **all** unlogged pages of a book (`effectivePages - loggedForBook`) onto a single `fallbackIso` day (`endDate || updatedAt || createdAt`). This causes:

- Distorted period page counts when a book spans across months or years (e.g., started in December, finished in January — all unlogged pages land in January).
- Artificial single-day spikes in the 365-day heatmap, velocity chart, and weekday pace.
- Under-counted active reading days, reading streaks, and session counts for users who track books with start/end dates or partial logs.

---

## 2. Target Files & Line Pointers

- **New pure utility:** `src/app/features/analytics/utils/hybrid-distribution.utils.ts` + `hybrid-distribution.utils.spec.ts`
- `src/app/features/analytics/services/analytics.service.ts` (L66–L97 interfaces; L274–L408 `hybridDataset`; L410–L520 `kpiSummary`; heatmap, weekday pace, session depth, and `getBooksForDrilldown` date filter)
- `src/app/features/analytics/services/analytics.service.spec.ts`

---

## 3. Implementation Requirements

### A. Pure Proportional Distribution Utility (`hybrid-distribution.utils.ts`)

Create a deterministic, pure function `buildHybridReadingEntries(books, parsedLogs, referenceDate)` that returns both explicit logged entries and inferred daily session entries (`isInferred: boolean`):

1. **Case 1 — Fully Logged Books (`loggedForBook >= effectivePages`):**
   - Count exact `ReadingLog` entries on their exact `isoDate`s. No inferred entries are generated.
2. **Case 2 — Unlogged Books with a Date Span (`loggedForBook === 0`, `effectivePages > 0`):**
   - Determine the book's reading window `[spanStart, spanEnd]`:
     - `completed`: `[startDate, endDate]` (if both valid and `startDate <= endDate`).
     - `reading`: `[startDate, referenceIso]` (clamped if `startDate > referenceIso`).
     - `abandoned` (with `currentPage > 0`): `[startDate, endDate || updatedAt]` if valid.
     - Single-date fallback (only `endDate` or `updatedAt`/`createdAt` exists, or `startDate === endDate`): 1-day span on that anchor date.
   - Distribute `effectivePages` **uniformly across every calendar day** in `[spanStart, spanEnd]` using exact integer division:
     - `base = Math.floor(total / numDays)`
     - `remainder = total % numDays`
     - Distribute `+1` page evenly (or to the first/last `remainder` days) so `sum(distributed) === effectivePages` with zero rounding loss.
     - Skip days that would receive `0` pages if `numDays > effectivePages` (or assign `1` page to `effectivePages` evenly spaced days across the span so every distributed day has `pages >= 1`).
   - Mark each generated day as an **active reading session** (`countsAsSession: true`, `isInferred: true`).
3. **Case 3 — Partially Logged Books (`0 < loggedForBook < effectivePages`):**
   - Preserve all explicit `ReadingLog` entries on their exact dates untouched.
   - Compute `remainingPages = effectivePages - loggedForBook`.
   - Compute the book's effective span `[spanStart, spanEnd]` (expanding to encompass min/max log dates if `startDate`/`endDate` are missing or narrower).
   - Identify **unlogged days** in `[spanStart, spanEnd]` (days that do NOT already have a `ReadingLog` for this book).
   - If unlogged days exist, distribute `remainingPages` uniformly across those unlogged days (each counting as an active reading session).
   - If all days in the span already have logs (e.g., 1-day read with partial log), add `remainingPages` onto the span's anchor day (`endDate || lastLogDate || fallbackIso`) without double-counting an extra session if a log already exists on that date.
4. **Safety Guards & Edge Cases:**
   - Validate all dates against `isValidReadingActivityYear(year, referenceDate)` so corrupt/antique dates never generate bogus ranges.
   - Cap maximum inferred span length (e.g., `MAX_INFERRED_SPAN_DAYS = 366`) — if a book's span exceeds 366 days without logs (e.g., a book left open for 3 years), distribute over the trailing `366` days ending at `spanEnd` (or fall back safely) to prevent O(N) memory/CPU blowups.
   - Never generate entries for `pending` books with `currentPage === 0`.
   - Handle `completed` books where `currentPage === 0 && totalPages > 0` by using `totalPages` as `effectivePages`.

### B. Downstream Integration in `AnalyticsService`

1. **Period-Accurate Pages, Velocity, Heatmap, Streaks & Weekday Pace:**
   - Because each distributed day produces a `HybridPageEntry` with its exact `date`, `monthKey`, and `year`, period filtering (`current-year`, `specific-year`, `last-12-months`, `all-time`) automatically attributes only the days falling inside the selected window!
   - Count inferred daily entries as active reading sessions in `activeDaysCount`, `totalSessionsCount`, `weekdayPace`, `heatmapData`, and `currentStreak`/`longestStreak` (while keeping `timeMinutes` strictly derived from explicit `ReadingLog.durationMinutes` so adaptive time disclosure remains honest).
2. **Date Drilldown Alignment (`kind: 'date'`) & Inferred-Day Indicator:**
   - Update `getBooksForDrilldown({ kind: 'date', date })` so clicking any heatmap cell with inferred daily reading returns the book(s) that contributed pages on that date (not only raw `ReadingLog`s).
   - Expose `hasInferredActivity?: boolean` (and/or `isFullyInferred?: boolean`) on `AnalyticsHeatmapCell` so `ActivityHeatmapWidgetComponent` can render a subtle **"Estimated" / "Estimado"** pill in the interactive day detail strip when a day's pages come solely from automatic proportional distribution (distinguishing manual `ReadingLog` days from inferred days).

---

## 4. Verification & Regression Tests

- Comprehensive unit tests in `hybrid-distribution.utils.spec.ts` covering:
  - Fully logged book (no inference).
  - Unlogged completed book spanning 10 days (exact integer sum, 10 active sessions).
  - Cross-year book (Dec 27 – Jan 5) splitting pages accurately across two years.
  - Partially logged book (e.g., 300 pages total, 100 logged over 2 days, 200 distributed across remaining 8 days).
  - `effectivePages < numDays` (no zero-page phantom sessions).
  - Invalid/inverted dates, antique typo years, and `> 366`-day span safety cap.
- Update `analytics.service.spec.ts` to verify period totals, heatmap cells, streaks, and date drilldown with inferred sessions.
- Run `npm run test:file` and `npm run verify:quiet`.
