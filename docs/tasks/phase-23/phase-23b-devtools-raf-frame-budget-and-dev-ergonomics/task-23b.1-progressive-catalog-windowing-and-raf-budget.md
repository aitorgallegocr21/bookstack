# Task 23B.1: Progressive Catalog Windowing, Search Debounce & Post-Paint Frame-Budget Hardening

## Objective

Keep initial, navigation, and typing `requestAnimationFrame` ticks well within the browser frame budget (`< 50ms`) on medium-to-large libraries by rendering `/books` catalog cards progressively in viewport-sized chunks, debouncing rapid omni-search keystrokes, and deferring non-critical `CoverColorService` extraction scheduling until after first paint.

---

## Target Files

- `src/app/features/books/pages/books-page/books-page.ts`
- `src/app/features/books/pages/books-page/books-page.html`
- `src/app/features/books/pages/books-page/books-page.spec.ts`
- `src/app/features/books/components/catalog-toolbar/catalog-toolbar.ts`
- `src/app/features/books/components/catalog-toolbar/catalog-toolbar.spec.ts`
- `src/app/core/services/cover-color.service.ts`
- `src/app/core/services/cover-color.service.spec.ts`

---

## Implementation Plan

1. **Progressive Catalog Windowing in `BooksPage`:**
   - Define `INITIAL_VISIBLE_BOOKS = 36` and `VISIBLE_BOOKS_STEP = 36`.
   - Add `visibleLimit = signal(INITIAL_VISIBLE_BOOKS)`, `visibleBooks = computed(() => this.books().slice(0, this.visibleLimit()))`, and `hasMoreBooks = computed(() => this.books().length > this.visibleLimit())`.
   - Reset `visibleLimit.set(INITIAL_VISIBLE_BOOKS)` whenever `criteria()`, `sortOption()`, or `viewMode()` changes.
   - Bind all three view modes (`grid`, `detailed`, `compact`) in `books-page.html` to `visibleBooks()`.
   - Render an `IntersectionObserver` sentinel (`rootMargin: '400px 0px'`) when `hasMoreBooks()` is `true` that calls `loadMoreBooks()`, with clean teardown in `DestroyRef.onDestroy` and graceful fallback when `IntersectionObserver` is unavailable.
   - Preserve `?bookId=<id>` deep-linking against the full `allBooks()` array so deep-linked books past index `36` open immediately.
2. **Catalog Omni-Search Debounce (`120ms`):**
   - In `CatalogToolbarComponent`, maintain an immediate local `searchDraft` signal bound to the `<input>` so typing feels instantaneous, and debounce emission of `criteriaChange` by `120ms` (flushing immediately on Clear / Enter / Reset and cancelling any pending timer in `DestroyRef.onDestroy`).
3. **Post-Paint `CoverColorService` Yield:**
   - Ensure initial `CoverColorService` queue scheduling yields cleanly via `requestIdleCallback` (`timeout: 500`) or `setTimeout(..., 0)` so canvas extraction never competes with Angular's initial `requestAnimationFrame` DOM flush.
4. **Unit & Component Tests:**
   - Add Vitest specs in `books-page.spec.ts` covering initial `36`-card window, incremental expansion, filter/sort/view reset, and `?bookId=` deep-link past index `36`.
   - Add Vitest specs in `catalog-toolbar.spec.ts` verifying `120ms` debounce and immediate clear/reset flush.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/pages/books-page/books-page.spec.ts`
- Run `npm run test:file -- src/app/features/books/components/catalog-toolbar/catalog-toolbar.spec.ts`
- Run `npm run verify:quiet`
- Update checkbox in `docs/tasks/phase-23/phase-23b-devtools-raf-frame-budget-and-dev-ergonomics/index.md` (Tier-1 sync) and commit.
