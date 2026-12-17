# Phase 28A: Global Design Tokens, Select & Filter Polish, Discarded Catalog Parity, Mobile Loan & `/about` Overhaul

- **Status:** Planned (Pending `/grill-me` before atomic task breakdown)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Goal:** Establish a comprehensive CSS custom-property design token system (colors, spacing, radii, heights, layout geometry) for future themeability, resolve targeted UI/UX ergonomics regressions across selectors, filter modals, mobile book detail, and catalog status filtering, and upgrade the `/about` page with symmetric authorship styling and direct open-source repository links.

---

## Planned Workstreams

1. **Global Themeable Design Token System (`src/styles.css` & `docs/DESIGN_SYSTEM.md`):**
   - Introduce centralized semantic CSS custom properties covering spacing rhythms (`--space-section-gap`, `--space-card-padding`, `--space-field-gap`, `--space-group-gap`), control heights, border radii (`--radius-card`, `--radius-control`, `--radius-modal`), modal widths, and positioning/surface tokens.
   - Ensure future themes (Light, Dark, Pure AMOLED, and custom atmospheres) can override colors, sizing, shapes, spacing, and visual density cleanly from a single token layer.
   - Apply the standardized vertical/group spacing rules to `/settings?tab=catalog` (specifically fixing the tight spacing between reader appearance controls and `<app-ui-select>` elements) and document the invariant in `docs/DESIGN_SYSTEM.md`.

2. **Viewport-Aware `<app-ui-select>` Listbox Height & Mobile Ergonomics:**
   - Increase dropdown listbox height ceiling so options are not artificially cramped when plenty of viewport space is available.
   - Compute available space above/below the trigger dynamically (accounting for mobile floating dock height and `env(safe-area-inset-*)`) so listboxes never clip off the bottom of mobile viewports or force unnecessary inner scrolling when all options fit on screen.

3. **Wider, Symmetrically Reorganized Filter Modals:**
   - Widen `<app-catalog-advanced-filters-modal>` and `<app-series-advanced-filters-modal>` (e.g., `max-w-4xl`) on tablet/desktop while preserving mobile 4-side margins.
   - Reorganize filter groups into a balanced, symmetric 2-column grid to eliminate wasted whitespace and reduce vertical scrolling.

4. **Catalog `"All"` Includes `discarded` Books (Stats Remain Excluded):**
   - Update `/books` `"All"` status filter and counter so all books—including `discarded`—appear in `"All"` (while retaining their distinct `discarded` badge and dedicated `"Discarded"` chip).
   - Strictly preserve exclusion of `discarded` books from `/stats` analytics, TBR/ETA forecasts, rankings, and active Dashboard (`/`) KPIs.

5. **Mobile `BookDetailModal` Loan Button Repositioning:**
   - Relocate the physical **Lend / Loan** action button on mobile viewports (`< 640px`) into an existing action/header/metadata row so it no longer consumes an extra standalone vertical line.

6. **`/about` Author Card Polish, OSS Quick-Access Links & Trademark Notice:**
   - Redesign the author profile card with symmetric action buttons and a GitHub avatar (bundled local asset or CSP/offline-safe avatar with automatic initials fallback when `offlineMode()` is enabled).
   - Add direct quick-access buttons linking to the repository's `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Issues, and Releases pages.
   - Add a concise nominative-fair-use trademark disclaimer in `/settings?tab=data` and `/about` clarifying that external platform names (Goodreads, The StoryGraph, Calibre) belong to their respective owners and imply no affiliation or endorsement.
