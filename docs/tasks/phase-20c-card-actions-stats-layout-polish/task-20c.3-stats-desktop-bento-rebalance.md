# Task 20C.3: Rebalance `/stats` Desktop Bento Layout & Uniform Card Height

## Objective

Eliminate the dead vertical whitespace on desktop (`xl:grid-cols-2`) below "Proyección de objetivos" (`goal-projection`) and above "Autores más leídos" (`top-authors`) by promoting `goal-projection` and `library-composition` to `defaultSpan: 'full'`, pairing matched-height `genre-distribution` + `top-authors`, auto-upgrading built-in presets for existing users, and applying uniform `h-full` stretching to paired Bento widgets.

---

## Target Files & Line Pointers

- `src/app/core/models/analytics-layout.model.ts` (L73–L96, L153–L214) — `ANALYTICS_WIDGET_REGISTRY` default spans for `goal-projection` and `library-composition`, and `getAnalyticsLayoutPreset()`
- `src/app/core/schemas/analytics-layout.schema.ts` (L69–L80) — `parseAnalyticsLayoutPreferences()` built-in preset reconciliation
- `src/app/core/schemas/analytics-layout.schema.spec.ts` — Schema & preset normalization tests
- `src/app/core/services/app-preferences.service.spec.ts` (L143–L192) — Layout mutation & preset tests
- `src/app/features/analytics/components/analytics-widget-shell/analytics-widget-shell.ts` (L29–L35) — Shell host `h-full` stretching
- `src/app/features/analytics/components/analytics-widget-shell/analytics-widget-shell.html` (L5–L23, L101–L104) — Normal & edit mode `h-full` propagation
- Paired compact analytics widget root `<section>` elements (to ensure uniform bottom edge when paired in `xl:grid-cols-2`):
  - `src/app/features/analytics/components/genre-distribution-widget/genre-distribution-widget.html`
  - `src/app/features/analytics/components/top-authors-widget/top-authors-widget.html`
  - `src/app/features/analytics/components/rating-profile-widget/rating-profile-widget.html`
  - `src/app/features/analytics/components/reading-habits-section/reading-habits-section.html`
  - `src/app/features/analytics/components/length-longevity-widget/length-longevity-widget.html`
  - `src/app/features/analytics/components/publication-eras-widget/publication-eras-widget.html`
  - `src/app/features/analytics/components/saga-analytics-widget/saga-analytics-widget.html`
  - `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.html`
  - `src/app/features/analytics/components/top-books-ranking-widget/top-books-ranking-widget.html`

---

## Implementation Plan

1. **Update Default Spans in `ANALYTICS_WIDGET_REGISTRY` (`analytics-layout.model.ts`):**
   - Change `goal-projection.defaultSpan` from `'compact'` to `'full'` (keep `allowSpanToggle: true` so power users can still toggle it in Edit Mode).
   - Change `library-composition.defaultSpan` from `'compact'` to `'full'` (keep `allowSpanToggle: true`).
   - Resulting default `editorial` desktop grid (`xl:grid-cols-2`):
     - Row 1: `kpi-grid` (`full`)
     - Row 2: `activity-heatmap` (`full`)
     - Row 3: `reading-velocity` (`full`)
     - Row 4: `goal-projection` (`full`) — Books + Pages goal cards side-by-side with zero dead vertical space
     - Row 5: `genre-distribution` (`compact`) | `top-authors` (`compact`) — matched ranked bar-list height
     - Row 6: `library-composition` (`full`) — Format Donut + Catalog Status side-by-side with full legibility
     - Row 7: `rating-profile` (`compact`) | `reading-habits` (`compact`)
     - Row 8: `length-longevity` (`compact`) | `publication-eras` (`compact`)
     - Row 9: `saga-analytics` (`compact`) | `backlog-publishers` (`compact`)
     - Row 10: `personal-records` (`full`)
     - Row 11: `top-longest-books` (`compact`) | `top-rated-books` (`compact`)
2. **Auto-Reconcile Built-In Presets on Load (`analytics-layout.schema.ts`):**
   - In `parseAnalyticsLayoutPreferences()`, when `parsed.success` and `parsed.data.preset !== 'custom'`, return `getAnalyticsLayoutPreset(parsed.data.preset)`.
   - When `parsed.data.preset === 'custom'`, preserve the user's exact custom widget order, visibility, and spans unchanged.
   - This guarantees existing users on the default `editorial` preset immediately receive the rebalanced layout upon upgrading to `v2.6.2`.
3. **Uniform `h-full` Stretching on Paired Bento Cards:**
   - Update `AnalyticsWidgetShellComponent` host class to `'block h-full min-w-0'` and add `h-full` to its edit-mode frame (`L22`) and inner content wrapper (`L101`).
   - Ensure paired compact widget root `<section>` containers use `h-full` (and `flex flex-col` where appropriate) so adjacent cards in any 2-column desktop row share an even bottom edge with zero awkward vertical stair-stepping.
4. **Unit Tests:**
   - Update `analytics-layout.schema.spec.ts` to verify built-in presets resolve to updated spans (`goal-projection: 'full'`, `library-composition: 'full'`) while `'custom'` preserves user overrides.
   - Update `app-preferences.service.spec.ts` (e.g., L175 span toggle assertion for `goal-projection` toggling from `'full'` to `'compact'`).

---

## Acceptance Criteria

- [ ] On desktop (`xl: >= 1280px`), `goal-projection` and `library-composition` render full-width (`xl:col-span-2`), and `genre-distribution` pairs directly beside `top-authors` with no empty vertical gap above `top-authors`.
- [ ] All paired compact widgets in `xl:grid-cols-2` stretch evenly (`h-full`) to match their row partner's bottom edge.
- [ ] Users with a saved `'custom'` layout keep their custom arrangement intact, while users on `'editorial'`, `'minimalist'`, or `'deep-data'` receive the updated preset automatically.
- [ ] `npm run test:file -- src/app/core/schemas/analytics-layout.schema.spec.ts` and `app-preferences.service.spec.ts` pass.
