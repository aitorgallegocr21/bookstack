# Phase 23C: Storage v5 `bookCovers` Blob Offloading, Multi-Tab Sync, Backup Integrity & Data Health (`v2.11.0`)

- **Status:** Completed (`v2.11.0` — Architectural reliability & storage efficiency subphase)
- **Target Version:** `2.11.0` (Minor release via `npm version minor --no-git-tag-version`)
- **Planned Branch:** `perf/phase-23c-storage-v5-multitab-integrity`
- **Primary Objective:** Slash startup RAM and IndexedDB hydration latency for large libraries by migrating base64 cover images into an isolated IndexedDB v5 `bookCovers` `Blob` store, keep multiple open browser tabs synchronized in real time via `BroadcastChannel`, protect unsaved forms and reader sessions via `pagehide`/`beforeunload` guards, and harden backup security & library integrity with passphrase strength guidance, SHA-256 `.ZIP` manifests, and orphan asset cleanup.

---

## Atomic Task Breakdown

- [x] **[Task 23C.1: IndexedDB v5 `bookCovers` Blob Store & Lazy ObjectURL Hydration](task-23c.1-idb-v5-book-covers-blob-store.md)** — Upgrade `bookstackDB` to v5 with an isolated `bookCovers` (`Blob`) store, transparently migrate existing `data:image/*` base64 `Book.coverUrl` values into `bookCovers` (referencing `idb-cover://<bookId>`), resolve covers lazily with `URL.createObjectURL()` + reference-counted cleanup, and preserve 100% lossless `.ZIP`/JSON backup & `StorageQuotaInspector` parity.
- [x] **[Task 23C.2: Cross-Tab `BroadcastChannel` Sync & `pagehide`/`beforeunload` Unsaved-Changes Guards](task-23c.2-broadcast-channel-sync-and-pagehide-guards.md)** — Add `TabSyncService` using `BroadcastChannel('bookstack-sync')` to rehydrate `BooksService`, `ReadingLogService`, `SeriesService`, and `AppPreferencesService` across open tabs, flush active `ReaderSessionTrackerService` time on `pagehide`, and guard dirty `BookCreateModal`/`BookEditModal` forms on `beforeunload`.
- [x] **[Task 23C.3: Encrypted Backup Passphrase Meter, SHA-256 `.ZIP` Integrity Manifest & Orphan Asset Auditor](task-23c.3-backup-integrity-passphrase-and-orphan-auditor.md)** — Add local passphrase strength indicator for AES-GCM backups, embed and verify SHA-256 checksums (`integrity.json`) in `.ZIP` backups before overwrite, and extend `DataHealthService` to detect and purge orphan `ebookFiles`, `ebookMetadata`, `bookCovers`, and stale `CoverColorService` entries.
- [x] **[Task 23C.4: Unit & Playwright E2E Regressions, `v2.11.0` Bump & Tier-2 Sync](task-23c.4-e2e-regressions-and-release-sync.md)** — Add migration, multi-tab sync, SHA-256 tamper-detection, and orphan-cleanup E2E/unit regressions; run `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.11.0`; execute Tier-2 sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):** Passphrase strength bar transitions must honor `reducedMotion`. All new backup/health UI strings must be translated in `es` and `en`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 23C.4 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 23C.1, 23C.2, 23C.3, 23C.4 $\to$ Gemini 4 Neon (Medium/High) due to IndexedDB v5 migration, ACID rollback safety, Web Crypto SHA-256, and cross-tab reactivity.
