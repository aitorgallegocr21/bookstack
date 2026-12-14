# Task 23F.4: Dedicated Portability Web Worker (`.ZIP` & Crypto Offloading with Automatic Fallback)

- **Phase:** Phase 23F (`v2.13.0`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Offload CPU-intensive `.ZIP` compression/decompression and `PBKDF2-SHA256` / `AES-GCM-256` backup encryption/decryption to a dedicated Web Worker so exporting or importing massive libraries (5,000+ books + covers/eBooks) never freezes the UI thread, with transparent automatic fallback to main-thread execution in environments without `Worker` support.

---

## Target Files & Line Pointers

- `tsconfig.worker.json` (new)
- `angular.json` (L17-36 — add `webWorkerTsConfig: "tsconfig.worker.json"`)
- `src/app/features/settings/workers/portability.worker.ts` (new)
- `src/app/features/settings/services/portability-worker.service.ts` (new) + `portability-worker.service.spec.ts`
- `src/app/features/settings/services/data-portability.service.ts` (L1-657) + `data-portability.service.spec.ts`
- `src/app/features/settings/utils/zip-archive.utils.ts` (L1-448)
- `src/app/features/settings/utils/backup-crypto.utils.ts` (L1-236)

---

## Implementation Requirements

1. **Angular Web Worker Build Setup:**
   - Create `tsconfig.worker.json` extending `tsconfig.json` with `"lib": ["es2022", "webworker"]` and `"include": ["src/**/*.worker.ts"]`.
   - Register `"webWorkerTsConfig": "tsconfig.worker.json"` under `architect.build.options` in `angular.json`.
   - Confirm `src/index.html` CSP (`worker-src 'self' blob:`) and `ngsw-config.json` work cleanly with the emitted worker bundle.
2. **Typed Worker Protocol (`portability.worker.ts`):**
   - Support 4 request actions using `Transferable` `ArrayBuffer`s where possible to minimize memory copies:
     - `createZip` (`entries` $\to$ `Uint8Array`)
     - `readZip` (`Uint8Array` $\to$ `ZipReadEntry[]`)
     - `encryptBackup` (`plaintext`, `password`, `payloadType` $\to$ `EncryptedBackupEnvelope`)
     - `decryptBackup` (`envelope`, `password` $\to$ `{ payloadType, bytes, text }`)
   - Propagate structured error codes (`BackupCryptoError.code` / ZIP error messages) cleanly back to the caller.
3. **Resilient `PortabilityWorkerService`:**
   - Lazily instantiate the `Worker` on first heavy operation (zero startup overhead when user never opens `/settings`).
   - Detect `typeof Worker === 'undefined'` or worker initialization errors and transparently fall back to direct calls (`createZipArchive`, `readZipArchive`, `encryptBackupPayload`, `decryptBackupPayload`) so Vitest/jsdom and restricted browsers always succeed.
   - Terminate the worker cleanly via `DestroyRef.onDestroy()` (and optionally terminate after idle timeout, e.g., `60s`, to free worker RAM).
4. **`DataPortabilityService` Integration:**
   - Route `.ZIP` creation/reading and encrypted backup encrypt/decrypt through `PortabilityWorkerService` while keeping public method signatures 100% unchanged.

---

## Verification & Tests

- Unit tests in `portability-worker.service.spec.ts` verifying:
  - Main-thread fallback when `Worker` is unavailable.
  - Mocked `Worker` message round-trip, transferable dispatch, structured error propagation (`BackupCryptoError`), and `terminate()` cleanup on destroy.
- Existing `data-portability.service.spec.ts` passes unchanged.
- `npm run verify:quiet` (including production `ng build`) passes with 0 warnings/errors and worker chunk emitted cleanly.
