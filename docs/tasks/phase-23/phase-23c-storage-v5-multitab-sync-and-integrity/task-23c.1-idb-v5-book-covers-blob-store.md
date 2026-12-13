# Task 23C.1: IndexedDB v5 `bookCovers` Blob Store & Lazy ObjectURL Hydration

## Objective

Eliminate multi-megabyte base64 cover strings from the `books` object store and initial JS heap payload by upgrading `bookstackDB` to v5 with a dedicated `bookCovers` (`Blob`) store, resolving covers lazily via cached `ObjectURL`s while keeping `Book` domain contracts, `.ZIP`/JSON backups, and `StorageQuotaInspector` 100% lossless and backward-compatible.

---

## Target Files

- `src/app/core/utils/indexeddb-client.utils.ts`
- `src/app/core/services/storage-adapter.service.ts`
- `src/app/core/services/cover-blob.service.ts` _(new — manages `bookCovers` CRUD, `idb-cover://<bookId>` resolution, and `ObjectURL` cache/revocation)_
- `src/app/features/books/schemas/book.schema.ts` _(allow `idb-cover://` scheme in `isSafeCoverUrl`)_
- `src/app/features/books/services/books.service.ts` _(cascade delete cover blob on book removal)_
- `src/app/features/books/services/image-optimizer.service.ts` _(output `Blob` directly alongside data-URL helper)_
- `src/app/features/settings/services/data-portability.service.ts` & `storage-breakdown.utils.ts` _(include `bookCovers` in Full JSON, `.ZIP` bundles, Factory Reset, and quota breakdown)_
- Unit specs for `StorageAdapterService`, `CoverBlobService`, `BooksService`, and `DataPortabilityService`

---

## Implementation Plan

1. **IndexedDB v5 Migration (`openBookstackDatabase`):**
   - Bump `dbVersion` from `4` to `5` and create object store `bookCovers` (`keyPath: 'bookId'`, storing `{ bookId: string; blob: Blob; mimeType: string; sizeBytes: number; updatedAt: string }`).
   - Run a one-time idempotent background migration on boot (`CoverBlobService.migrateInlineBase64Covers()`) that converts legacy `data:image/*` strings in `books` into `bookCovers` `Blob` records and updates `Book.coverUrl` to `idb-cover://<bookId>` via `putMany`.
   - Keep `LocalStorage` fallback safe when IndexedDB is unavailable.
2. **Lazy `ObjectURL` Resolution & Memory Hygiene:**
   - Provide a reactive `CoverBlobService.resolveCoverSignal(bookId, coverUrl)` (or pipe/helper) returning a cached `blob:` URL once fetched on demand and revoking stale URLs when covers are updated or deleted.
3. **Full Portability & Reset Parity:**
   - Export `.ZIP` bundles directly from `bookCovers` `Blob`s (zero base64 encode/decode overhead).
   - Support restoring both legacy base64 backups and `idb-cover://` + `.ZIP` backups seamlessly, with rollback safety on overwrite failure.
   - Include `bookCovers` in `StorageQuotaInspector` and `factoryResetAllData()`.
4. **Unit Tests:**
   - Test v4 $\to$ v5 migration, lazy `ObjectURL` resolution & revocation, cascade delete, and lossless JSON/ZIP round-trip in `fake-indexeddb`.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23c-storage-v5-multitab-sync-and-integrity/index.md` (Tier-1 sync) and commit.
