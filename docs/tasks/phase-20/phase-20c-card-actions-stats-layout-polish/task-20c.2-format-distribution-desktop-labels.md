# Task 20C.2: Guarantee Full Format Distribution Label Visibility on Desktop (`@container`)

## Objective

Ensure format labels (`Físico`, `Ebook`, `Audiolibro`, etc.) inside the Format Distribution panel of `LibraryCompositionSectionComponent` are always 100% readable and never truncated to ellipsis at desktop widths—both when `library-composition` is `full` width (new default) and if the user manually toggles it to `compact` in Edit Mode.

---

## Target Files & Line Pointers

- `src/app/features/analytics/components/library-composition-section/library-composition-section.html` (L1–L149) — Section wrapper, 2-panel grid (`md:grid-cols-2`), Format Donut + Legend flex row (`sm:flex-row`), and format legend items (`L112–L146`)
- `src/app/features/analytics/components/library-composition-section/library-composition-section.spec.ts` — Component unit tests

---

## Implementation Plan

1. **Container-Aware 2-Panel Grid (`library-composition-section.html` L1–L10):**
   - Add `@container` to `<section data-testid="library-composition-section">`.
   - Replace viewport-based `md:grid-cols-2` on L10 with container-aware `@[700px]:grid-cols-2`.
   - Result: When `library-composition` spans full desktop width (`>= 700px`), Format Distribution and Catalog Status sit side-by-side cleanly; if toggled to `compact` on narrower desktop widths (`< 700px`), the two panels stack vertically with full width instead of crushing the donut and legend.
2. **Container-Aware Donut + Legend Layout (`composition-formats-panel`, L12–L148):**
   - Add `@container` to `<article data-testid="composition-formats-panel">`.
   - Replace viewport-based `sm:flex-row sm:items-center` on L60 with container-aware `@[460px]:flex-row @[460px]:items-center`.
   - Result: Whenever the Formats card itself is narrower than `460px`, the SVG donut stacks above the legend list so the legend gets 100% of the card's width.
3. **Zero-Truncation Format Legend Rows (L112–L146):**
   - Remove `truncate` from the format label `<span>` (L127) and use `whitespace-nowrap font-medium text-ink-secondary` so format names (`Físico`, `Ebook`, `Audiolibro`, etc.) are always shown in full.
   - Make the legend button content adapt gracefully on narrow containers (`flex-wrap items-center justify-between gap-x-3 gap-y-1`) so even with large page counts (e.g., `63.568 pág.`), the stats never crush or clip the format name.
4. **Unit Tests:**
   - Add/update tests in `library-composition-section.spec.ts` verifying container query classes (`@container`, `@[700px]:grid-cols-2`, `@[460px]:flex-row`) and non-truncating format label markup.

---

## Acceptance Criteria

- [x] All format names (`Físico`, `Ebook`, `Audiolibro`, etc.) render completely without ellipsis or horizontal clipping at `1280px`, `1440px`, and `1920px` in both `full` and `compact` widget spans.
- [x] Mobile (`320px–390px`) and tablet (`768px–1024px`) layouts remain clean with zero horizontal overflow and `>= 44px` touch targets.
- [x] `npm run test:file -- src/app/features/analytics/components/library-composition-section/library-composition-section.spec.ts` passes.
