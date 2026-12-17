# Phase 27C: Editorial Spatial UI Overhaul, Settings & Analytics Polish & Custom Styled Select

- **Status:** In Progress (Part of final **`v3.2.0`** release alongside Phase 27A & Phase 27B — do NOT bump to `v3.3.0`)
- **Target Release:** `v3.2.0` (Phase 27A + Phase 27B + Phase 27C ship together as `v3.2.0`)
- **Planned Branch:** `feat/phase-27b-rereads-bulk-edit-shelves-lending` (or dedicated `feat/phase-27c-editorial-spatial-ui-and-select` branched from it before final `v3.2.0` merge to `develop`)
- **Primary Objective:** Elevate visual polish, spatial density, and cross-platform consistency across modals, `/settings`, `/stats`, and dropdown controls—replacing OS-native `<select>` popups with a theme-aware custom select component, redesigning `BookDetailModal` and `BookCreateModal`/`BookEditModal` for wide 2-column desktop ergonomics and gap-free mobile headers, widening `/settings` (`max-w-7xl`) with a spacious 2-row Portability layout, symmetric toggle iconography, and expressive external-platform buttons, and unifying `/stats` period controls into a modern 4-option segmented bar.

---

## Atomic Task Breakdown

- [x] **[Task 27C.1: Reusable Custom Styled Select Component (`UiSelectComponent`) & App-Wide Rollout](task-27c.1-reusable-custom-styled-select-and-rollout.md)** — Build a theme-aware, WAI-ARIA accessible `<app-ui-select>` component (`@shared/components/ui-select/`) honoring light/dark/sepia/accent themes and `reducedMotion`, and replace all OS-native `<select>` controls across Catalog, Series, Book Forms/Modals, Settings, and Analytics.
- [ ] **[Task 27C.2: `BookDetailModal` Spatial Editorial Redesign (Mobile Cover-Side Hero + Wide 2-Column Desktop)](task-27c.2-book-detail-modal-spatial-editorial-redesign.md)** — Eliminate mobile cover-side whitespace with a compact horizontal cover+identity header, and expand desktop `BookDetailModal` (`max-w-5xl`) into an asymmetric 2-column editorial layout (`320px` sticky rail + fluid content column) to minimize vertical scrolling.
- [ ] **[Task 27C.3: `BookCreateModal` & `BookEditModal` Wide 2-Column Desktop Layout](task-27c.3-book-create-edit-modals-wide-desktop-layout.md)** — Expand Create/Edit book modals (`max-w-4xl`) and organize `<app-book-form-fields>` into a balanced 2-column desktop layout while preserving clean vertical flow and `>= 44px` touch ergonomics on mobile.
- [ ] **[Task 27C.4: Settings Wide Container (`max-w-7xl`), 2-Row Portability Layout, Preferences Toggle Icon Symmetry & Modern External Platform Buttons](task-27c.4-settings-wide-layout-portability-rows-and-external-buttons.md)** — Widen `/settings` to `max-w-7xl`, switch `DataPortabilitySection` from cramped side-by-side columns to 2 spacious full-width rows (Export above with side-by-side ZIP cards, Import below), add a symmetric leading icon to _"Include app preferences"_, and style `ExternalMigrationPanel` action buttons with refined, distinct tonal hover accents.
- [ ] **[Task 27C.5: Analytics Header Unified 4-Option Period Control, Action Buttons Polish, Multi-Viewport E2E & `v3.2.0` Release Sync](task-27c.5-analytics-header-4-option-period-control-and-e2e-sync.md)** — Upgrade `AnalyticsHeaderComponent` with a high-contrast 4-option segmented period bar integrating Specific Year as the 4th option, rebalance _Reading Card_ & _Customize_ buttons, add `tests/e2e/phase-27c-spatial-ui-and-select.spec.ts` (`375px` & `1280px`), and complete final `v3.2.0` Tier-2 documentation sync and integration into `develop`.

---

## Governance & Anti-Regression Checklist

- **Settings & Reduced Motion (`AGENTS.md` Rule 11):** All new hover lifts, dropdown menu transitions, active segment indicators, and external-platform button tonal hovers MUST explicitly respect `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`, and adapt cleanly when `adaptiveCoverTint` is disabled.
- **Form A11y & DevTools (`AGENTS.md` Section 6):** `<app-ui-select>` MUST preserve explicit `id` / `name` / `aria-label` / `aria-labelledby` wiring, keyboard navigation (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`, `Escape`), outside-click dismissal, and zero DevTools accessibility warnings.
- **Mobile-First Parity (`320px–1280px`):** Zero horizontal overflow (`scrollWidth <= clientWidth`), `>= 44x44px` touch targets, `100dvh` safe modal bounds, and viewport-aware dropdown collision flipping so menus never clip off-screen.
- **Version Policy:** `package.json` and `package-lock.json` remain at **`3.2.0`** (Phase 27A + 27B + 27C ship together as `v3.2.0`).
