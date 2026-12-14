# Task 23F.1: `CoverBlobService` LRU Cap, `content-visibility: auto`, `/series` Windowing & Indexed Command Palette

- **Phase:** Phase 23F (`v2.13.0`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Hydrogen (Medium)

---

## Objective

Eliminate unbounded RAM and DOM/layout growth on large libraries (5,000+ books / 200+ sagas) across cover blob hydration, `/books`, `/series`, and `Ctrl/Cmd+K` Command Palette without changing user-facing visual design.

---

## Target Files & Line Pointers

- `src/app/core/services/cover-blob.service.ts` (L1-370) + `src/app/core/services/cover-blob.service.spec.ts`
- `src/styles.css` (L1-817 — `.catalog-card-contain` / card containment utilities)
- `src/app/features/books/pages/books-page/books-page.html` (L1-204)
- `src/app/features/series/pages/series-page/series-page.ts` (L1-133) & `series-page.html` (L1-181)
- `src/app/features/series/components/series-toolbar/series-toolbar.ts` (L1-278)
- `src/app/core/components/command-palette/command-palette.ts` (L1-237) + `command-palette.spec.ts`
- `src/app/features/books/services/command-palette-data.service.ts` (L1-71)

---

## Implementation Requirements

1. **Bounded LRU `ObjectURL` Cache in `CoverBlobService`:**
   - Enforce a configurable max cache constant (`MAX_OBJECT_URL_CACHE_ENTRIES = 250`).
   - Touch entries on cache hit (`delete` + `set` in `Map` to maintain LRU recency order).
   - When inserting a new `ObjectURL` beyond the cap, evict the least-recently-used entry, call `URL.revokeObjectURL()`, and reset its signal to `''` so re-entering the viewport transparently re-hydrates from IndexedDB.
   - Add a lightweight concurrency cap (e.g., max `8` concurrent IndexedDB blob reads via a small FIFO queue) so scrolling rapidly through hundreds of cards never floods IndexedDB with simultaneous transactions.
2. **CSS `content-visibility: auto` on Catalog & Saga Galleries:**
   - Apply `content-visibility: auto` with sensible `contain-intrinsic-size` hints on `/books` card/row wrappers and `/series` saga cards (preserving `.catalog-card-contain` hover borders and zero clipping).
3. **Progressive Windowing & Debounced Search in `/series`:**
   - Mirror `/books` progressive `IntersectionObserver` windowing in `SeriesPage` (initial `24` sagas, `+24` step on sentinel intersection, resetting to `24` whenever filters/sort change, with fallback when `IntersectionObserver` is unavailable).
   - Debounce interactive search input in `SeriesToolbarComponent` (`120ms`) with `DestroyRef.onDestroy()` timer cleanup.
4. **Pre-Normalized & Debounced `CommandPaletteComponent`:**
   - Pre-compute lowercase/normalized searchable strings per item inside a `computed()` index so keystrokes do not re-normalize thousands of book titles/authors/series on every character.
   - Debounce `query` filtering slightly (`80–100ms`) with `DestroyRef.onDestroy()` cleanup while keeping Escape/Enter/Arrow navigation instantaneous.

---

## Verification & Tests

- Unit tests in `cover-blob.service.spec.ts` verifying LRU eviction revokes old `ObjectURL`s and re-hydrates on subsequent access.
- Unit tests in `series-page.spec.ts` / `series-toolbar.spec.ts` verifying windowing cap & search debounce.
- Unit tests in `command-palette.spec.ts` verifying pre-normalized search matching & debounce cleanup.
- Pass `npm run verify:quiet`.
