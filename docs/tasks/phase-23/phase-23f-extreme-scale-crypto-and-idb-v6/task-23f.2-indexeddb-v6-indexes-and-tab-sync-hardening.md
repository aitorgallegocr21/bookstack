# Task 23F.2: IndexedDB v6 Secondary Indexes, Zero-Overhead `putMany` & `TabSyncService` Hardening

- **Phase:** Phase 23F (`v2.13.0`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Upgrade `bookstackDB` from v5 to v6 with secondary IndexedDB indexes for scalable lookups, eliminate redundant per-item `localStorage` deletes during bulk IndexedDB writes, and harden cross-tab `BroadcastChannel` sync validation.

---

## Target Files & Line Pointers

- `src/app/core/utils/indexeddb-client.utils.ts` (L1-384)
- `src/app/core/services/storage-adapter.service.ts` (L1-604) + `storage-adapter.service.spec.ts`
- `src/app/core/services/tab-sync.service.ts` (L1-171) + `tab-sync.service.spec.ts`
- `src/app/core/utils/local-storage-prefs.utils.ts`

---

## Implementation Requirements

1. **IndexedDB v6 Schema Upgrade (`bookstackDB` v5 $\to$ v6):**
   - Bump `dbVersion` to `6` in `StorageAdapterService` (`getDatabaseDiagnostics()` reflects `version: 6`).
   - Inside `openBookstackDatabase` (`onupgradeneeded`), idempotently create secondary indexes (checking `!store.indexNames.contains(...)` so upgrades from v1–v5 and fresh installs are 100% safe):
     - `readingLogs`: `by_bookId` (`keyPath: 'bookId'`, `unique: false`) and `by_date` (`keyPath: 'date'`, `unique: false`).
     - `books`: `by_status` (`keyPath: 'status'`, `unique: false`).
   - Add typed query helper `idbGetAllByIndex<T>(db, storeName, indexName, query)` in `indexeddb-client.utils.ts` and expose `getAllByIndex<T>(storeName, indexName, value)` on `StorageAdapterService` (with safe `localStorage` fallback).
2. **Eliminate Redundant `localStorage` Deletes in `putMany` / `set`:**
   - Track per-store whether any legacy `localStorage` fallback keys might exist (initialized lazily once per store by checking if `localStorage` contains the store prefix, and flipped to `true` only if an IndexedDB write falls back to `localStorage`).
   - When a store has zero legacy `localStorage` fallback keys, `set()` and `putMany()` skip the $O(N)$ `removeFromLocalStorageStore()` loop entirely.
3. **`TabSyncService` Strict Payload Validation:**
   - Validate incoming `BroadcastChannel` `MessageEvent.data` strictly (shape check: `sourceTabId` non-empty string, `channel` in allowed `TabSyncChannel` whitelist, `timestamp` finite number) and silently discard malformed/unknown messages.

---

## Verification & Tests

- Unit tests in `storage-adapter.service.spec.ts` covering:
  - v5 $\to$ v6 upgrade preserving existing records and creating `by_bookId`, `by_date`, and `by_status` indexes.
  - `getAllByIndex` returning exact matching `readingLogs` / `books`.
  - `putMany` skipping redundant `localStorage.removeItem` calls when no fallback keys exist.
- Unit tests in `tab-sync.service.spec.ts` verifying malformed `BroadcastChannel` payloads are safely ignored.
- Pass `npm run verify:quiet`.
