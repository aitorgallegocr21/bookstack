# Task 23.1: i18n Monolith Splitting, Dead-Key Pruning & Clean Architecture Boundaries

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 1 (Token Hygiene & i18n Parity) & Pillar 7 (Clean Architecture Boundaries)
- **Status:** Pending

---

## Objective

Establish a low-token, dependency-clean foundation for the rest of Phase 23 by splitting the 3 oversized i18n dictionaries (>850 lines each), removing dead i18n keys and unused preferences, migrating hardcoded UI strings into `I18nService`, adding an automated ES/EN parity test, and resolving all 3 `core/`/`shared/` $\to$ `features/` Clean Architecture boundary violations.

---

## Detailed Requirements

### 1. Split i18n Monoliths (Zero Consumer Breakage)

- **`src/app/core/i18n/domains/settings.i18n.ts` (`1,751L`):** Split into `src/app/core/i18n/domains/settings/`:
  - `settings-shell.i18n.ts` (tabs, search, backup reminder, general preferences)
  - `settings-catalog.i18n.ts` (`catalogReading`)
  - `settings-portability.i18n.ts` (`storage`, `portability`)
  - `settings-maintenance.i18n.ts` (`coverEnrichment`, `dataHealth`)
  - `settings-system.i18n.ts` (`privacyScanner`, `advanced`, `dangerZone`)
  - Re-export composed `SettingsI18n`, `ES_SETTINGS`, and `EN_SETTINGS` from `domains/settings.i18n.ts`.
- **`src/app/core/i18n/domains/books.i18n.ts` (`1,181L`):** Split into `src/app/core/i18n/domains/books/`:
  - `books-catalog.i18n.ts` (`books`, `catalog`)
  - `books-form.i18n.ts` (`bookForm`, `cover`, `lookup`)
  - `books-detail.i18n.ts` (`bookDetail`, `readingLog`, `ebookAttach`)
  - Re-export composed `BooksI18n`, `ES_BOOKS`, and `EN_BOOKS` from `domains/books.i18n.ts`.
- **`src/app/core/i18n/domains/analytics.i18n.ts` (`874L`):** Split into `src/app/core/i18n/domains/analytics/`:
  - `analytics-shell.i18n.ts` (title, periods, layout, widgets, kpis, emptyState)
  - `analytics-charts.i18n.ts` (velocity, composition, habits, heatmap, goalProjection, genres)
  - `analytics-insights.i18n.ts` (lengthLongevity, publicationEras, sagas, backlogPublishers, records, drilldown, readingCard, topBooks)
  - Re-export composed `AnalyticsI18n`, `ES_ANALYTICS`, and `EN_ANALYTICS` from `domains/analytics.i18n.ts`.

### 2. Prune Dead i18n Keys, Dead `quickPageStep` Preference & Migrate Hardcoded Strings

- Remove unused `quickPageStep` preference from `AppPreferences`, `DEFAULT_APP_PREFERENCES`, `AppPreferencesSchema`, and `AppPreferencesService` (keep schema forgiving via `.strip()` / `.passthrough()` ignore on older backups so importing old backups with `quickPageStep` never fails!).
- Prune confirmed dead i18n keys across `settings`, `about`, `dashboard`, `books`, `analytics`, `series`, and `reader` (verify zero grep matches in `src/` before removing each key):
  - `settings.catalogReading.{quickPageStepLabel,quickPageStepDescription,allConfirmationsRestored}`, `settings.placeholders.*`, `settings.languageSectionTitle`, `settings.languageSectionDescription`, `settings.roadmapNote`, `settings.tabs.expertBadge`, `settings.preferences.suppressedConfirms*`, `settings.portability.previewInvalidLogs`, `settings.coverEnrichment.{incompleteMetadataBadge,startIsbnEnrichmentAction}`, `settings.dataHealth.{issuesDetectedLabel,autoFixableLabel}`.
  - `about.{appInfoTitle,versionLabel,technologyLabel,technologyValue,platformLabel,platformValue,authorshipTextPrefix}` and `about.features.responsive`.
  - `dashboard.{statsAria,pickNextRead}`, `books.{viewCatalog,viewSeries}`, `catalog.clearFilters`, `catalog.drawer.{starsSuffix,genreTitle,genreAll}`, `bookForm.{seriesAutocompleteHint,seriesSuggestionsAria}`, `bookForm.lookup.enableCamera`, `ebookAttach.{errorSaveFailed,fileSizeLabel,readSoonLabel}`, `stats.placeholderNote`, `stats.velocity.movingAverageLabel`, `stats.heatmap.tooltipSessions`, `stats.goalProjection.{projectedDate,dailyPaceNeeded}`, `stats.genres.{shareLabel,unclassified}`, `stats.publicationEras.unknownYear`, `stats.backlogPublishers.noPublishers`, `stats.readingCard.copyImage`, `series.detail.unnumberedVolume`, `reader.{progressLabel,toggleHudAria,previousChapter}`.
- Migrate all 5 hardcoded UI strings into `I18nService`:
  1. `src/app/app.html:50` (`aria-label="Cerrar aviso"` $\to$ `i18n.t().common.close` or `common.dismissNotice`).
  2. `src/app/features/books/components/catalog-toolbar/catalog-toolbar.html:3,47,101,127,141` (all 5 hardcoded Spanish `aria-label` / `<label>` strings $\to$ `books-catalog.i18n.ts`).
  3. `src/app/features/settings/services/data-portability.service.ts:260-261` (`'Unknown Author' : 'Sin autor'` / `'Untitled' : 'Sin título'` $\to$ `settings-portability.i18n.ts`).
  4. `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.ts:32-50` (duration unit suffixes `d`, `m`/`mo`, `a`/`y` $\to$ `analytics-insights.i18n.ts`).
  5. `src/app/features/analytics/components/activity-heatmap-widget/activity-heatmap-widget.html:127` (hardcoded `"min"` $\to$ `i18n.t().stats.velocity.minutesUnit` or `bookDetail.minutesUnit`).

### 3. Fix All 3 Clean Architecture Boundary Violations

- Create **`src/app/core/models/ebook-storage.model.ts`** containing `EbookFormat`, `SUPPORTED_EBOOK_EXTENSIONS`, `EBOOK_MIME_TYPES`, `EbookFileRecord`, `EbookFileInfo`, `EbookMetadataMergePolicy`, `EbookStorageErrorCode`, and `EbookStorageError`. Re-export them from `src/app/features/books/models/ebook.model.ts`.
- Create **`src/app/core/models/book-status.model.ts`** containing `BookStatus`, `BOOK_STATUS_CONFIG`, `BOOK_RATING_MIN`, `BOOK_RATING_MAX`, and `BOOK_RATING_STEP`. Re-export them from `src/app/features/books/models/book.model.ts`.
- Update:
  - `src/app/core/services/storage-adapter.service.ts:13-17`
  - `src/app/core/models/app-preferences.model.ts:1-4`
  - `src/app/shared/utils/book-display.utils.ts:1-5` (and its `.spec.ts`)
- Verify `grep -rn "from '.*features/" src/app/core/ src/app/shared/` returns **0 matches**.

### 4. Automated i18n Parity Spec

- Create `src/app/core/i18n/i18n-parity.spec.ts` verifying:
  - 100% recursive key parity between `ES_TRANSLATIONS` and `EN_TRANSLATIONS`.
  - 100% `{placeholder}` token parity for every string leaf across both locales.
  - Zero empty string values.

---

## Target Files & Line Pointers

- `src/app/core/i18n/domains/settings.i18n.ts` (`L1-1751`) $\to$ split into `domains/settings/*.i18n.ts`
- `src/app/core/i18n/domains/books.i18n.ts` (`L1-1181`) $\to$ split into `domains/books/*.i18n.ts`
- `src/app/core/i18n/domains/analytics.i18n.ts` (`L1-874`) $\to$ split into `domains/analytics/*.i18n.ts`
- `src/app/core/i18n/domains/about.i18n.ts` (`L1-217`), `dashboard.i18n.ts`, `series.i18n.ts`, `reader.i18n.ts`
- `src/app/core/models/app-preferences.model.ts` (`L1-115`), `src/app/core/schemas/app-preferences.schema.ts` (`L1-217`), `src/app/core/services/app-preferences.service.ts` (`L1-232`)
- `src/app/core/services/storage-adapter.service.ts` (`L1-25`)
- `src/app/shared/utils/book-display.utils.ts` (`L1-27`) & `book-display.utils.spec.ts`
- `src/app/features/books/models/book.model.ts` (`L1-60`) & `ebook.model.ts` (`L1-127`)
- `src/app/app.html` (`L39-55`)
- `src/app/features/books/components/catalog-toolbar/catalog-toolbar.html` (`L1-150`)
- `src/app/features/settings/services/data-portability.service.ts` (`L255-270`)
- `src/app/features/analytics/components/backlog-publishers-widget/backlog-publishers-widget.ts` (`L25-58`)
- `src/app/features/analytics/components/activity-heatmap-widget/activity-heatmap-widget.html` (`L120-135`)

---

## Acceptance Criteria & Verification

- Every split i18n module is `< 450` lines.
- `grep -rn "from '.*features/" src/app/core/ src/app/shared/` outputs nothing.
- `npm run test:file -- src/app/core/i18n/i18n-parity.spec.ts` passes.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
