# Phase 20B: Analytics Fixes, Hybrid Page Distribution, Top Books Rankings & Mobile Overflow Hardening (`v2.6.1`)

- **Status:** Completed
- **Target Version:** `2.6.1`
- **Branch:** `develop`
- **Depends On:** [Phase 20: Expanded Analytics Studio (`/stats`), Customizable Widget Layout, Adaptive Time/Velocity Engine & Genres/Tags Taxonomy (`v2.6.0`)](../phase-20-expanded-analytics-studio/index.md)

---

## 1. Objective

Deliver a comprehensive bug-fix, data-accuracy, analytics-expansion, and mobile-responsiveness stabilization pass following Phase 20 (`v2.6.0`):

1. **Critical Mobile Overflow Remediation (All Routes + Dock) & Book Card Quick-Action Fix (`/books`):**
   - Eliminate layout overflow on mobile viewports (`320px–430px`) affecting all pages (`/`, `/books`, `/series`, `/stats`, `/settings`, `/about`) and the floating mobile dock (`<app-bottom-nav>`), ensuring zero horizontal overflow and clean vertical scroll clearance.
   - Fix the overflowing "Log reading" (`Registrar`) button inside both `BookGridCardComponent` and `BookDetailedCardComponent` action rows so labels only appear when container width guarantees zero overflow.
2. **Proportional Hybrid Page Distribution & Inferred Daily Sessions (`AnalyticsService`):**
   - Replace the single-day fallback dump for unlogged pages with a deterministic, integer-exact daily distribution engine:
     - Books with complete `ReadingLog`s use exact logged dates/pages.
     - Unlogged books with a valid date span (`startDate`..`endDate`, or `startDate`..`referenceDate` for active reads) distribute `effectivePages` uniformly across every day in the span, counting each day as an active reading session.
     - Partially logged books preserve exact logged sessions and distribute remaining unlogged pages uniformly across the remaining unlogged days in the span, counting those days as active sessions.
   - Guard against invalid/inverted dates, absurdly long spans, and out-of-bounds years, align date drilldowns so inferred reading days list the corresponding books, and surface a subtle **"Estimated" / "Estimado"** indicator on inferred-only days in the heatmap detail strip.
3. **Visual & Export Fixes (Heatmap Colors, Backlog ETA Rounding & Interactive Reading Card Export Studio):**
   - Fix `ActivityHeatmapWidgetComponent` referencing non-existent `var(--accent)` instead of `var(--accent-primary)` so all 4 intensity levels render crisp, distinguishable colors in both light and dark themes (and ensure active days with `booksCount > 0` never render uncolored).
   - Fix IEEE-754 floating-point decimal noise (`months % 12` producing `2.3000000000000007`) in `BacklogPublishersWidgetComponent` and `estimateTbrMonthsToClear()`, rounding cleanly to at most 1–2 decimals with consistent unit copy.
   - Fix `StatsPage.handleExportReadingCard()` CSS variable resolution (`--accent` → `--accent-primary`, `--text-ink` → `--text-primary`), capitalize the active-days label, and introduce a `@defer`-loaded **Reading Card Preview Modal** (`<app-reading-card-preview-modal>`) with live Canvas preview and **4 curated visual card themes** (Editorial Light, Obsidian Dark, Warm Parchment, Accent Bold) before downloading the PNG.
4. **Expandable Top Books Ranking Widgets (`top-longest-books` & `top-rated-books`):**
   - Add two new modular Bento widgets to `/stats` (registered in `ANALYTICS_WIDGET_REGISTRY`, `AppPreferencesService`, and Zod layout migration):
     - **Top Longest Books** (ordered by `totalPages` descending, with a `Completed only` / `All` status toggle defaulting to `Completed only` so unread TBR books do not skew the top list).
     - **Top Highest-Rated Books** (ordered by `rating` descending, with the same optional `Completed only` / `All` toggle).
   - Both display the **Top 10** by default with an accessible expand/collapse toggle to view the full ranked list.
5. **Direct Book Detail Access Across All Analytics Surfaces:**
   - Enable opening a book's full detail view (`<app-book-detail-modal>` via `@defer` directly in `/stats` to preserve analytics context, plus `?bookId=` & `?q=` deep-link support in `BooksPage`) whenever a user clicks a book in `AnalyticsDrilldownModalComponent`, `PersonalRecordsWidgetComponent`, or the new Top Books ranking widgets.

---

## 2. Atomic Tasks

- [x] **[Task 20B.1: P0 Mobile Viewport Overflow Fix (All Routes + Dock) & Book Card Log Button Overflow](task-20b.1-mobile-overflow-and-book-card-actions-fix.md)**
- [x] **[Task 20B.2: Proportional Hybrid Page Distribution & Inferred Daily Sessions Engine](task-20b.2-hybrid-page-distribution-and-inferred-sessions.md)**
- [x] **[Task 20B.3: Activity Heatmap Token Fix, Backlog ETA Rounding & Reading Card PNG Contrast Overhaul](task-20b.3-heatmap-colors-backlog-rounding-reading-card-contrast.md)**
- [x] **[Task 20B.4: Expandable Top Books Rankings Widgets (Longest Books & Highest-Rated Books)](task-20b.4-top-books-rankings-widgets.md)**
- [x] **[Task 20B.5: Direct Book Detail Navigation Across All Analytics Modals & Widgets](task-20b.5-direct-book-detail-navigation-in-analytics.md)**
- [x] **[Task 20B.6: Full QA Gate, Mobile & Analytics E2E Regression Suite, `v2.6.1` Bump & Tier 2 Docs Sync](task-20b.6-qa-e2e-regression-and-phase-20b-sync.md)**

---

## 3. Quality & Regression Gate

- Every bug fix must ship with a dedicated Vitest regression test reproducing the exact defect scenario (`AGENTS.md` Rule 4).
- All UI/layout/navigation changes must pass `npm run verify:quiet` and `npm run test:e2e`, including explicit mobile viewport overflow checks (`320px`, `375px`, `390px`) across all 6 routes and the mobile dock.
- All new widgets and hover/motion states must comply with `AGENTS.md` Rule 11 (`reducedMotion`, `adaptiveCoverTint`, and `/settings` layout persistence).
