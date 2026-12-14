# Task 20B.1: P0 Mobile Viewport Overflow Fix (All Routes + Dock) & Book Card Log Button Overflow

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P0 (Critical Responsive Defect)
- **Status:** Completed

---

## 1. Problem Statement

1. **Global Mobile Layout & Dock Overflow (All Routes):** On mobile viewports (`320px–430px`), pages exhibit overflow that breaks viewport adaptation across all routes (`/`, `/books`, `/series`, `/stats`, `/settings`, `/about`), including the floating `<app-bottom-nav>` dock (shifting/clipping or creating unwanted scroll).
2. **Book Card "Log Reading" Button Overflow (`/books`):** In both `grid` (`BookGridCardComponent`) and `detailed` (`BookDetailedCardComponent`) catalog view modes, the primary "Log" (`Registrar`) button overflows its action bar when the text label is revealed too early relative to the remaining space beside the 3 icon buttons (`view`, `edit`, `delete`).

---

## 2. Target Files & Line Pointers

- `src/styles.css` (L180–L191 `html, body` base layout; L523–L535 `.catalog-card-contain` negative margins)
- `src/app/app.html` (L1–L34 root shell wrapper, `<main>`, `<app-bottom-nav>`)
- `src/app/app.ts` (L73–L87 `mainOffsetClasses`)
- `src/app/core/components/bottom-nav/bottom-nav.html` (L9–L235 fixed dock positioning & sizing)
- `src/app/features/analytics/pages/stats-page/stats-page.html` (L1–L203 Bento grid & page container)
- `src/app/features/analytics/components/analytics-header/analytics-header.html` (L1–L196 period controls & action buttons)
- `src/app/features/books/components/book-grid-card/book-grid-card.html` (L97–L146 bottom quick-actions bar)
- `src/app/features/books/components/book-detailed-card/book-detailed-card.html` (L105–L154 actions row)
- `src/app/features/books/pages/books-page/books-page.html` (L1–L125 catalog container & grid wrappers)
- `tests/e2e/overflow.spec.ts` (mobile viewport overflow E2E checks)

---

## 3. Implementation Requirements

### A. Global Mobile Shell & All-Route Overflow Audit

1. **Root & Base CSS Hardening (`src/styles.css` & `src/app/app.html`):**
   - Replace `height: 100%` on `html, body` with `min-height: 100%` (or `min-height: 100dvh`) and apply `overflow-x: clip` safely on `html, body` and the root shell wrapper in `src/app/app.html` so no child margin, transform, or wide grid can expand the mobile layout viewport or break `position: fixed` dock centering.
   - Ensure `<main>` has `min-w-0 max-w-full` and that mobile padding (`pt-4 pb-24` / `pt-24 pb-6`) reserves safe clearance for `<app-bottom-nav>` including `env(safe-area-inset-bottom)` / `env(safe-area-inset-top)`.
   - Inspect `.catalog-card-contain` (`margin: -6px -4px -10px` in `src/styles.css:523-529`): ensure negative horizontal margins never bleed outside mobile grids (e.g., apply horizontal containment or confine negative horizontal margin to `@media (hover: hover)` / container-safe padding).
2. **Mobile Dock Hardening (`bottom-nav.html`):**
   - Ensure the fixed `<nav>` uses `inset-x-2 mx-auto w-fit max-w-[calc(100%-1rem)]` (instead of `100vw`, which can exceed layout width when scrollbars or viewport shifts occur) so the dock stays strictly centered and never overflows even at `320px`.
   - Verify all 6 dock controls stay `>= 44×44px` on `>= 360px` and fit cleanly within `320px` without horizontal overflow.
3. **Per-Page Mobile Audit:**
   - Audit `/`, `/books`, `/series`, `/stats`, `/settings`, and `/about` at `320px`, `360px`, `375px`, and `390px` (with realistic populated data: books, series, reading logs, analytics widgets).
   - Fix any offending wide flex/grid rows (missing `min-w-0`, unbreakable long labels, `min-w-max` outside scroll containers, or `min-h-screen` causing double vertical scrollbars).

### B. Book Card Quick-Actions Overflow Fix (`/books`)

1. **`BookGridCardComponent` (`book-grid-card.html:98-146`):**
   - Make the action bar (`data-testid="grid-card-quick-actions"`) its own `@container` (or raise the label reveal threshold so `"Registrar"` / `"Log"` only appears when the card is wide enough to fit icon + label + 3×32px buttons + gaps without clipping).
   - Allow the log button to shrink gracefully (`min-w-8 flex-1 max-w-fit overflow-hidden`) instead of forcing `shrink-0` overflow.
2. **`BookDetailedCardComponent` (`book-detailed-card.html:106-154`):**
   - Place `@container` directly on the right-hand actions wrapper (`data-testid="detailed-card-quick-actions"`) rather than measuring against the entire `<article>` (which includes the `w-20`/`sm:w-24` cover!), and reveal the `"Registrar"` / `"Log"` text label only when the action bar itself has sufficient width (e.g., `@[210px]:inline`), with `truncate` safety.
   - Verify zero overflow in both Spanish (`Registrar`) and English (`Log`) across all grid/detailed breakpoints (`320px` to `1600px`).

---

## 4. Verification & Regression Tests

- Add/update component unit specs for `BookGridCardComponent` and `BookDetailedCardComponent`.
- Expand `tests/e2e/overflow.spec.ts` to assert:
  - `document.documentElement.scrollWidth <= window.innerWidth` across all 6 routes with populated library data at `320px`, `375px`, and `390px`.
  - `<app-bottom-nav>` bounding box stays strictly within `[0, viewportWidth]` and within vertical viewport bounds.
  - Book card quick-action buttons stay strictly inside their parent `<article>` bounding box in both `grid` and `detailed` modes.
- Run `npm run verify:quiet` and `npm run test:e2e`.
