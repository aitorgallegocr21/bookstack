# Task 21.4: Full `.ZIP` Backup Export/Import Round-Trip Parity & Preview Hardening (`/settings`)

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Guarantee that any full `.ZIP` bundle exported from `/settings` can be re-imported seamlessly with 100% lossless round-trip fidelity across every BookStack data domain (`books`, binary `covers/*`, `readingLogs`, `seriesMetadata`, `readingGoals`, `preferences`, and `confirmSuppressions`), resiliently handling nested ZIP folders and missing cover files without dropping books.

---

## Target Files & Line Pointers

- `src/app/features/settings/services/data-portability.service.ts` (`L119-L217`, `L421-L565`, `L685-L755`, `L1183-L1292`) — Harden `exportZipBundle()`, `analyzeImportZipFile()`, `rehydrateZipBookRecord()`, `captureCurrentPreferences()`, and `applyPreferences()`.
- `src/app/features/settings/schemas/backup.schema.ts` (`L17-L79`) — Add optional `confirmSuppressions` to `BackupPreferencesSchema` and ensure `BackupEnvelopeSchema` accepts all exported fields cleanly.
- `src/app/features/settings/models/data-portability.model.ts` — Add `confirmSuppressions` to `BackupPreferences` and `rehydratedCoversCount` (optional/number) to `ImportPreviewSummary`.
- `src/app/features/settings/components/data-portability-section/data-portability-section.ts` (`L172-L316`) & `data-portability-section.html` (`L395-L571`) — Properly `await` and handle errors in `onExportZip()` / `onExportJson()` / `onExportLightJson()`, accept `application/x-zip-compressed` in `<input accept>`, and surface `seriesMetadata` & cover counts in the import preview card.
- `src/app/features/settings/services/data-portability.service.spec.ts` — Add end-to-end round-trip unit/regression tests for full `.ZIP` export $\to$ import (`merge` and `overwrite`), nested-folder ZIPs, and missing-cover graceful fallback.

---

## Root-Cause Gaps Addressed

1. **Silent Book Drop on Unresolved Relative Cover Paths (`rehydrateZipBookRecord`):**
   - `exportZipBundle()` rewrites base64 covers to relative paths (`covers/<bookId>.webp`).
   - Previously, if `entries.get(normalizedPath)` missed (e.g., because the user unzipped & re-zipped into a subfolder like `backup/covers/<id>.webp`, or deleted a cover image), `coverUrl` remained `"covers/<id>.webp"`. `BookSchema.safeParse()` then rejected the book because `isSafeCoverUrl()` blocks relative paths, silently dropping the entire book into `invalidBooksCount`!
   - **Fix:** Resolve relative cover paths both directly and with any nested folder prefix (`path.endsWith('/' + normalizedPath)`), AND if no matching cover binary exists in the ZIP, delete `coverUrl` instead of leaving an invalid relative string so the book record is never lost.
2. **Complete Preferences & Confirm Suppressions Parity:**
   - Include `confirmSuppressions` (`StorageAdapterService.getConfirmSuppressions()` / `saveConfirmSuppressions()`) inside `BackupPreferences` so full `.ZIP` and `.JSON` backups preserve confirmation suppression choices too.
3. **ZIP Import Detection & Export Error Handling:**
   - Expand `<input type="file" accept="...">` to include `application/x-zip-compressed`.
   - Also detect `.zip` archives by magic header bytes (`PK\x03\x04`) when a browser/OS provides an empty MIME type or stripped extension.
   - `await` `downloadZipBundle()` / `downloadJsonBackup()` / `downloadLightweightJsonBackup()` in `DataPortabilitySectionComponent` with `isExporting` guard and try/catch error feedback.
4. **Transparent Import Preview Counters:**
   - Show `validSeriesMetadata.length` and rehydrated covers count in the Step 2 import preview panel so users have full visibility before clicking Merge or Overwrite.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/settings/services/data-portability.service.spec.ts`.
- Run `npm run test:file -- src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.4 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
