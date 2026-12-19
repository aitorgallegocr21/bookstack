# Task 28C.6: Smart Client-Side Metadata & Saga Cache (IndexedDB v8 TTL LRU)

- **Phase:** Phase 28C
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Pending

---

## Objective

Upgrade `bookstackDB` to **IndexedDB v8** with a bounded, TTL-aware `metadataCache` store (`150` entries LRU; `7d` TTL for book lookups, `14d` TTL for saga lookups), wire it into `BookMetadataService` and `SeriesMetadataLookupService` for instant repeat & offline-mode hits, ensure cleanup in `factoryResetAllData()`, and expose cache metrics + **Clear cache** in `/settings?tab=advanced`.

---

## Target Files & Line Pointers

- `src/app/core/utils/indexeddb-client.utils.ts` (upgrade schema creation for `DB_VERSION = 8` creating `metadataCache` object store with `keyPath: 'key'` and `by_expiresAt` / `by_lastAccessedAt` indexes)
- `src/app/core/services/storage-adapter.service.ts` (L51–L65, plus `factoryResetAllData()` and new `metadataCacheStoreName = 'metadataCache'` helpers)
- `src/app/core/models/metadata-cache.model.ts` _(new)_ — `MetadataCacheNamespace = 'book' | 'saga'`, `MetadataCacheEntry<T>`, `MetadataCacheStats`
- `src/app/core/services/metadata-cache.service.ts` _(new)_ — bounded LRU (`150` max entries) + TTL (`7d` book / `14d` saga) over IndexedDB `metadataCache` + lightweight in-memory L1 mirror (`Map` capped at `50`), reactive `stats` signal (`entryCount`, `bookCount`, `sagaCount`), `get<T>(namespace, rawKey)`, `set<T>(namespace, rawKey, payload)`, `pruneExpired()`, `clearAll()`
- `src/app/features/books/services/book-metadata.service.ts` (L1–L505 — check `MetadataCacheService` before network fan-out for ISBN and query searches; return cached results even when `offlineMode()` is ON; populate cache on successful non-empty responses)
- `src/app/features/series/services/series-metadata-lookup.service.ts` (L1–L92 — check `MetadataCacheService` for saga lookups before Wikidata/Open Library requests; allow cache hits while `offlineMode()` is ON)
- `src/app/features/settings/components/settings-advanced-section/settings-advanced-section.ts` (add Metadata Cache card showing cached entries count and **Clear metadata cache** button)
- `src/app/features/settings/models/settings-navigation.model.ts` (L39+ — register cache / clear cache keywords in `SETTINGS_SEARCH_ENTRIES`)
- `src/app/core/i18n/domains/` (`settings`, `common` in `es` & `en`)

---

## Requirements

1. **IndexedDB v8 & Non-Destructive Upgrade:**
   - Bump `dbVersion` from `7` to `8` in `StorageAdapterService` and `indexeddb-client.utils.ts`.
   - `onupgradeneeded` creates `metadataCache` store only if `!db.objectStoreNames.contains('metadataCache')` (zero impact on existing v7 stores).
   - Exclude `metadataCache` from JSON/`.ZIP` backups (ephemeral cache only), but **include** `metadataCache` in `factoryResetAllData()`.
2. **TTL & Bounded LRU Eviction:**
   - Normalize cache keys deterministically (`namespace + ':' + normalizedQueryOrIsbn + ':' + locale`).
   - TTL: `7 * 24 * 60 * 60 * 1000` ms (`7d`) for `'book'`, `14 * 24 * 60 * 60 * 1000` ms (`14d`) for `'saga'`.
   - On `get()`, if `Date.now() > entry.expiresAt`, delete lazily and return `null`; otherwise touch `lastAccessedAt` and return payload.
   - On `set()`, skip empty result arrays (`[]`), prune expired entries, and if total count exceeds `150`, evict the oldest `lastAccessedAt` entries in a single transaction.
   - Validate deserialized payloads safely (ignore/delete corrupted entries rather than throwing).
3. **Offline Mode Harmony:**
   - When `appPreferences.offlineMode()` is `true`, `BookMetadataService` and `SeriesMetadataLookupService` MUST still serve valid non-expired cache hits while strictly blocking any outbound `fetch()`.
4. **Settings Governance (Rule 11):**
   - Expose cached entry count (books + sagas) and a 1-click **Clear metadata cache** button in `/settings?tab=advanced` with confirmation/feedback, registered in `SETTINGS_SEARCH_ENTRIES` (`es`/`en`).

---

## Verification

- Unit tests: `metadata-cache.service.spec.ts` (TTL expiry, 150-entry LRU eviction, key normalization, `clearAll()`, corrupted entry resilience), `storage-adapter.service.spec.ts` (IDB v8 migration + `factoryResetAllData()` clears `metadataCache`), `book-metadata.service.spec.ts` & `series-metadata-lookup.service.spec.ts` (cache hit skips `fetch`, offline mode serves cached entry).
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` (IDB v8 + `MetadataCacheService`).
