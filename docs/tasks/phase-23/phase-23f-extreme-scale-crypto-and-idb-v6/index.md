# Phase 23F: Extreme-Scale Optimization, Cryptographic Hardening & IndexedDB v6 (`v2.13.0`)

- **Status:** In Progress (`v2.13.0` — Extreme-scale performance, memory safety, cryptographic hardening & Web Worker offloading)
- **Target Version:** `2.13.0` (Minor release via `npm version minor --no-git-tag-version`)
- **Planned Branch:** `feat/phase-23f-extreme-scale-crypto-and-idb-v6`
- **Primary Objective:** Harden BookStack for extreme library sizes (5,000–25,000 books, 15,000+ reading logs, 200+ sagas, and multi-hundred-MB backups) while elevating encrypted backup cryptography to OWASP standards. Introduce bounded LRU `ObjectURL` management, CSS `content-visibility: auto` + `/series` progressive windowing, indexed/debounced Command Palette search, IndexedDB v6 secondary indexes with zero-overhead `putMany`, OWASP PBKDF2-SHA256 (`600_000` iterations) + AES-GCM `additionalData` (AAD) with full v1 backward compatibility, and a dedicated Web Worker for `.ZIP` & crypto workloads with automatic main-thread fallback.

---

## Atomic Task Breakdown

- [x] **[Task 23F.1: `CoverBlobService` LRU Cap, `content-visibility: auto`, `/series` Windowing & Indexed Command Palette](task-23f.1-cover-blob-lru-and-gallery-rendering.md)** — Add a bounded LRU cap (`250` active entries) + safe `ObjectURL` revocation and bounded hydration concurrency to `CoverBlobService`; apply `content-visibility: auto` to `/books` & `/series` cards/rows; add progressive `IntersectionObserver` windowing + `120ms` debounced search to `/series`; pre-normalize and debounce `CommandPaletteComponent` search.
- [x] **[Task 23F.2: IndexedDB v6 Secondary Indexes, Zero-Overhead `putMany` & `TabSyncService` Hardening](task-23f.2-indexeddb-v6-indexes-and-tab-sync-hardening.md)** — Upgrade `bookstackDB` to v6 adding secondary indexes (`readingLogs` by `bookId` & `date`, `books` by `status`) via idempotent `onupgradeneeded`; skip redundant per-item `localStorage` deletes in `StorageAdapterService.putMany`/`set` when no legacy fallback keys exist; harden `TabSyncService` message validation and cross-tab `updatedAt` safety.
- [x] **[Task 23F.3: OWASP PBKDF2 (`600_000`) + AES-GCM `additionalData` (AAD) & Backward-Compatible Crypto v2](task-23f.3-backup-crypto-owasp-600k-aad-and-binary-buffers.md)** — Upgrade `backup-crypto.utils.ts` to `version: 2` (`600_000` PBKDF2-SHA256 iterations + AES-GCM AAD authenticating envelope headers) while preserving 100% backward-compatible decryption of legacy `version: 1` backups, update `EncryptedBackupEnvelopeSchema`, and add comprehensive crypto/tamper regression tests.
- [ ] **[Task 23F.4: Dedicated Portability Web Worker (`.ZIP` & Crypto Offloading with Automatic Fallback)](task-23f.4-backup-crypto-zip-web-worker.md)** — Configure `tsconfig.worker.json` + `angular.json` `webWorkerTsConfig`, implement `portability.worker.ts` + `PortabilityWorkerService` to offload `.ZIP` pack/unpack and PBKDF2/AES-GCM crypto off the main thread, wire it into `DataPortabilityService` with transparent main-thread fallback when `Worker` is unavailable, and ensure zero CSP violations.
- [ ] **[Task 23F.5: Full Verification, Opt-In Benchmark Baseline, `v2.13.0` Bump & Tier-2 Sync](task-23f.5-perf-verification-release-bump-and-tier2-sync.md)** — Update E2E/perf IndexedDB v6 helpers, pass `npm run verify:quiet` + `npm run test:e2e`, run opt-in `npm run test:perf` (and `npm run test:e2e:perf` when user approves), bump to `v2.13.0`, and perform full Tier-2 documentation sync (`CONTEXT.md`, `docs/TASKS.md`, `README*.md`, `docs/DESIGN_SYSTEM.md`).

---

## Governance & Quality Gates

- **Zero Breaking Changes:** All existing IndexedDB v5 databases must migrate cleanly to v6 with zero data loss; all existing `version: 1` encrypted backups must remain 100% decryptable.
- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):** No new animations or visual effects are introduced; `content-visibility: auto` and `/series` windowing must preserve `reducedMotion`, `adaptiveCoverTint`, and zero layout shift.
- **Opt-In Performance Benchmarking (`AGENTS.md` Section 6):** `npm run test:perf` and `npm run test:e2e:perf` remain strictly on-demand and MUST NOT run inside `npm run verify:quiet`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 23F.5 must also pass `npm run test:e2e`.
- **Recommended Model Routing (`AGENTS.md` Section 3):**
  - **Task 23F.1:** Gemini 4 Hydrogen (Medium) — well-specified LRU map, CSS `content-visibility`, `/series` windowing, and Command Palette indexing.
  - **Tasks 23F.2, 23F.3, 23F.4 & 23F.5:** Gemini 4 Neon (Medium) — IndexedDB v6 migration, Web Crypto AAD/v2, Angular Web Worker wiring, E2E verification, and Tier-2 sync.
