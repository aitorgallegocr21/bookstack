# Task 28D.4: Modularize Portability & Settings Navigation (`data-portability.service.ts`, `zip-backup.utils.ts`, `settings-navigation.model.ts`)

- **Phase:** Phase 28D
- **Recommended Model:** Gemini Helium (High)
- **Status:** Completed

---

## Objective

Split `data-portability.service.ts` (`754` lines), `zip-backup.utils.ts` (`683` lines), and `settings-navigation.model.ts` (`674` lines) into cohesive `< 400`-line modules while maintaining barrel re-exports and zero breaking import changes.

---

## Target Files

- `src/app/features/settings/services/data-portability.service.ts` → split export orchestration, import preview/commit, and factory-reset/clear flows into focused helpers under `src/app/features/settings/utils/`
- `src/app/features/settings/utils/zip-backup.utils.ts` → split pack/export (`zip-backup-export.utils.ts`) and unpack/verify (`zip-backup-import.utils.ts`) while re-exporting from `zip-backup.utils.ts`
- `src/app/features/settings/models/settings-navigation.model.ts` → split `SETTINGS_SEARCH_ENTRIES` by tab or into `settings-search-entries.data.ts` while re-exporting from `settings-navigation.model.ts`

---

## Requirements

1. Every refactored file and extracted module MUST be `< 400` lines.
2. Preserve SHA-256 `integrity.json` verification, PBKDF2/AES-GCM v2+v1 decryption, entity share snapshot auto-detection, and all `SETTINGS_SEARCH_ENTRIES` keywords.
3. Ensure initial production bundle stays strictly `< 950 kB`.
4. Pass `npm run verify:quiet`.
