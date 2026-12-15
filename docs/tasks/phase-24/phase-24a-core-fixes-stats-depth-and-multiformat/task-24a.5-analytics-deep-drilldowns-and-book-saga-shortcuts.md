# Task 24A.5: Enriched `/stats` Drill-Down Metrics & Direct Book/Saga Shortcuts

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — structured drill-down models, UI enrichment, and router shortcuts

---

## Objective

Transform `/stats` drill-downs from plain book lists into rich, contextual breakdowns (e.g., clicking a day in the Daily Activity Heatmap displays the exact **pages read per book on that specific day**, reading time, and estimated indicator), and add consistent, accessible direct shortcuts to **Book Detail** and **Saga Detail** across all `/stats` widgets and drill-down rows.

---

## Scope & Implementation Details

### 1. Enriched Drill-Down Data Model (`AnalyticsDrilldownItem`)

- **Inspect & Update:**
  - `src/app/features/analytics/models/analytics.model.ts`
  - `src/app/features/analytics/utils/analytics-records.utils.ts` (`getAnalyticsDrilldownBooks` -> rich item resolver)
  - `src/app/features/analytics/services/analytics.service.ts`
  - `src/app/features/analytics/components/modals/analytics-drilldown-modal/`
  - `src/app/core/i18n/es.ts` & `src/app/core/i18n/en.ts`
- **Requirements:**
  - Introduce `AnalyticsDrilldownItem` wrapping `book: Book` with optional contextual metrics:
    - `pagesInContext?: number` (e.g., pages read on that exact heatmap date, month, or period)
    - `minutesInContext?: number` (time spent on that date/period when logged)
    - `isEstimated?: boolean` (whether the pages came from hybrid estimation vs. explicit session logs)
    - `sagaId?: string` / `sagaName?: string`
  - **Daily Activity Heatmap Drill-Down:** Selecting any active day displays a summary header (date, total pages, total time if logged) and per-book rows showing **exact pages read for each book on that day** (sorted descending by pages read), plus time spent and an `"Estimado"` / `"Estimated"` pill when inferred.
  - **Other Drill-Downs (Authors, Genres, Formats, Ratings, Hall of Fame Ties, Publication Eras, Length Buckets, Velocity Months):** Display relevant contextual badges per row (rating, total pages, completion date, pages in period, saga badge).

### 2. Universal Direct Book & Saga Shortcuts Across `/stats`

- **Inspect & Update:**
  - All interactive widgets under `src/app/features/analytics/components/widgets/` (Hall of Fame, Top Longest & Top Rated Rankings, Highlights, Saga Analytics, Backlog/Publishers, Heatmap, Distributions)
  - `src/app/features/analytics/pages/analytics-page/`
  - `src/app/features/analytics/components/modals/analytics-drilldown-modal/`
  - Verify target deep-link support in `/books` (Book Detail modal via query param/navigation) and `/series` (Saga Detail focus/opening via query param/navigation).
- **Requirements:**
  - Every book reference in Hall of Fame cards, Top Rankings, Highlights, and Drill-Down modal rows provides a clear, keyboard-accessible click-through shortcut to open that **Book's Detail**.
  - Every saga reference in the Saga Analytics widget and any book row belonging to a saga provides a direct click-through shortcut to open that **Saga's Detail** (`/series`).
  - Ensure all interactive targets meet WCAG 2.1 AA ($\ge 44\times44\text{px}$ touch targets, visible focus rings, `aria-label`s), zero horizontal overflow at `320px–375px`, and strict `reducedMotion` compliance (`AGENTS.md` Rule 7 & Rule 11).

---

## Verification & Tests

- **Unit & Component Tests:**
  - Drill-down resolver unit tests verifying exact per-book pages & estimated flags on a multi-book heatmap day (including mixed explicit logs + inferred pages).
  - `AnalyticsDrilldownModal` component spec verifying contextual metrics rendering and Book/Saga shortcut emission/navigation.
  - Widget specs verifying Book/Saga direct links on Hall of Fame, Top Rankings, and Saga Analytics.
- **Verification Gate:**
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 24A.5 `[x]` in `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` and commit with `feat(analytics): enrich drill-down per-book metrics and add direct book/saga shortcuts`.
