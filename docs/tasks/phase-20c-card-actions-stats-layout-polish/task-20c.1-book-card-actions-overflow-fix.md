# Task 20C.1: Fix `/books` Grid & Detailed Card Quick-Action Overflow (Bottom & Horizontal)

## Objective

Eliminate the bottom-margin and horizontal overflow of the quick-log (`+` / `+ Registrar`) button in both `BookGridCardComponent` and `BookDetailedCardComponent` on `/books` across all desktop, tablet, and mobile viewports (`320px–1920px`), while preserving equal-height grid rows and unclipped hover lift/shadow effects.

---

## Target Files & Line Pointers

- `src/app/features/books/components/book-grid-card/book-grid-card.ts` (L17–L26) — Host `class: 'block h-full catalog-card-contain'`
- `src/app/features/books/components/book-grid-card/book-grid-card.html` (L1–L5, L97–L146) — Root `<article>` and `grid-card-quick-actions` bar
- `src/app/features/books/components/book-detailed-card/book-detailed-card.ts` (L20–L29) — Host `class: 'block h-full catalog-card-contain'`
- `src/app/features/books/components/book-detailed-card/book-detailed-card.html` (L1–L5, L105–L155) — Root `<article>` and `detailed-card-quick-actions` bar
- `src/app/features/books/pages/books-page/books-page.css` (L5–L8) — Redundant `.book-card-item` containment rule
- `src/styles.css` (L524–L530) — `.catalog-card-contain` padding/negative-margin hover buffer
- `src/app/features/books/components/book-grid-card/book-grid-card.spec.ts` — Component unit tests
- `src/app/features/books/components/book-detailed-card/book-detailed-card.spec.ts` — Component unit tests

---

## Root Cause & Implementation Plan

1. **Resolve Host `h-full` + `.catalog-card-contain` Vertical Shrinkage:**
   - Remove `h-full` from the `host` class of both `BookGridCardComponent` and `BookDetailedCardComponent` (`class: 'block catalog-card-contain'`).
   - In CSS Grid (`align-items: stretch` default), a grid item with `height: auto` and `margin: -6px -4px -10px; padding: 6px 4px 10px` stretches its **margin box** to track height `H`, making its border box `H + 16px` and its content box **exactly `H`**. The inner `<article class="h-full">` then fills 100% of `H` without shrinking by 16px or pushing the bottom action row outside the card border.
   - Verify `.catalog-card-contain` in `src/styles.css` keeps unclipped hover elevation (`hover:-translate-y-1` / `hover:shadow-md`) and `content-visibility: auto`.
2. **Remove Duplicate Paint Containment on `.book-card-item`:**
   - Remove `contain: layout paint; content-visibility: auto;` from `.book-card-item` in `books-page.css` (L5–L8), since `.catalog-card-contain` on `<app-book-detailed-card>` already provides buffered containment without clipping the card's own box shadow or borders.
3. **Audit Quick-Action Bar Container Thresholds & Flex Shrink Rules:**
   - In `book-grid-card.html` (`grid-card-quick-actions`, L99–L145): verify the `+` / `+ Registrar` button stays cleanly inside `<article>` at narrow (2-col mobile, 4/5/6-col desktop) and wide widths, with `shrink-0` / `min-w-0` discipline and safe `@[215px]:inline` label reveal threshold.
   - In `book-detailed-card.html` (`detailed-card-quick-actions`, L107–L153): verify the `+ Registrar` button and right icon group fit cleanly without wrapping or overflowing bottom/right edges when cards compress on `320px–1440px` (adjust `@[215px]:inline` threshold if needed and ensure `min-h-9` fits comfortably within the card's natural height).
4. **Unit & Regression Tests:**
   - Add host-class assertions in `book-grid-card.spec.ts` and `book-detailed-card.spec.ts` confirming the host uses `catalog-card-contain` without `h-full` and that quick-actions render cleanly.

---

## Acceptance Criteria

- [ ] In `/books` Grid view, the `+` / `+ Registrar` button stays 100% inside `<article>` bounds (top, bottom, left, right) across `320px`, `375px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.
- [ ] In `/books` Detailed view, the `+ Registrar` button stays 100% inside `<article>` bounds both when compressed and at full-screen widths across mobile, tablet, and desktop.
- [ ] Equal row heights and hover lift/shadow visual effects remain intact without clipping.
- [ ] `npm run test:file -- src/app/features/books/components/book-grid-card/book-grid-card.spec.ts` and `book-detailed-card.spec.ts` pass.
