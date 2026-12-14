# Task 23G.1: Reference-Counted `CoverBlobService` LRU, LIFO Queue & Card/Pipe Lifecycle Retention

- **Phase:** Phase 23G (`v2.13.1`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Eliminate the infinite cover flickering (LRU thrashing) on `/books` and `/series` when more than `250` books are mounted in the DOM during fast scroll, while keeping `ObjectURL` memory bounded when cards unmount on filter or route changes.

---

## Root Cause Analysis

1. `/books` uses cumulative `IntersectionObserver` windowing (`36 -> 72 -> ... -> 300+` cards stay mounted in the DOM).
2. `CoverBlobService` currently evicts the oldest entry from `objectUrlCache` whenever `size > 250` and calls `this.coverSignals.get(oldestKey)?.set('')`.
3. Because the evicted card is still mounted in Angular, resetting its signal triggers change detection -> `computed(() => coverBlob.getResolvedCover(...))` re-runs -> renders the fallback initial (`''`) AND sees the entry missing from `objectUrlCache` -> queues `getObjectUrl()` again -> loads from IndexedDB -> evicts the next mounted card -> perpetual flickering loop.
4. Additionally, `pendingLoadQueue` uses FIFO (`shift()`), so fast scrolling through hundreds of books forces offscreen cards at the top to load before the cards currently in the viewport.

---

## Target Files & Line Pointers

- `src/app/core/services/cover-blob.service.ts` (L12–92, L347–443)
- `src/app/core/services/cover-blob.service.spec.ts`
- `src/app/shared/pipes/resolve-cover.pipe.ts` (L1–15)
- `src/app/features/books/components/cards/book-grid-card/book-grid-card.ts` (L66–70)
- `src/app/features/books/components/cards/book-detailed-card/book-detailed-card.ts`
- `src/app/features/books/components/cards/book-compact-row/book-compact-row.ts`

---

## Implementation Requirements

1. **Reference Counting in `CoverBlobService`:**
   - Maintain `activeRefCounts = new Map<string, number>()` tracking how many mounted UI consumers currently display each `bookId`.
   - Expose `retainCover(bookId: string): void` and `releaseCover(bookId: string): void`.
   - Update `evictUnretainedOverflow()` (called from `setCachedObjectUrl()` and `releaseCover()`): iterate `objectUrlCache` in insertion (LRU) order and **only evict entries where `(activeRefCounts.get(key) ?? 0) === 0`** until `objectUrlCache.size <= MAX_OBJECT_URL_CACHE_ENTRIES` or no unretained entries remain.
   - Never reset `coverSignals.get(key)?.set('')` for any entry with `refCount > 0`.
   - Reset `activeRefCounts.clear()` inside `revokeAll()`.
2. **LIFO Viewport-First Hydration Queue:**
   - Switch `releaseLoadSlot()` from FIFO (`shift()`) to LIFO (`pop()`) so the most recently requested covers (the cards the user just scrolled to) hydrate first instead of waiting behind hundreds of offscreen cards.
3. **Lifecycle Retention in Consumers:**
   - Update `ResolveCoverPipe` to inject `DestroyRef`, track its currently retained `bookId`, call `retainCover`/`releaseCover` when the target `bookId` changes, and release on `DestroyRef.onDestroy()`.
   - Update `BookGridCardComponent`, `BookDetailedCardComponent`, and `BookCompactRowComponent` to retain the active `idb-cover://` `bookId` via a lightweight `effect()` + `DestroyRef.onDestroy()` cleanup (or switch their templates to `ResolveCoverPipe` if cleaner and consistent with `/series` and `/`).
4. **Unit Regression Tests (`cover-blob.service.spec.ts`):**
   - Verify that when `> MAX_OBJECT_URL_CACHE_ENTRIES` (`250`) covers are actively retained, none of them are evicted or have their signals cleared (zero thrashing).
   - Verify that calling `releaseCover()` on retained entries immediately trims unretained `ObjectURL`s back down to `MAX_OBJECT_URL_CACHE_ENTRIES` and revokes their URLs.
   - Verify that unretained covers still obey the `250`-entry LRU cap as before.
   - Verify LIFO ordering in `pendingLoadQueue` when more than `MAX_CONCURRENT_COVER_LOADS` loads are queued.

---

## Verification

- `npm run test:file -- src/app/core/services/cover-blob.service.spec.ts`
- `npm run verify:quiet`
