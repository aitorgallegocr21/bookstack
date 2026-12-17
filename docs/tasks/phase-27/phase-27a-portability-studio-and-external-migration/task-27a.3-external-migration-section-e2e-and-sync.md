# Task 27A.3: External Platforms & Migration Panel, E2E Updates & Phase 27A Release Sync

## Objective

Add the clearly separated **External Platforms & Migration** section to `/settings?tab=data` for 1-click **Goodreads**, **The StoryGraph**, and **Calibre** CSV imports plus **Goodreads-compatible CSV** export, update existing portability Playwright E2E specs to match the new expandable export disclosure, add dedicated multi-viewport E2E coverage for Phase 27A, bump the semantic version, and complete Tier-2 documentation sync.

---

## Target Files & Line Pointers

- `src/app/features/settings/components/external-migration-panel/external-migration-panel.ts` _(new standalone `OnPush` component)_
- `src/app/features/settings/components/external-migration-panel/external-migration-panel.html` _(new template: 3-column external import cards + Goodreads-compatible CSV export row)_
- `src/app/features/settings/components/external-migration-panel/external-migration-panel.spec.ts` _(new Vitest component spec)_
- `src/app/features/settings/components/data-portability-section/data-portability-section.ts` & `.html` _(mount `<app-external-migration-panel>` below a subtle `border-t border-subtle pt-6` divider and wire CSV file selection into the shared Import Preview workflow)_
- `src/app/core/i18n/domains/settings/settings-portability.i18n.ts` _(bilingual `es` / `en` copy for External Platforms section header, Goodreads/StoryGraph/Calibre cards, and Goodreads CSV export row)_
- `src/app/features/settings/models/settings-navigation.model.ts` _(register "Goodreads / StoryGraph / Calibre" keywords in `SETTINGS_SEARCH_ENTRIES` so `/settings` instant search jumps straight to the `data` tab)_
- Existing Playwright E2E specs to update for the expandable disclosure (`toggle-more-export-options-btn`) and dedicated `export-zip-with-ebooks-btn`:
  - `tests/e2e/ebook-management-flow.spec.ts` _(L258–L286)_
  - `tests/e2e/books-flow.spec.ts` _(L230–L252)_
  - `tests/e2e/series-flow.spec.ts` _(L342–L350)_
  - `tests/e2e/settings-flow.spec.ts` _(L880–L895, L1155–L1168)_
  - `tests/e2e/phase-26b-discarded-books-and-discontinued-sagas.spec.ts` _(L275–L285)_
- `tests/e2e/phase-27a-portability-studio.spec.ts` _(new multi-viewport `375px` & `1280px` Playwright regression suite)_
- `package.json` & `package-lock.json` _(bump semantic version via `npm version minor --no-git-tag-version`)_
- `docs/tasks/phase-27/phase-27a-portability-studio-and-external-migration/index.md`, `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `README.md`, `README.es.md`

---

## Implementation Plan

1. **External Platforms & Migration Component (`<app-external-migration-panel>`):**
   - Clearly separated from Native Pawlum Backups via a clean hairline divider (`mt-6 border-t border-subtle pt-6`) and minimalist header (Lucide `arrow-left-right` icon + title + 1-line subtitle).
   - **3-Column Source Import Grid (`grid grid-cols-1 gap-3 sm:grid-cols-3`):**
     - **Goodreads** card: minimalist monogram badge (`GR`), concise supported-fields summary (ratings, shelves, read dates, ISBNs), and `>= 44px` button (`data-testid="import-source-goodreads-btn"`).
     - **The StoryGraph** card: minimalist monogram badge (`SG`), concise summary (read status, half-star ratings, moods, tags, ISBNs), and `>= 44px` button (`data-testid="import-source-storygraph-btn"`).
     - **Calibre** card: minimalist monogram badge (`CA`), concise summary (series index, publisher, tags, ratings, ISBNs), and `>= 44px` button (`data-testid="import-source-calibre-btn"`).
   - Clicking any source card's import button emits `requestExternalCsvImport(preset)` (or triggers a `.csv`-filtered file input) that feeds the selected CSV file directly into `BackupImportPanelComponent`'s shared Step 2 Validation Preview (auto-detecting the format, showing `import-preview-source-preset`, and scrolling smoothly into view honoring `reducedMotion`).
   - **Universal External Export Row:**
     - Below the 3 import cards, render a clean minimalist horizontal strip (`flex flex-col gap-3 rounded-xl border border-subtle bg-surface-subtle/50 p-4 sm:flex-row sm:items-center sm:justify-between`) offering **Export Goodreads-compatible CSV** (`data-testid="export-goodreads-csv-btn"`, `min-h-[44px]`), calling `DataPortabilityService.downloadGoodreadsCsvCatalog()` and emitting status/error feedback to `DataPortabilitySectionComponent`.
2. **Settings Search Registration (`settings-navigation.model.ts`):**
   - Add searchable keywords (`goodreads`, `storygraph`, `calibre`, `migrate`, `migrar`) pointing to the `data` tab so users searching `/settings` find external migration immediately.
3. **Existing E2E Spec Updates & New Phase 27A E2E Suite:**
   - Update the 5 existing E2E specs listed above so tests targeting secondary exports (`export-json-btn`, `export-json-light-btn`, `export-csv-btn`, `export-ebook-library-btn`) click `toggle-more-export-options-btn` first, and `ebook-management-flow.spec.ts` clicks `export-zip-with-ebooks-btn`.
   - Create `tests/e2e/phase-27a-portability-studio.spec.ts` covering both `1280×800` desktop and `375×812` mobile:
     - Native Export and Import cards render side-by-side at equal height on desktop and stack with zero horizontal overflow (`scrollWidth <= clientWidth`) on `375px` mobile.
     - Primary `.ZIP` with/without eBooks buttons are visible by default while secondary formats remain hidden until `toggle-more-export-options-btn` is clicked (`aria-expanded="true"`).
     - Importing a realistic Goodreads CSV (with `="978..."` ISBN wrappers) displays the `Goodreads CSV` preset badge and imports normalized books cleanly into `/books`.
     - Importing StoryGraph and Calibre CSV fixtures normalizes ratings, statuses, series, and tags accurately.
     - Clicking `export-goodreads-csv-btn` downloads a valid Goodreads-compatible `.csv` file.
4. **Full Quality Gate & Tier-2 Release Sync:**
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump semantic version (`npm version minor --no-git-tag-version`), mark Phase 27A `Completed`, prune Phase 27A from `docs/ROADMAP.md`, update `docs/TASKS.md`, `CONTEXT.md`, `README.md`, and `README.es.md`, merge into `develop`, push `origin/develop`, and delete the completed feature branch (`AGENTS.md` Rule 5).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/components/external-migration-panel/external-migration-panel.spec.ts`
- Run `npm run verify:quiet`
- Run `npm run test:e2e`
- Execute Tier-2 documentation sync and semantic commit (`feat(settings): add External Platforms migration panel and Phase 27A E2E regressions`).
