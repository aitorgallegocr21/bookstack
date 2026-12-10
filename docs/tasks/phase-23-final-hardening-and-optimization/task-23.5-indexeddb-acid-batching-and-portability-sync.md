# Task 23.5: IndexedDB ACID Resilience, `ebookMetadata` Store, Batch Mutations & Portability Sync

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 4 (IndexedDB ACID Resilience, Batch Writes, Startup RAM Hygiene & Cross-Service Portability Sync)
- **Status:** Completed

---

## Objective

Eliminate the startup binary-blob memory spike when listing eBooks, close the rollback data-loss bug during `overwrite` imports, complete Factory Reset synchronization across every local store and cache, eliminate orphan logs/tints on book deletion or deduplication, replace all remaining sequential $N$-transaction loops with single-transaction batches, and enforce bounded in-memory LRU caching.

---

## Detailed Requirements

### 1. IndexedDB v4 (`ebookMetadata` Store) & ACID Transaction Hardening (`StorageAdapterService` + `indexeddb-client.utils.ts`)

- Bump `bookstackDB` `dbVersion` from `3` to `4` and create a lightweight **`ebookMetadata`** object store (`keyPath: 'bookId'`) storing `EbookFileInfo` (no binary `Blob`!):
  - During `onupgradeneeded` (`oldVersion < 4`), migrate any existing records from `ebookFiles` into `ebookMetadata` via a cursor (`openCursor()`) inside the upgrade transaction so existing users seamlessly upgrade with zero data loss and minimal peak RAM.
  - Update `putEbookFile()`, `putManyEbookFiles()`, `deleteEbookFile()`, `deleteManyEbookFiles()`, and `clearEbookFiles()` to update **both** `ebookFiles` and `ebookMetadata` atomically in one `db.transaction(['ebookFiles', 'ebookMetadata'], 'readwrite')`.
  - Update `listEbookFileInfos()` to read strictly from `ebookMetadata` (zero binary blob I/O on startup!).
- Add `let settled = false` guards to `clearStore()` and `replaceStore()` (preventing duplicate `localStorage` fallback writes when both `onerror` and `onabort` fire).
- Add atomic multi-store `replaceLibraryStores({ books, readingLogs, seriesMetadata })` running a single `db.transaction(['books', 'readingLogs', 'seriesMetadata'], 'readwrite')` for backup imports.
- Clear stale `localStorage` fallback keys when subsequent IndexedDB `set()` / `putMany()` calls succeed.
- Update `BooksService.add()/update()` and `ReadingLogService.add()/update()` to check the boolean return of `storage.set()`: if persistence fails (`false`, e.g., `QuotaExceededError`), do NOT silently pretend persistence succeeded — surface a clear toast/error signal and keep memory consistent with durable state.

### 2. Non-Destructive Overwrite Import Rollback & Complete Factory Reset (`DataPortabilityService`)

- **Protect eBook binaries on Overwrite Import rollback:**
  - Never call `ebookStorage.clearAll()` before staging/writing new eBooks fails! Instead:
    1. When `mode === 'overwrite'` with staged ZIP eBooks: write new staged eBooks first (keeping track of previous `bookId`s to prune ONLY after all new binaries succeed, or backing up previous binaries for modified IDs before replacing) so a `STORAGE_QUOTA_EXCEEDED` failure leaves the user's previous library + eBooks 100% intact.
    2. When `mode === 'overwrite'` with a JSON-only backup (no binaries): clear `ebookFiles` ONLY after `replaceLibraryStores()` commits, and strip dangling `book.ebook` pointers when their binary isn't present.
  - Clear `CoverColorService` cache on `overwrite` import so stale tints from deleted books are evicted immediately.
- **Complete `factoryResetAllData()` (`data-portability.service.ts:684-695`):**
  - Reset ALL local stores, preferences, and caches live without requiring a page reload:
    - `booksService.clearAll()` (cascades `ebookStorage.clearAll()`)
    - `readingLogService.clearAll()`
    - `seriesService.clearAllMetadata()`
    - `readingGoals` (`localStorage`)
    - `appPreferencesService.resetToDefaults()`
    - `themeService.reset()` (or sync from preferences)
    - `dockPositionService.reset()`
    - `confirmDialogService.resetSuppressed()`
    - `coverColorService.clearCache()`
    - `bookMetadataService.clearSessionCache()`
    - `uiStateService` sidebar collapse key + `bookstack:reader-tap-hint-seen` key + `i18n.setLocale('es')` + catalog view/sort prefs.
- Include `bookstack_cover_tints_v1` bytes in `computeStorageBreakdown()`.

### 3. Eliminate Sequential $N$-Transaction Loops & Orphan Data Leaks

- **`BooksService.remove(id)` (`books.service.ts:120-125`):**
  - Also delete all orphan `ReadingLog` entries belonging to `bookId === id` (via batched `readingLogService.removeByBookId(id)`), and call `coverColorService.evictBook(id)`.
  - On `BooksService.update(updated)` when `coverUrl` changed, call `coverColorService.evictBook(updated.id)`.
- **`DataHealthService.applyAllAutoFixes()` (`data-health.service.ts:191-197`):**
  - Accumulate repaired books & reading logs in local `Map<string, Book>` and `Map<string, ReadingLog>` and commit in **1 `booksService.updateMany()` + 1 `readingLogService.updateMany()`** transaction/signal emission.
- **`DataHealthService.confirmAndFixDuplicateIssue()` (`data-health.service.ts:535-537`):**
  - Migrate any `ReadingLog` entries referencing duplicate `bookId`s to `keeperId` (batched `updateMany`) before batch-deleting duplicates (`booksService.removeMany(duplicateIds)`).
- **`EbookStorageService.cleanupOrphans()` (`ebook-storage.service.ts:123-125`):**
  - Use `storage.deleteManyEbookFiles(orphanIds)` (1 IDB transaction + 1 `ebookIndex` signal emission).
- **`DataPortabilityService.restoreStagedEbooks()` & `applyPreferences()`:**
  - Use `storage.putManyEbookFiles()` (1 batch + 1 `ebookIndex` update) and `confirmDialogService.setSuppressedKeys(keys)` (1 `localStorage` write).
- **`CoverColorService` In-Memory LRU Cap (`cover-color.service.ts:54-57, 383-398`):**
  - Enforce `MAX_PERSISTED_ENTRIES = 500` LRU eviction directly inside `setCacheEntry()` on `this.cache`, `this.entrySignals`, and `this.resolvedKeys`, and add `evictBook(bookId: string)`.

---

## Target Files & Line Pointers

- `src/app/core/services/storage-adapter.service.ts` & `src/app/core/utils/indexeddb-client.utils.ts`
- `src/app/core/services/confirm-dialog.service.ts` (`L1-103`)
- `src/app/core/services/cover-color.service.ts` (`L50-110`, `L375-438`)
- `src/app/core/services/ui-state.service.ts` (`L1-92`)
- `src/app/features/books/services/books.service.ts` (`L45-150`)
- `src/app/features/books/services/reading-log.service.ts` (`L40-108`)
- `src/app/features/books/services/ebook-storage.service.ts` (`L1-128`)
- `src/app/features/settings/services/data-portability.service.ts` & `src/app/features/settings/utils/storage-breakdown.utils.ts`
- `src/app/features/settings/services/data-health.service.ts` (`L185-210`, `L520-550`)

---

## Acceptance Criteria & Verification

- Unit & regression tests verify:
  - IndexedDB v3 $\to$ v4 upgrade migrates existing `ebookFiles` into `ebookMetadata`, and `listEbookFileInfos()` reads strictly from `ebookMetadata`.
  - Overwrite import failure mid-eBook-write restores previous books AND preserves previous eBook binaries.
  - `factoryResetAllData()` resets every store, preference, dock/theme, suppression, and cache in memory and storage.
  - `BooksService.remove()` cascades deletion of orphan `readingLogs` and cover tint cache entries.
  - `DataHealthService.applyAllAutoFixes()` commits all fixes in $\le 1$ `booksService.updateMany` + $\le 1$ `readingLogService.updateMany` call, and duplicate merging migrates logs to `keeperId`.
  - `CoverColorService` never exceeds 500 entries in memory.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
