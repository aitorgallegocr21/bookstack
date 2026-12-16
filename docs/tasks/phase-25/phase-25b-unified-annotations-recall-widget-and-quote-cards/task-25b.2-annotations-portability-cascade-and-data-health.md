# Task 25B.2: Annotations Portability (JSON/`.ZIP`), Cascade Delete, Factory Reset, TabSync & Data Health

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium) — cross-cutting persistence, backup/restore rollback, cross-tab sync, and integrity audits

---

## Objective

Guarantee full Local-First lifecycle integrity for `readingAnnotations`: cascade-delete on book removal, complete Factory Reset, cross-tab synchronization via `BroadcastChannel`, lossless JSON/`.ZIP` + AES-GCM encrypted backup/import round-trips (Merge & Overwrite with rollback), storage byte breakdown, and orphan annotation auditing in `DataHealthService`.

---

## Scope & Implementation Details

### 1. Cascade Delete, Factory Reset & Cross-Tab Sync

- **Inspect & Edit:**
  - `src/app/domain/books/services/books.service.ts` (cascade-delete annotations on `deleteBook` and restore on 5-second Delete Undo toast!)
  - `src/app/core/services/tab-sync.service.ts` (add `'annotations'` sync topic / rehydration hook)
  - `src/app/features/settings/services/data-portability.service.ts` (`factoryResetAllData()`)
- **Requirements:**
  - Deleting a book MUST cascade-delete its `readingAnnotations` (and stash them in the Undo snapshot so clicking Undo within 5s restores the book's annotations too).
  - `factoryResetAllData()` MUST clear `readingAnnotations` along with all other stores.
  - Multi-tab edits to annotations broadcast via `TabSyncService` so open tabs rehydrate cleanly.

### 2. Full Backup / Import Portability (JSON, `.ZIP`, Encrypted v2)

- **Inspect & Edit:**
  - `src/app/features/settings/models/data-portability.model.ts`
  - `src/app/features/settings/schemas/backup.schema.ts`
  - `src/app/features/settings/utils/backup-merge.utils.ts`
  - `src/app/features/settings/utils/zip-backup.utils.ts`
  - `src/app/features/settings/services/data-portability.service.ts`
  - `src/app/features/settings/utils/storage-breakdown.utils.ts`
- **Requirements:**
  - Add optional `annotations?: ReadingAnnotation[]` to `BackupEnvelope` & `BackupEnvelopeSchema` (bounded `.max(100_000)`), ensuring backward compatibility with pre-Phase 25B backups that omit `annotations`.
  - Support both `Merge` (deduplicate by `id`, keeping newest `updatedAt`, filtering out annotations whose `bookId` does not exist) and `Overwrite` (with full transactional rollback on failure) in `backup-merge.utils.ts`.
  - Include `annotationsCount` in `ImportPreviewSummary` and `readingAnnotations` byte sizing in `StorageQuotaInspector`.

### 3. Data Health Orphan Auditor

- **Inspect & Edit:**
  - `src/app/features/settings/utils/data-health-analyzers.utils.ts`
  - `src/app/features/settings/services/data-health.service.ts`
- **Requirements:**
  - Detect orphan `readingAnnotations` referencing non-existent `bookId`s and provide 1-click cleanup remediation in `/settings`.

---

## Verification & Tests

- **Unit Tests:**
  - `src/app/features/settings/utils/backup-merge.utils.spec.ts`: Verify `annotations` Merge & Overwrite reconciliation and orphan filtering.
  - `src/app/features/settings/services/data-portability.service.spec.ts`: Verify JSON/`.ZIP` export-import round-trip preserves annotations, legacy backups without `annotations` succeed, and `factoryResetAllData()` clears `readingAnnotations`.
  - `src/app/domain/books/services/books.service.spec.ts`: Verify `deleteBook()` cascade-deletes annotations and Undo restores them.
  - `src/app/features/settings/utils/data-health-analyzers.utils.spec.ts`: Verify orphan annotation detection.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/utils/backup-merge.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25B.2 `[x]` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md` and commit with `feat(portability): integrate readingAnnotations into backups, cascade delete, tab sync and data health`.
