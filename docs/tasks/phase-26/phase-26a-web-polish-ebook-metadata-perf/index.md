# Phase 26A: Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance

- **Status:** Planned (Atomic Tasks Documented)
- **Planned Branch:** `feat/phase-26a-web-polish-ebook-metadata-perf`
- **Target Version:** `v3.1.0` (combined release with Phase 26B)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Goal:** Eliminate real-world UX friction across `BookDetailModal` and `/reader/:id`, close legacy `synopsis` & `genre` metadata gaps with an actionable `/settings?tab=data` audit and legacy `notes -> synopsis` helper, add opt-in periodic metadata auto-sync (`'off'` by default), and resolve the hardware/GPU usage spike when `BookDetailModalComponent` is open.

---

## Locked Design Decisions

1. **Book Detail Mobile eBook Card & GPU/CPU Performance Fix:**
   - Redesign the attached eBook card in `book-detail-modal.html` for mobile (`320px–639px`) by stacking file metadata above balanced `grid-cols-2` **Replace** and **Remove** buttons (`>= 44px` touch targets, zero horizontal overflow).
   - Eliminate the compositor/GPU spike when `BookDetailModalComponent` is open by replacing the expensive full-screen `backdrop-blur-sm` scrim over scrolling catalog layers with a GPU-light translucent scrim (preserving visual depth while honoring `reducedMotion`), deferring below-the-fold `<app-book-annotations-section>` with `@defer`, removing the leftover `CommonModule` import, and sorting `bookLogs` via lightweight ISO string comparison instead of repeated `new Date()` allocations.
2. **In-Reader Text Selection Popover (`/reader/:id`):**
   - Enable comfortable text selection inside the `foliate-js` reader iframe on both desktop mouse selection and mobile touch selection without breaking `30%/40%/30%` tap zones or swipe navigation.
   - Surface a lightweight floating action popover anchored near the active selection offering **Quote**, **Note**, or **Bookmark** (with optional quick comment), saving directly to `ReadingAnnotationsService` with CFI location and syncing bidirectionally with `BookDetailModal`.
3. **Full `synopsis` & `genre` Backfill + Open Library Work Description Fallback:**
   - Extend `CoverEnrichmentService` and `cover-enrichment-merge.utils.ts` to non-destructively backfill missing `synopsis` and `genre` alongside `cover`, `totalPages`, `publicationYear`, `publisher`, `isbn`, and `series`.
   - Upgrade `BookMetadataService` with an on-demand Open Library `/works/{key}.json` description fallback when search candidates omit `description`, respecting `offlineMode()` and `AbortSignal`.
4. **Settings Missing-Fields Audit & Interactive Legacy Notes → Synopsis Helper (`/settings?tab=data`):**
   - Display a concise missing-fields summary (`synopsis`, `cover`, `isbn`, `publisher`, `publicationYear`, `genre`, `totalPages`) with 1-click targeted enrichment.
   - Provide an interactive, non-destructive **Legacy Notes → Synopsis Helper** listing books where `notes` is populated and `synopsis` is empty, allowing the user to **Move** or **Copy** selected entries into `synopsis` without silently overwriting personal notes.
5. **Opt-In Periodic Metadata Auto-Sync (`/settings?tab=data`):**
   - Persist `metadataAutoSyncFrequency` (`'off' | 'daily' | 'weekly' | 'monthly'`, default `'off'` for strict Local-First privacy) and `lastMetadataAutoSyncAt` in `AppPreferencesService` + `AppPreferencesSchema`.
   - Register in `SETTINGS_SEARCH_ENTRIES`, translate in `es` & `en`, and run silently during browser idle time only when enabled, due, and `offlineMode()` is `false` (strict rate limits, zero UI blocking).

---

## Atomic Task Breakdown

- [x] **[Task 26A.1: Book Detail Mobile eBook Card Redesign & GPU/CPU Performance Fix](task-26a.1-book-detail-mobile-ebook-card-and-gpu-perf-fix.md)** — Redesign the attached eBook card for `320px–639px` viewports, replace full-screen `backdrop-blur-sm` with a GPU-light scrim, defer `<app-book-annotations-section>` with `@defer`, remove `CommonModule`, and optimize `bookLogs` sorting.
- [x] **[Task 26A.2: In-Reader Text Selection Floating Popover for Quotes, Notes & Bookmarks](task-26a.2-reader-text-selection-popover-annotations-sync.md)** — Wire desktop & mobile touch text selection inside `EbookReaderViewportComponent` to a clean floating action popover (**Quote** / **Note** / **Bookmark** + optional note) synced with `ReadingAnnotationsService` and `BookDetailModal`.
- [x] **[Task 26A.3: Full `synopsis` & `genre` Enrichment Engine & Open Library Work Description Fallback](task-26a.3-metadata-synopsis-genre-enrichment-and-ol-work-fallback.md)** — Extend `CoverEnrichmentService` & `cover-enrichment-merge.utils.ts` for `synopsis` and `genre`, and add on-demand Open Library `/works/{key}.json` description fallback in `BookMetadataService`.
- [x] **[Task 26A.4: Settings Missing-Fields Audit Panel & Interactive Legacy Notes → Synopsis Helper](task-26a.4-settings-missing-fields-audit-and-legacy-notes-helper.md)** — Add missing-fields breakdown with targeted enrichment and an interactive **Move / Copy** helper for legacy `notes` → `synopsis` migration in `/settings?tab=data`.
- [x] **[Task 26A.5: Opt-In Periodic Metadata Auto-Sync Preference & Idle Background Scheduler](task-26a.5-periodic-metadata-auto-sync-preference-and-scheduler.md)** — Add `metadataAutoSyncFrequency` (default `'off'`) and `lastMetadataAutoSyncAt` to `AppPreferencesService` + Zod + `/settings?tab=data` + `SETTINGS_SEARCH_ENTRIES`, plus a quiet idle-time scheduler honoring `offlineMode()`.
- [ ] **[Task 26A.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Sync](task-26a.6-e2e-regressions-verification-and-tier2-release-sync.md)** — Add Playwright E2E coverage across desktop & `375px` mobile for all Phase 26A features, pass `verify:quiet` + `test:e2e`, sync Phase 26A Tier-2 docs (version `v3.1.0` bumps upon completing Phase 26B), and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - `metadataAutoSyncFrequency` persisted via `AppPreferencesService` + `AppPreferencesSchema`, exposed in `/settings?tab=data`, indexed in `SETTINGS_SEARCH_ENTRIES`, and translated in `es` & `en`.
  - All modal scrims, selection popovers, and collapsible sections MUST honor `html[data-reduced-motion='reduce']`, `@media (prefers-reduced-motion: reduce)`, `adaptiveCoverTint`, and `offlineMode()`.
- **Anti-Regression Guardrails (`AGENTS.md` Section 6):**
  - Remove `CommonModule` from `book-detail-modal.ts`; never reintroduce `CommonModule` or `@lucide/angular` imports.
  - Every `<input>`, `<select>`, and `<textarea>` in the selection popover and Settings panels MUST declare `id` or `name`.
  - Every `fetch()` in Open Library work-description lookup and periodic auto-sync MUST check `appPreferences.offlineMode()` first and support `AbortSignal`.
  - Keep `<app-book-annotations-section>` and secondary Settings modals wrapped in `@defer`.
  - Never use `new Date()` inside `.sort()` or `computed()` loops; use ISO string comparison or memoized helpers in `date-formatter.ts`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 26A.6 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Hydrogen (Medium):** Tasks 26A.1, 26A.4
  - **Gemini 4 Neon (Medium):** Tasks 26A.2, 26A.3, 26A.5
  - **Gemini 4 Neon (High):** Task 26A.6 (E2E regressions + Tier-2 sync)
