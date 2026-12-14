# Phase 23G: CoverBlob LRU Stability & Analytics/Dialog `idb-cover://` Resolution (`v2.13.1`)

- **Status:** Completed (`v2.13.1` — Patch release fixing catalog cover flickering on >250 books & unresolved `idb-cover://` covers in `/stats` and `ConfirmDialog`)
- **Target Version:** `2.13.1` (Patch release via `npm version patch --no-git-tag-version`)
- **Planned Branch:** `fix/phase-23g-cover-lru-stability-and-stats-covers`
- **Primary Objective:** Eliminate two regressions surfaced after IndexedDB v5/v6 cover Blob offloading and Phase 23F LRU caching:
  1. **Infinite cover flickering (LRU thrashing) on `/books` during fast scroll with >250 books:** Because `/books` uses cumulative progressive windowing (`visibleCount` grows without unmounting earlier cards), evicting the oldest entry from the `250`-entry `CoverBlobService` LRU resets its `coverSignal` to `''`. Still-mounted cards immediately re-evaluate `computed(() => coverBlob.getResolvedCover(...))`, flicker to the fallback initial, and re-enqueue the evicted book from IndexedDB—which evicts another mounted card in a perpetual thrashing loop.
  2. **Broken/unloaded covers in `/stats` widgets & `ConfirmDialog`:** `TopBooksRankingWidgetComponent`, `PersonalRecordsWidgetComponent`, `AnalyticsDrilldownModalComponent`, and `ConfirmDialogComponent` bind `[src]="...coverUrl"` directly instead of resolving `idb-cover://<bookId>` references via `ResolveCoverPipe` / `CoverBlobService`, causing `<img>` elements to fail silently while `BookDetailModalComponent` (which uses `resolveCover`) renders them properly.

---

## Atomic Task Breakdown

- [x] **[Task 23G.1: Reference-Counted `CoverBlobService` LRU, LIFO Queue & Card/Pipe Lifecycle Retention](task-23g.1-cover-blob-refcount-lru-and-lifo-queue.md)** — Add reference counting (`retainCover` / `releaseCover`) to `CoverBlobService` so the `250`-entry LRU only evicts unretained (`refCount === 0`) `ObjectURL`s and automatically trims excess unretained entries on release; switch the hydration queue to LIFO (`pop()`) and skip unretained queued loads so newly scrolled-in covers load immediately; integrate automatic `DestroyRef` retention in `ResolveCoverPipe` and the 3 catalog card components (`BookGridCardComponent`, `BookDetailedCardComponent`, `BookCompactRowComponent`); add unit regression tests.
- [x] **[Task 23G.2: Resolve `idb-cover://` in `/stats` & `ConfirmDialog`, E2E Regressions, `v2.13.1` Bump & Tier-2 Sync](task-23g.2-stats-and-dialog-cover-resolution-and-e2e.md)** — Wire `ResolveCoverPipe` into `TopBooksRankingWidgetComponent`, `PersonalRecordsWidgetComponent` (all 4 record cards), and `AnalyticsDrilldownModalComponent`, and wire `CoverBlobService` directly into `ConfirmDialogComponent` (respecting `@core/*` layer boundaries); add unit and Playwright E2E regression tests covering both `/stats` `idb-cover://` rendering and >260-book `/books` scroll stability; add a 1-line anti-regression guardrail to `AGENTS.md` Section 6; bump to `v2.13.1`; and complete Tier-2 documentation sync & branch cleanup.

---

## Governance & Quality Gates

- **Layer Boundaries (`AGENTS.md` Section 6):** `ConfirmDialogComponent` lives in `src/app/core/components/` and MUST NOT import `ResolveCoverPipe` from `@shared/*`; it must inject `CoverBlobService` from `../../services/cover-blob.service` directly.
- **Zero Thrashing & Memory Hygiene:** Active mounted covers (`refCount > 0`) MUST NEVER be evicted or reset to `''` while mounted; unmounting cards on route change or filter change MUST immediately trim unretained `ObjectURL`s back down to `MAX_OBJECT_URL_CACHE_ENTRIES` (`250`).
- **Verification Gate:** Every task must pass `npm run verify:quiet`; Task 23G.2 must also pass `npm run test:e2e`.
- **Recommended Model Routing (`AGENTS.md` Section 3):**
  - **Task 23G.1 & Task 23G.2:** Gemini 4 Neon (Medium) — reactive Signal lifecycle retention, LRU ref-counting, E2E regressions, and Tier-2 sync.
