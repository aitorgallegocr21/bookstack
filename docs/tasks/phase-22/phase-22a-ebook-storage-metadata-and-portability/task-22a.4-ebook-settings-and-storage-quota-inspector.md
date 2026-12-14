# Task 22A.4: eBook Settings Controls, Reader Defaults & Storage Quota Manager (`/settings`)

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Expose comprehensive user controls in `/settings` for eBook metadata import behavior, physical page-count preservation, automatic reading session logging, default reader typography/themes, and per-book IndexedDB eBook storage management.

---

## Target Files & Line Pointers

- `src/app/core/models/app-preferences.model.ts` — Add `EbookMetadataMergePolicy`, `EbookReaderTheme`, `EbookReaderLayout`, `EbookReaderFontFamily`, `EbookReaderTextAlign`, `EbookReaderPreferences`, and eBook fields on `AppPreferences` (`ebookMetadataMergePolicy`, `ebookPreservePhysicalPages`, `ebookAutoLogSessions`, `readerPreferences`).
- `src/app/core/schemas/app-preferences.schema.ts` — Add Zod validation schemas with safe defaults so legacy backups import seamlessly.
- `src/app/core/services/app-preferences.service.ts` — Expose reactive signals and typed update helpers for eBook & reader preferences.
- `src/app/features/settings/models/settings-navigation.model.ts` — Register all new eBook & storage settings in `SETTINGS_SEARCH_ENTRIES` (bilingual search keywords).
- `src/app/features/settings/components/settings-catalog-reading-section/` — Add a dedicated **"eBooks & Reader"** card inside `/settings?tab=catalog` containing:
  - Metadata merge policy selector (`Ask every time` / `Auto-fill empty fields only` / `Never overwrite metadata`).
  - Toggle: **"Always preserve existing physical page count"** (default `true`).
  - Toggle: **"Automatically log reading sessions from the reader"** (default `true`).
  - Default Reader Appearance controls (Theme, Layout mode, Font family, Font size, Line height, Margins, Alignment) — synced directly with `/reader/:id` in Phase 22B.
- `src/app/features/settings/components/storage-quota-inspector/` — Upgrade the storage breakdown to display a dedicated **eBook Files (`ebookFiles`)** category with file count + total MB, plus an expandable per-book list with a 1-click **"Delete eBook file only"** button (via `ConfirmDialogService`, keeping book metadata and reading logs).
- `src/app/core/i18n/domains/settings.i18n.ts` — Add full `es` and `en` translations for all new settings controls and storage inspector items.

---

## Functional & Architectural Requirements

1. **Settings Governance (`AGENTS.md` Rule 11):**
   - Every new eBook preference is persisted in `AppPreferencesService`, validated by `AppPreferencesSchema`, included when exporting/restoring preferences in backups, and resettable via the existing _"Reset Preferences"_ selective reset in `/settings?tab=advanced`.
   - Every new control is discoverable via the instant search bar in `/settings` (`SETTINGS_SEARCH_ENTRIES`).
2. **Physical Page Preservation Default:**
   - `ebookPreservePhysicalPages` defaults to `true`, guaranteeing that users who track physical books before attaching an eBook never lose their physical page count unless they explicitly opt in.
3. **Quota Visibility & Safe Cleanup (`StorageQuotaInspectorComponent`):**
   - Compute exact eBook byte totals from `EbookStorageService.ebookIndex()`.
   - Sort per-book eBook list by `sizeBytes` descending so the heaviest files appear first for quick space recovery.
   - Deleting an eBook file from `/settings` immediately updates `StorageQuotaInspectorComponent`, removes the binary from IndexedDB, and clears `book.ebook` on the corresponding `Book` while preserving cover, rating, notes, and `ReadingLog` entries.

---

## Verification & Testing

- Run `npm run test:file -- src/app/core/services/app-preferences.service.spec.ts`.
- Run `npm run test:file -- src/app/features/settings/pages/settings-page/settings-page.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22A.4 checkbox in `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md` (Tier 1 sync).
