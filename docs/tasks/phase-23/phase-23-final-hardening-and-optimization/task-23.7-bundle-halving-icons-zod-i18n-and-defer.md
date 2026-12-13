# Task 23.7: Bundle Halving (Zod Tree-Shaking, Pure Lucide SVG Data, Lazy Locale, `@defer` & Budgets)

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 6 (Bundle Splitting, Dependency Tree-Shaking, `@defer` & Budget Calibration)
- **Status:** Completed

---

## Objective

Cut the initial production bundle in **more than half** — from `1.37 MB` raw (`main.js` `1.23 MB` + `styles.css` `138 kB`, exceeding the `1.25 MB` budget) down to **`~500–650 kB` raw** — and eliminate all Angular build warnings (`initial` budget overrun + `construct-style-sheets-polyfill` CommonJS warning).

---

## Detailed Requirements

### 1. Zod v4 Tree-Shaking (~330–400 kB Raw Saved)

- Root cause from `browser-stats.json`: `import { z } from 'zod'` prevents esbuild from tree-shaking `z.locales` (bundling **64 unused world locales = `286.9 kB`**) and JSON Schema processors (`~36 kB`) into `main.js` (`494.1 kB` total).
- Refactor all 9 Zod schema/service files (`src/main.ts`, `cover-color.service.ts`, `analytics-layout.schema.ts`, `app-preferences.schema.ts`, `reading-goals.schema.ts`, `book-metadata.schema.ts`, `book.schema.ts`, `ebook.schema.ts`, `backup.schema.ts`, `series.schema.ts`) to use tree-shakeable Zod v4 imports (`import * as z from 'zod'` or direct named imports / `zod/v4-mini` — verify directly with `npx ng build --configuration production --stats-json` that **0 files under `node_modules/zod/v4/locales/`** appear in `main-*.js`!).
- Ensure `z.config({ jitless: true })` continues working cleanly with the tree-shakeable import.

### 2. Replace `@lucide/angular` Component Class Imports With Pure `LucideIconData` SVG Registry (~335 kB Raw Saved)

- Root cause from `browser-stats.json`: importing 86 `Lucide*` standalone Angular component classes and passing them as values to `<svg [lucideIcon]="...">` drags ~3.5 kB of compiled Angular component template per icon into `main.js` (`356.7 kB` total!).
- Create **`src/app/core/icons/lucide-icons.ts`** exporting pure, strongly typed `LucideIconData` (`{ name, size: 24, node: [...] }`) constants for the exact 86 icons used by BookStack (extracted accurately from Lucide's icon node definitions — ~15 kB total instead of 356.7 kB!), plus a clean standalone `OnPush` **`AppIconDirective` / `LucideDynamicIcon`** rendering path (either reusing `@lucide/angular`'s tiny `LucideDynamicIcon` with pure `LucideIconData` objects OR a 40-line zero-dep `svg[lucideIcon]` component in `src/app/core/icons/lucide-icon.component.ts` that keeps the exact `svg[lucideIcon]` selector and `[lucideIcon]`, `size`, `stroke-width` bindings — check which yields the smallest `main.js` and keeps all specs green!).
- Migrate all 36 files importing `Lucide*` icons to import pure icon data from `core/icons/lucide-icons` (removing `@lucide/angular` bloat from `main.js` — and optionally removing `@lucide/angular` from `package.json` if zero imports remain).

### 3. Lazy-Load Inactive i18n Locale (~80 kB Raw Saved)

- Root cause from `browser-stats.json`: `I18nService` eagerly imports both `ES_TRANSLATIONS` and `EN_TRANSLATIONS` (`160.0 kB` combined in `main.js`).
- Refactor `src/app/core/i18n/i18n.service.ts`:
  - Keep `ES_TRANSLATIONS` (the default Spanish locale) synchronous for zero flash-of-untranslated-content on default startup.
  - Dynamically load `EN_TRANSLATIONS` via `import('./en')` when switching to `'en'` or during app bootstrap (`provideAppInitializer`) if `localStorage` already has `'en'` persisted — so English users ALSO see zero FOUC while Spanish users never download the English dictionary in `main.js`!
  - Ensure all unit tests (`I18nService.setLocale('en')`) work seamlessly (await or keep sync test helper / preload in spec setup where needed).

### 4. Expand `@defer` Boundaries on Secondary Route Trees & Modals

- **`src/app/app.html:37`:** Wrap `<app-confirm-dialog />` in `@defer (when confirmDialog.isOpen())`.
- **`src/app/features/settings/pages/settings-page/settings-page.html:228-340`:** Wrap non-default tabs (`'catalog'`, `'data'`, `'privacy'`, `'advanced'`) in `@defer (on immediate)` inside their `@case` blocks, and add a brief `requestAnimationFrame`/micro-retry in `navigateToSection()` (`settings-page.ts:216-230`) so search-jump scrolling lands accurately after a deferred tab chunk mounts.
- **`src/app/features/reader/pages/reader-page/reader-page.html:171-209`:** Wrap all 4 secondary drawers/panels (`app-reader-toc-drawer`, `app-reader-search-drawer`, `app-reader-bookmarks-drawer`, `app-reader-appearance-panel`) in `@defer (when ...)` while preserving open/close slide transitions (latching a `hasOpened*` signal on first open).
- **`src/app/features/analytics/pages/stats-page/stats-page.html:92-151`:** Wrap secondary / non-default Bento widgets inside their `@case` blocks in `@defer (on viewport)` (or `@defer (on immediate)` inside `@case` for widgets hidden in default presets) with clean skeleton `@placeholder` blocks.

### 5. Build Warnings & Budget Tightening (`angular.json`)

- Add `"allowedCommonJsDependencies": ["construct-style-sheets-polyfill"]` under `projects.bookstack.architect.build.options` in `angular.json` to silence the `foliate-js` lazy-chunk CommonJS warning cleanly.
- Measure the exact final production `initial` bundle size (`npx ng build --configuration production --stats-json`) and tighten `angular.json` `initial` budgets accordingly (target: `maximumWarning` ~`750kB–850kB`, `maximumError` ~`950kB–1MB`, leaving ~150 kB headroom above the optimized size).

---

## Target Files & Line Pointers

- `angular.json` (`L17-55`)
- `src/main.ts` (`L1-5`), `src/app/app.config.ts` (`L1-27`), `src/app/app.html` (`L31-40`)
- `src/app/core/icons/` (new pure SVG icon registry + renderer)
- `src/app/core/i18n/i18n.service.ts` (`L1-49`)
- All 9 files importing from `'zod'` (`cover-color.service.ts`, `analytics-layout.schema.ts`, `app-preferences.schema.ts`, `reading-goals.schema.ts`, `book-metadata.schema.ts`, `book.schema.ts`, `ebook.schema.ts`, `backup.schema.ts`, `series.schema.ts`)
- `src/app/features/settings/pages/settings-page/settings-page.{ts,html}` (`L210-343`)
- `src/app/features/reader/pages/reader-page/reader-page.{ts,html}` (`L170-215`)
- `src/app/features/analytics/pages/stats-page/stats-page.{ts,html}` (`L90-160`)

---

## Acceptance Criteria & Verification

- `npx ng build --configuration production --stats-json` completes with **0 warnings** and **0 errors**.
- `browser-stats.json` confirms:
  - `0` files from `node_modules/zod/v4/locales/` in `main-*.js`.
  - Lucide icon footprint in `main-*.js` reduced from `356.7 kB` to `< 25 kB`.
  - Total `initial` bundle reduced from `1.37 MB` to `< 750 kB` raw.
- All icons render identically across every route and modal; switching `es` $\leftrightarrow$ `en` works smoothly online and offline (lazy chunk cached by NGSW).
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
