# Task 23C.3: Encrypted Backup Passphrase Meter, SHA-256 `.ZIP` Integrity Manifest & Orphan Asset Auditor

## Objective

Strengthen backup security and data integrity by guiding users with a local passphrase strength indicator during AES-GCM encryption, embedding and verifying a SHA-256 integrity manifest in `.ZIP` backups to catch silent archive corruption, and extending `DataHealthService` to detect and clean up orphaned binary assets (`ebookFiles`, `ebookMetadata`, `bookCovers`, and stale `CoverColorService` cache entries).

---

## Target Files

- `src/app/features/settings/utils/passphrase-strength.utils.ts` _(new pure local entropy/strength evaluator)_
- `src/app/features/settings/utils/zip-backup.utils.ts` _(SHA-256 `integrity.json` manifest generation & verification via Web Crypto `crypto.subtle.digest('SHA-256', ...)`)_
- `src/app/features/settings/components/data-portability-section/` _(render accessible strength bar + integrity warning in import preview)_
- `src/app/features/settings/utils/data-health-analyzers.utils.ts`
- `src/app/features/settings/services/data-health.service.ts`
- `src/app/core/i18n/domains/settings/` _(bilingual `es`/`en` keys)_
- Unit specs for passphrase strength, SHA-256 `.ZIP` verification, and orphan asset detection/remediation

---

## Implementation Plan

1. **Local Passphrase Strength Meter:**
   - Implement pure `evaluatePassphraseStrength(passphrase: string)` returning `{ level: 'weak' | 'fair' | 'good' | 'strong'; score: 0..4; hints: string[] }` (100% local, zero external dictionaries).
   - Display a compact, WCAG-compliant strength bar (`role="meter"`) beneath the backup encryption passphrase input in `DataPortabilitySectionComponent`, respecting `reducedMotion`.
2. **SHA-256 `.ZIP` Integrity Manifest:**
   - During `.ZIP` backup export, compute SHA-256 digests of `backup.json` and every binary asset entry, writing `integrity.json` inside the archive.
   - During `.ZIP` import preview, verify `integrity.json` when present (preserving full backward compatibility with older `.ZIP` backups that predate `integrity.json`); block/flag corrupted or tampered entries before overwrite.
3. **Orphan Asset Detection & 1-Click Cleanup in `DataHealthService`:**
   - Add an orphan-assets analyzer checking for `ebookFiles`, `ebookMetadata`, `bookCovers`, and `CoverColorService` cache keys referencing nonexistent `bookId`s.
   - Provide 1-click auto-fix remediation in `<app-data-health-section>` showing reclaimed bytes.
4. **Unit Tests:**
   - Test passphrase scoring tiers, SHA-256 tamper detection vs legacy `.ZIP` compatibility, and orphan asset detection + cleanup.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23c-storage-v5-multitab-sync-and-integrity/index.md` (Tier-1 sync) and commit.
