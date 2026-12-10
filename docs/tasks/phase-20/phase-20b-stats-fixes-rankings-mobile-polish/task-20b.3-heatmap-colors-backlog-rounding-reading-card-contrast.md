# Task 20B.3: Activity Heatmap Token Fix, Backlog ETA Rounding & Reading Card PNG Contrast Overhaul

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P1 (Visual & Export Bugs)
- **Status:** Completed

---

## 1. Problem Statement

1. **Activity Heatmap Missing Cell Colors:** `ActivityHeatmapWidgetComponent.intensityColor()` uses `var(--accent)`, which does not exist in `src/styles.css` (the real token is `var(--accent-primary)`). As a result, `color-mix(in srgb, var(--accent) ...)` evaluates to an invalid/transparent color, making active days appear as missing squares even though clicking them shows the day's pages and books.
2. **Backlog Estimated Clear Time Floating-Point Noise:** `BacklogPublishersWidgetComponent.clearTimeDisplay()` computes `months % 12` on a 1-decimal float (e.g. `14.3 % 12 === 2.3000000000000007`), displaying ugly multi-decimal strings in the UI.
3. **Reading Card PNG Unreadable Contrast & Style:** `StatsPage.handleExportReadingCard()` reads non-existent CSS variables `--accent` (falls back to dull `#7c5338`) and `--text-ink` (falls back to dark `#1f1b18`). In dark mode, `--surface-card` resolves to `#1a1817`, resulting in dark text `#1f1b18` painted on dark background `#1a1817`. Additionally, `activeDays` uses the lowercase heatmap suffix (`días con lectura`) instead of a capitalized card label.

---

## 2. Target Files & Line Pointers

- `src/app/features/analytics/components/activity-heatmap-widget/activity-heatmap-widget.ts` (L115–L132 `isCellActive` & `intensityColor`)
- `src/app/features/analytics/components/activity-heatmap-widget/activity-heatmap-widget.html` (L68–L94 cell rendering; L157–L167 legend)
- `src/app/features/analytics/utils/analytics-metrics.utils.ts` (L147–L162 `computeHeatmapIntensity`; L247–L258 `buildHeatmapGrid`; L295–L306 `estimateTbrMonthsToClear`)
- `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.ts` (L27–L42 `clearTimeDisplay`)
- `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.html` (L40–L47 ETA cell & label)
- `src/app/features/analytics/pages/stats-page/stats-page.ts` (L121–L173 `handleExportReadingCard`)
- `src/app/features/analytics/pages/stats-page/stats-page.html` (`@defer` host for `<app-reading-card-preview-modal>`)
- `src/app/features/analytics/utils/reading-card-export.utils.ts` (L1–L230 Canvas rendering + multi-style theme presets)
- **New preview modal component:** `src/app/features/analytics/components/reading-card-preview-modal/reading-card-preview-modal.ts` + `.html` + `.spec.ts`
- `src/app/core/i18n/domains/analytics.i18n.ts` (`stats.readingCard` styles/preview & `stats.backlogPublishers` labels)

---

## 3. Implementation Requirements

### A. Activity Heatmap Intensity Colors Fix

1. Replace `var(--accent)` with `var(--accent-primary)` in `ActivityHeatmapWidgetComponent.intensityColor()`:
   - Level 1: `color-mix(in srgb, var(--accent-primary) 30%, var(--surface-subtle))`
   - Level 2: `color-mix(in srgb, var(--accent-primary) 54%, var(--surface-subtle))`
   - Level 3: `color-mix(in srgb, var(--accent-primary) 78%, var(--surface-subtle))`
   - Level 4: `var(--accent-primary)`
     (Mixing with `var(--surface-subtle)` instead of `transparent` ensures crisp contrast in both light and dark modes across all 5 accent palettes.)
2. In `buildHeatmapGrid()` (`analytics-metrics.utils.ts:251-258`), ensure any in-period active day (`pages > 0 || booksCount > 0 || timeMinutes > 0`) always receives at least `intensityLevel = 1` so an active clickable cell never renders with level `0`.

### B. Backlog ETA Clean Rounding

1. Fix `BacklogPublishersWidgetComponent.clearTimeDisplay()`:
   - Round values cleanly to at most 1 decimal (or integer when `.0`), eliminating IEEE-754 modulo artifacts:
     - When `months < 1`: optionally display rounded days (`~N d`, integer) or `Number(months.toFixed(1))`.
     - When `1 <= months < 12`: `Number(months.toFixed(1))` (using locale-formatted decimal via `Intl.NumberFormat` with `maximumFractionDigits: 1`).
     - When `months >= 12`: `const totalWholeMonths = Math.round(months); const years = Math.floor(totalWholeMonths / 12); const rem = totalWholeMonths % 12;` (or 1 decimal max, never raw float `% 12`).
2. Align the subtitle label in `backlog-publishers-widget.html:45` (`estimatedDays` → clear-time label matching the displayed unit, e.g., `"Tiempo estimado"` / `"Est. clear time"`).

### C. Editorial Reading Card Preview Modal, Multi-Style Presets & Contrast Overhaul

1. **Fix CSS Token Lookups (`stats-page.ts:136-161`):**
   - Read the real tokens from `src/styles.css` (`--accent-primary`, `--surface-card`, `--surface-elevated`, `--text-primary`, `--text-secondary`, `--text-muted`, `--border-subtle`), never `--accent` or `--text-ink`.
   - Default the initial preview style to match the user's active theme (`editorial-dark` when dark mode is active, `editorial-light` when light mode is active).
2. **Fix Label Capitalization:**
   - Add `stats.readingCard.activeDays` (`"Días con lectura"` / `"Active reading days"`) in `analytics.i18n.ts` and use it instead of lowercase `t.stats.heatmap.activeDaysLabel`.
3. **4 Curated Selectable Visual Card Styles (`ReadingCardStyleId` in `reading-card-export.utils.ts`):**
   - **`editorial-light` (Editorial Claro / Editorial Light):** Warm paper background (`#fcfbf8`), crisp charcoal ink (`#1c1917`), subtle elevated KPI cards, user's active `--accent-primary` bar & highlights.
   - **`editorial-dark` (Obsidiana / Obsidian Dark):** Deep charcoal canvas (`#141312`), elevated dark cards (`#1f1d1b`), high-contrast off-white ink (`#f5f2ed`), luminous accent highlights.
   - **`warm-parchment` (Pergamino / Warm Parchment):** Classic literary cream/sepia palette (`#f5efe2`), deep espresso serif typography (`#2b2118`), antique gold/terracotta accents (`#9a5b25`), decorative editorial divider line.
   - **`accent-bold` (Acento Intenso / Bold Accent):** Rich accent-tinted gradient hero background derived from the user's `--accent-primary` with crisp white typography and frosted translucent KPI tiles.
   - Every style guarantees WCAG AA contrast (`>= 4.5:1`), clean typography hierarchy, and ellipsis truncation (`…`) for long genre/author names.
4. **Live Reading Card Preview Modal (`<app-reading-card-preview-modal>` loaded via `@defer`):**
   - Clicking "Export card" in `AnalyticsHeaderComponent` opens `<app-reading-card-preview-modal>` (with standard Escape-to-close, initial focus, and `UiStateService` scroll lock).
   - Displays a crisp scaled live `<canvas>` preview (`1080×1350` aspect `4:5`) that updates instantaneously when switching between the 4 visual styles.
   - Provides accessible `min-h-11` style selector chips/cards and a primary **"Download PNG" / "Descargar PNG"** CTA button.

---

## 4. Verification & Regression Tests

- Unit tests for:
  - `ActivityHeatmapWidgetComponent.intensityColor()` asserting `var(--accent-primary)` (never `var(--accent)`) for levels 1–4, plus rendering the subtle "Estimated" badge when `isFullyInferred` is true.
  - `BacklogPublishersWidgetComponent.clearTimeDisplay()` with tricky floats (`14.3`, `25.7`, `0.6666666`, `12.0`) asserting zero multi-decimal artifacts.
  - `reading-card-export.utils.spec.ts` verifying all 4 `ReadingCardStyleId` presets render cleanly with valid high-contrast palettes and label capitalization.
  - `reading-card-preview-modal.spec.ts` verifying style switching updates the preview and triggers PNG download.
- Run `npm run verify:quiet`.
