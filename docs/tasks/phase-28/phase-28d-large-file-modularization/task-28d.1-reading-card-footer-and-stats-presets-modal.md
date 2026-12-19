# Task 28D.1: Reading Card Footer Alignment Fix & `/stats` Layout Presets Modal (`@defer`)

- **Phase:** Phase 28D
- **Recommended Model:** Gemini Helium (High)
- **Status:** Completed

---

## Objective

Fix the Canvas footer text overflow in `/stats` Reading Cards (and simplify the Book/Saga card footer watermark), and replace the wrapping inline preset buttons in `/stats` Edit Layout mode with a clean, scalable `@defer` **Templates / Plantillas** modal.

---

## Target Files

- `src/app/features/analytics/utils/reading-card-export.utils.ts` + `.spec.ts`
- `src/app/shared/utils/entity-share-card.utils.ts` + `.spec.ts`
- `src/app/features/analytics/components/modals/analytics-presets-modal/analytics-presets-modal.{ts,html,spec.ts}` _(new, standalone `OnPush`, `@defer`)_
- `src/app/features/analytics/components/analytics-header/analytics-header.{ts,html,spec.ts}`
- `src/app/features/analytics/pages/analytics-page/analytics-page.{ts,html}`
- `src/app/core/i18n/domains/analytics/analytics-insights.i18n.ts` (or lazy modal copy dictionary to preserve initial bundle `< 950 kB`)

---

## Requirements

1. **Reading Card Footer Fix (`/stats` & Entity Cards):**
   - In `reading-card-export.utils.ts`, extend the bottom intensity strip across the full inner card width (`x = 84` to `996`, `stripTotalWidth = 912`) and remove `'pawlum · reading journal'` from the footer (header already displays `PAWLUM`).
   - In `entity-share-card.utils.ts`, change the default footer fallback from `'pawlum · reading journal'` to `'pawlum'` and verify it stays strictly within card margins.
   - Add unit test assertions ensuring no `'reading journal'` text is rendered and footer strip geometry fits within `[84, 996]`.
2. **`/stats` Layout Presets Modal (`AnalyticsPresetsModalComponent`):**
   - Replace the inline wrapping preset buttons in `AnalyticsHeaderComponent` Edit Layout toolbar with a single `>= 44x44px` **Plantillas** / **Templates** trigger button (`data-testid="analytics-presets-trigger-btn"`) showing the active preset label (or `Personalizado` / `Custom` badge).
   - Render `AnalyticsPresetsModalComponent` lazily via `@defer (when isPresetsModalOpen())` inside `analytics-page.html` (keeping its i18n copy lazy inside the modal module if needed to protect the `950 kB` initial bundle budget).
   - Display each preset (`complete`, `essential`, `minimal`) as a selectable card (`min-h-[44px]`) with:
     - Lucide icon (`<svg [lucideIcon]>`)
     - Preset title
     - Brief 1-line bilingual (`es`/`en`) description of what widgets are included
     - Widget count pill (e.g., `16 widgets`, `9 widgets`, `5 widgets`)
     - Active / Custom indicator badge
   - Full modal ergonomics: `host` `Escape` dismissal, `viewChild()` initial focus, `UiStateService` ref-counted scroll lock, `reducedMotion` compliance, and zero horizontal overflow at `320px`–`1280px`.
3. **Verification:**
   - Unit tests for `reading-card-export.utils.spec.ts`, `entity-share-card.utils.spec.ts`, `analytics-presets-modal.spec.ts`, and `analytics-header.spec.ts`.
   - Pass `npm run verify:quiet`.
