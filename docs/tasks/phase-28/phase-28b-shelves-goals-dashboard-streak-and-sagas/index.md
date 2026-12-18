# Phase 28B: Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting

- **Status:** Planned (Pending `/grill-me` before atomic task breakdown)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Goal:** Elevate daily reading workflows by turning custom shelves into a first-class browsable/filterable experience, enabling reading goal editing from all key surfaces, streamlining the Dashboard with progressive streak feedback, and expanding saga sorting options.

---

## Planned Workstreams

1. **Custom Shelves Browsing & Quick Filtering (`/books`):**
   - Surface custom `shelves[]` directly in the `/books` workspace (beyond the advanced filters modal) via a quick shelf filter strip/selector and/or a dedicated **Shelves** overview/drawer showing each custom shelf with book counts, cover previews, 1-click filtering, and quick shelf rename/cleanup actions.
   - Support URL deep-linking (e.g., `/books?shelf=<name>`) and full `i18n` (`es`/`en`) parity.

2. **Universal Reading Goals Editing (`/`, `/stats`, `/settings`):**
   - Extract/unify the Annual Reading Goals editor (`books` and `pages` targets) so users can inspect and edit their goals seamlessly from:
     - **Dashboard (`/`)** — existing annual goal card.
     - **Analytics (`/stats`)** — inside the Annual Goal / Pace widget or header action.
     - **Settings (`/settings?tab=catalog` or `general`)** — indexed in `SETTINGS_SEARCH_ENTRIES`.

3. **Dashboard (`/`) Cleanup & Rebalancing:**
   - Remove the 6-month vertical monthly activity widget from the Dashboard (`/`) since comprehensive activity and velocity charts already live in `/stats`.
   - Rebalance the remaining Dashboard Bento layout cleanly across mobile (`320px–767px`), tablet (`768px–1024px`), and desktop (`1280px+`) viewports.

4. **Progressive Streak Flame & Motivational Messages:**
   - Enhance `<app-reading-streak-widget>` with tiered visual flame stages that subtly grow in size, warmth, and aura as the active reading streak crosses milestones (e.g., 1–2, 3–6, 7–13, 14–29, 30+ days), inspired by minimalist evolving streak indicators without visual clutter or dark patterns.
   - Display concise, localized encouraging streak messages (`es`/`en`) tailored to the current tier or gentle restart state.
   - Strictly honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` by disabling flame motion/pulse animations while preserving clear static visual tiers.

5. **Expanded Saga Sorting Options (`/series`):**
   - Extend `SagaSortOption` and `SeriesToolbarComponent` beyond the current 5 options (`recent`, `progress-desc`, `volumes-desc`, `rating-desc`, `title-asc`) to include:
     - **Completed first** (`completed-first`)
     - **Volumes ascending / descending** (`volumes-asc`, `volumes-desc`)
     - **Title A–Z / Z–A** (`title-asc`, `title-desc`)
     - **Missing volumes / gaps** (`missing-desc`) and/or **Total pages** (`pages-desc`)
   - Persist or respect clean defaults with unit and E2E test coverage.
