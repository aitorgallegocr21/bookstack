# Task 25B.4: Dashboard Random Quote/Note Recall Bento Widget & `/settings` Toggle

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — preference toggle, Bento card UI, and Dashboard integration

---

## Objective

Add an editorial, zero-clutter **Random Quote / Note Recall** inline Bento widget on the Dashboard (`/`) that surfaces a random saved quote, note, or bookmark with 1-click Shuffle, direct Book Detail / Reader navigation, and Quote Card export trigger—fully governed by a user-facing visibility toggle in `/settings?tab=general` (`AGENTS.md` Rule 11).

---

## Scope & Implementation Details

### 1. Settings Preference & Search Governance (`AGENTS.md` Rule 11)

- **Inspect & Edit:**
  - `src/app/core/models/app-preferences.model.ts` (`showDashboardQuoteRecall: boolean`, default `true`)
  - `src/app/core/schemas/app-preferences.schema.ts`
  - `src/app/core/services/app-preferences.service.ts`
  - `src/app/features/settings/models/settings-navigation.model.ts` (register in `SETTINGS_SEARCH_ENTRIES`)
  - `src/app/features/settings/components/settings-preferences-section/settings-preferences-section.{ts,html}`
  - `src/app/core/i18n/domains/settings/core.i18n.ts`
- **Requirements:**
  - Persist `showDashboardQuoteRecall` in `AppPreferencesService` + Zod schema (backward-compatible default `true`).
  - Expose an accessible toggle (`id`/`name`) in `/settings?tab=general` and index it in `SETTINGS_SEARCH_ENTRIES` in both `es` and `en`.

### 2. `<app-quote-recall-widget>` & Dashboard Wiring (`@features/dashboard/`)

- **Create:**
  - `src/app/features/dashboard/components/quote-recall-widget/quote-recall-widget.{ts,html}`
- **Inspect & Edit:**
  - `src/app/features/dashboard/pages/dashboard-page/dashboard-page.{ts,html}`
  - `src/app/core/i18n/domains/dashboard.i18n.ts`
- **Requirements:**
  - Only render on `/` when `appPreferences.showDashboardQuoteRecall()` is `true` AND there is at least 1 saved quote/note/bookmark (never clutter empty libraries with an empty box).
  - Pick an initial pseudo-random entry from `ReadingAnnotationsService` (favoring `quote` & `favorite` entries lightly, or cycling cleanly across all saved annotations) and avoid repeating the current item when clicking **Shuffle** (`otherCandidates.length > 0`).
  - Display:
    - Editorial quotation/note text (clamped cleanly to ~4–5 lines with expand toggle if long) + optional commentary
    - Mini book cover (resolved via `ResolveCoverPipe`, never raw `coverUrl`), book title, author, and location badge (`p. X` / `Cap. Y` / `%`)
    - Action bar ($\ge 44\times44\text{px}$ touch targets, zero mobile overflow down to `320px`):
      - **Shuffle** button (disabled/hidden if only 1 annotation exists)
      - **Open Book** button (opens `BookDetailModal` inline on `/`, or **Open in Reader** if `cfi` + eBook exist)
      - **Share / PNG** button (emits `exportQuoteCard` to open `<app-quote-card-preview-modal>` in Task 25B.5)
  - Honor `adaptiveCoverTint` (subtle ambient `--book-tint` wash when enabled, clean neutral surface when disabled) and `html[data-reduced-motion='reduce']` / `@media (prefers-reduced-motion: reduce)`.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/core/services/app-preferences.service.spec.ts`: Verify `showDashboardQuoteRecall` defaults to `true`, persists changes, and validates cleanly.
  - `src/app/features/dashboard/components/quote-recall-widget/quote-recall-widget.spec.ts`: Verify rendering, non-repeating Shuffle behavior, Open Book / Reader emissions, and Export Quote Card emission.
  - `src/app/features/dashboard/pages/dashboard-page/dashboard-page.spec.ts`: Verify widget hides when `showDashboardQuoteRecall` is `false` or when zero annotations exist.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/dashboard/components/quote-recall-widget/quote-recall-widget.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25B.4 `[x]` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md` and commit with `feat(dashboard,settings): add random quote/note recall widget with settings toggle`.
