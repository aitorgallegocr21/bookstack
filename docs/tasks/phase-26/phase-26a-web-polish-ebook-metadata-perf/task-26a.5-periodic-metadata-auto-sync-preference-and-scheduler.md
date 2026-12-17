# Task 26A.5: Opt-In Periodic Metadata Auto-Sync Preference & Idle Background Scheduler

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — preferences schema, Settings governance, and idle-time background scheduling

---

## Objective

Add an opt-in periodic metadata auto-sync preference (`metadataAutoSyncFrequency`, defaulting to `'off'` for Local-First privacy) in `/settings?tab=data` and run a quiet, rate-limited, offline-aware idle scheduler that backfills missing metadata without blocking the UI.

---

## Scope & Implementation Details

### 1. Preferences Model, Zod Schema & Service (`@core/`)

- **Inspect & Edit:**
  - `src/app/core/models/app-preferences.model.ts`
  - `src/app/core/schemas/app-preferences.schema.ts`
  - `src/app/core/services/app-preferences.service.ts`
- **Requirements:**
  - Add `MetadataAutoSyncFrequency = 'off' | 'daily' | 'weekly' | 'monthly'`.
  - Add `metadataAutoSyncFrequency: MetadataAutoSyncFrequency` (default `'off'`) and `lastMetadataAutoSyncAt: string | null` (default `null`) to `AppPreferences` and `DEFAULT_APP_PREFERENCES`.
  - Validate both fields in `AppPreferencesSchema` (`z.enum(['off', 'daily', 'weekly', 'monthly'])`, `z.string().max(64).nullable()`).
  - Expose signal getters and `setMetadataAutoSyncFrequency()` / `setLastMetadataAutoSyncAt()` on `AppPreferencesService`.
  - Verify `factoryResetAllData()` and backup preferences export/import preserve/reset these fields cleanly.

### 2. Settings UI & Search Indexing (`/settings?tab=data`)

- **Inspect & Edit:**
  - `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.{ts,html}`
  - `src/app/features/settings/models/settings-navigation.model.ts` (`SETTINGS_SEARCH_ENTRIES`)
  - `src/app/core/i18n/domains/settings/data.i18n.ts` (`es` & `en`)
- **Requirements:**
  - Add a clean `<select id="metadata-auto-sync-frequency" name="metadataAutoSyncFrequency">` control (`Off` / `Daily` / `Weekly` / `Monthly`) with helper copy explaining that auto-sync only runs locally during browser idle time and never runs in Offline Mode.
  - Display the localized `lastMetadataAutoSyncAt` timestamp (using memoized `formatLocalizedDate` from `date-formatter.ts`) when available, or a subtle _"Never run yet"_ label.
  - Register `metadataAutoSyncFrequency` in `SETTINGS_SEARCH_ENTRIES` (`tab: 'data'`).

### 3. Quiet Idle Background Scheduler (`@features/settings/` + Root Bootstrap)

- **Create / Edit:**
  - `src/app/features/settings/services/metadata-auto-sync.service.ts` (or `src/app/core/services/` if needed without violating `@core` -> `@features` ESLint boundary — keep the scheduler in `@features/settings/` or inject cleanly via an app initializer/lazy hook so `@core` NEVER imports from `@features`!)
  - `src/app/app.ts` (trigger deferred idle check cleanly via `requestIdleCallback` with `setTimeout` fallback, cleaned up via `DestroyRef`)
- **Requirements:**
  - Pure due-date check helper: `'off'` => never due; `'daily'` => `>= 24h`; `'weekly'` => `>= 7d`; `'monthly'` => `>= 30d`.
  - Before starting any background sync, strictly verify:
    1. `appPreferences.metadataAutoSyncFrequency() !== 'off'`
    2. `!appPreferences.offlineMode()`
    3. `networkStatus.isOnline()` is `true`
    4. No manual enrichment run is already active
    5. At least 1 book has missing enrichable metadata
  - Cap each automatic idle batch (e.g., max `10` books per background cycle) with conservative rate-limiting and `AbortController` cleanup on destroy/offline toggle so CPU, memory, and public API providers are never stressed.
  - Persist `lastMetadataAutoSyncAt` upon cycle completion.

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/core/schemas/app-preferences.schema.spec.ts` / `app-preferences.service.spec.ts`: Verify default `'off'`, valid frequency persistence, and invalid fallback handling.
  - `src/app/features/settings/services/metadata-auto-sync.service.spec.ts`: Verify due-window math (`off`/`daily`/`weekly`/`monthly`), hard blocking when `offlineMode()` is `true` or browser is offline, batch cap enforcement, and `lastMetadataAutoSyncAt` update.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/services/metadata-auto-sync.service.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26A.5 `[x]` in `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` and commit with `feat(settings): add opt-in periodic metadata auto-sync preference and idle scheduler`.
