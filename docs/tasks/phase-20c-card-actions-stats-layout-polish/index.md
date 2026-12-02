# Phase 20C: Catalog Card Action Bounds, Format Legend Clarity & Desktop Bento Balance (`v2.6.2`)

- **Status:** Planned (Awaiting Green Light)
- **Target Version:** `2.6.2` (Patch release on top of `v2.6.1`)
- **Suggested Branch:** `fix/phase-20c-card-actions-stats-layout-polish`
- **Primary Objective:** Eliminate the remaining bottom/edge overflow of the quick-log (`+` / `+ Registrar`) action button on `/books` Grid and Detailed cards across desktop and mobile, guarantee full legibility of Format Distribution labels on desktop in `/stats`, and rebalance the `/stats` desktop Bento grid to eliminate dead vertical whitespace below Goal Projection.

---

## Root-Cause Summary

1. **`/books` Card Quick-Action Bottom Overflow (`app-book-grid-card` & `app-book-detailed-card`):**
   - Both hosts apply `h-full` (`height: 100%`) alongside `.catalog-card-contain` (`padding: 6px 4px 10px; margin: -6px -4px -10px`).
   - In CSS Grid, `height: 100%` locks the host border-box to the row track height `H`, shrinking its inner content box to `H - 16px`. The child `<article class="h-full">` then becomes 16px shorter than its intrinsic content height, pushing the bottom quick-actions bar (`+` / `+ Registrar`) outside the card's bottom border whenever the card defines its row height (normal desktop, compressed desktop, and mobile).
2. **`/stats` Format Distribution Label Truncation on Desktop (`app-library-composition-section`):**
   - `library-composition` defaulted to `span: 'compact'` (half-width on `xl:grid-cols-2`), while its internal template used viewport breakpoints (`md:grid-cols-2` and `sm:flex-row`) instead of container queries (`@container`).
   - On desktop (`>= 1280px`), the two sub-panels were squeezed to ~250–290px while still forcing the 144px SVG donut side-by-side with the legend, compressing format names (`Físico`, `Ebook`, `Audiolibro`) down to ellipsis.
3. **`/stats` Desktop Bento Dead Vertical Space (`goal-projection` vs. `genre-distribution`):**
   - In the default `editorial` layout on `xl:grid-cols-2`, Row 4 paired short `goal-projection` (`compact`) next to tall `genre-distribution` (`compact`), leaving a ~240px blank gap below `goal-projection` and above `top-authors`.
   - Rebalancing `goal-projection` and `library-composition` to `defaultSpan: 'full'`, pairing matched-height `genre-distribution` + `top-authors` in Row 5, and applying uniform `h-full` stretching across paired Bento cards eliminates the dead space cleanly.

---

## Atomic Task Breakdown

- [ ] **[Task 20C.1: Fix `/books` Grid & Detailed Card Quick-Action Overflow (Bottom & Horizontal)](task-20c.1-book-card-actions-overflow-fix.md)** — Remove the `h-full` vs. `.catalog-card-contain` height conflict on card hosts, clean up duplicate containment on `.book-card-item`, and harden quick-action button bounds across `320px–1920px`.
- [ ] **[Task 20C.2: Guarantee Full Format Distribution Label Visibility on Desktop (`@container`)](task-20c.2-format-distribution-desktop-labels.md)** — Refactor `LibraryCompositionSectionComponent` from viewport breakpoints (`md:`/`sm:`) to container queries (`@container`) and ensure format labels never truncate in either `full` or `compact` spans.
- [ ] **[Task 20C.3: Rebalance `/stats` Desktop Bento Layout & Uniform Card Height](task-20c.3-stats-desktop-bento-rebalance.md)** — Promote `goal-projection` and `library-composition` to `defaultSpan: 'full'`, pair `genre-distribution` + `top-authors`, auto-sync built-in presets in `parseAnalyticsLayoutPreferences()`, and apply uniform `h-full` stretching across paired Bento cards.
- [ ] **[Task 20C.4: Multi-Viewport E2E Regression Suite, `v2.6.2` Version Bump & Tier 2 Sync](task-20c.4-qa-e2e-regression-and-release-sync.md)** — Upgrade `overflow.spec.ts` to assert all 4 card bounds (top/bottom/left/right) on mobile & desktop, add desktop Format Legend & Bento balance E2E assertions in `analytics-flow.spec.ts`, run full gates, bump to `v2.6.2`, sync docs, and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):** No new animations or visual effects introduced; existing `.card-lift` and `transition-colors` continue honoring `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`. Built-in layout presets remain customizable via `/stats` Edit Mode and `/settings`.
- **Verification Gate:** `npm run verify:quiet` + `npm run test:e2e` must pass 100% before Tier 2 sync and merge into `develop`.
