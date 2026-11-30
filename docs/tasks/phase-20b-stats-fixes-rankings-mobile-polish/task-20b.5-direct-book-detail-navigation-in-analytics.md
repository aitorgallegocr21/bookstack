# Task 20B.5: Direct Book Detail Navigation Across All Analytics Modals & Widgets

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P1 (UX & Navigation Continuity)
- **Status:** Completed

---

## 1. Problem Statement

Currently, clicking a book in `AnalyticsDrilldownModalComponent` or `PersonalRecordsWidgetComponent` navigates to `/books?q=<title>`, but `BooksPage` only reads `?genre=` from query parameters and ignores `?q=` and `?bookId=`. As a result, clicking a book from `/stats` drops the user on the unfiltered catalog instead of opening the book's detail view.

---

## 2. Target Files & Line Pointers

- `src/app/features/analytics/pages/stats-page/stats-page.ts` (L105–L120 `handlePersonalRecordBookSelected`, `handleDrilldownBookSelected`)
- `src/app/features/analytics/pages/stats-page/stats-page.html` (L160–L203 modal host region)
- `src/app/features/analytics/components/analytics-drilldown-modal/analytics-drilldown-modal.html` (L69–L133 book rows)
- `src/app/features/analytics/components/analytics-drilldown-modal/analytics-drilldown-modal.ts`
- `src/app/features/books/pages/books-page/books-page.ts` (L76–L112 `queryParams` effect & `openDetailModal`)
- `src/app/features/books/components/book-detail-modal/book-detail-modal.ts` & `.html` (verify clean reuse from `/stats`)

---

## 3. Implementation Requirements

### A. Recommended Dual-Flow UX (In-Place Detail Modal + Catalog Deep-Link)

1. **Direct `<app-book-detail-modal>` in `/stats` (Primary Interaction):**
   - In `StatsPage`, maintain `selectedDetailBookId = signal<string | null>(null)` and compute `selectedDetailBook = computed(() => ...)` from `BooksService.books()`.
   - Render `@defer (when selectedDetailBook()) { <app-book-detail-modal ... /> }` in `stats-page.html` (alongside `@defer` support for `<app-book-edit-modal>` / `<app-reading-log-editor>` or a clean "Open in Catalog" deep-link button so users can inspect every detail without losing their `/stats` period, scroll position, or drilldown context!).
   - When clicking a book inside `AnalyticsDrilldownModalComponent`, close the drilldown (or stack cleanly with proper `UiStateService` scroll-lock reference counting) and open `<app-book-detail-modal>` for that exact `Book`.
   - Wire every book-clickable surface in `/stats` to `openBookDetail(bookId)`:
     - `AnalyticsDrilldownModalComponent` (every book row)
     - `PersonalRecordsWidgetComponent` (longest book, highest-rated book, fastest read, longest read, oldest/newest publication)
     - `TopBooksRankingWidgetComponent` (`top-longest-books` & `top-rated-books`)
     - Any book-level highlight in `ReadingHabitsSectionComponent` / `LengthLongevityWidgetComponent` where a single book is referenced.
2. **Deep-Link Support in `BooksPage` (`/books?bookId=<id>&q=<query>`):**
   - Update `BooksPage` (`books-page.ts:80-87`) to also handle:
     - `?bookId=<id>`: automatically opens `BookDetailModalComponent` for that book if found in `BooksService.books()`, and clears `bookId` from the URL (`replaceUrl: true`) when the modal closes so refreshing does not unexpectedly re-open it.
     - `?q=<text>`: syncs `CatalogFilterService` search query when navigated with `?q=`.
   - Inside `AnalyticsDrilldownModalComponent`, keep the footer CTA "Open in catalog" (`/books?...`) working cleanly, and optionally add a subtle external/catalog link icon on rows or inside `BookDetailModal` if helpful.

---

## 4. Verification & Regression Tests

- Unit/integration tests in `stats-page.spec.ts` verifying clicking a book in:
  - `AnalyticsDrilldownModalComponent` opens `<app-book-detail-modal>` for that exact book.
  - `PersonalRecordsWidgetComponent` opens `<app-book-detail-modal>`.
  - `TopBooksRankingWidgetComponent` opens `<app-book-detail-modal>`.
- Unit tests in `books-page.spec.ts` verifying `?bookId=<id>` opens `BookDetailModalComponent` and `?q=<text>` filters the catalog.
- Run `npm run verify:quiet`.
