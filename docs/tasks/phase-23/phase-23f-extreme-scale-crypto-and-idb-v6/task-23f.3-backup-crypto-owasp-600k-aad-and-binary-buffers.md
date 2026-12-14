# Task 23F.3: OWASP PBKDF2 (`600_000`) + AES-GCM `additionalData` (AAD) & Backward-Compatible Crypto v2

- **Phase:** Phase 23F (`v2.13.0`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Upgrade BookStack's encrypted backup envelope to OWASP-recommended PBKDF2-SHA256 work factor (`600_000` iterations) and authenticate envelope header metadata via AES-GCM `additionalData` (AAD), while preserving 100% backward compatibility with existing `version: 1` encrypted backups.

---

## Target Files & Line Pointers

- `src/app/features/settings/utils/backup-crypto.utils.ts` (L1-236) + `backup-crypto.utils.spec.ts`
- `src/app/features/settings/models/data-portability.model.ts`
- `src/app/features/settings/schemas/backup.schema.ts` + `backup.schema.spec.ts`

---

## Implementation Requirements

1. **Crypto Envelope v2 with OWASP KDF & AES-GCM AAD:**
   - Bump `BACKUP_CRYPTO_VERSION` to `2` and `BACKUP_CRYPTO_ITERATIONS` to `600_000` (keeping `BACKUP_CRYPTO_MIN_ITERATIONS = 100_000` and `BACKUP_CRYPTO_MAX_ITERATIONS = 2_000_000`).
   - Keep `BACKUP_CRYPTO_SUPPORTED_VERSIONS = [1, 2] as const` and allow `version: 1 | 2` in `EncryptedBackupEnvelope` & `EncryptedBackupEnvelopeSchema`.
   - Build deterministic canonical AAD bytes for `version === 2`:
     `TextEncoder.encode(`${format}|v${version}|${payloadType}|${kdf}|${iterations}|${cipher}`)`.
   - Pass `{ name: 'AES-GCM', iv, additionalData }` to `subtle.encrypt(...)` when encrypting `version: 2`, and to `subtle.decrypt(...)` when `envelope.version === 2`.
   - When `envelope.version === 1`, decrypt without `additionalData` using `envelope.iterations` so every previously exported encrypted backup remains 100% readable.
2. **Header Tamper Protection:**
   - Modifying `payloadType`, `iterations`, or `version` on a `version: 2` envelope MUST fail AES-GCM authentication with `BackupCryptoError('INVALID_PASSWORD_OR_CORRUPTED')`.
3. **Chunked Base64 Hygiene:**
   - Keep Base64 encoding/decoding memory-safe and cleanly chunked without call-stack overflow on large buffers.

---

## Verification & Tests

- Unit tests in `backup-crypto.utils.spec.ts` verifying:
  - New encryptions emit `version: 2` and `iterations: 600_000` and round-trip both `'json'` and `'zip'` payloads.
  - Tampering with `payloadType` (e.g., `'json'` $\to$ `'zip'`) or other header fields on a v2 envelope rejects decryption with `INVALID_PASSWORD_OR_CORRUPTED`.
  - Legacy `version: 1` envelopes (`250_000` iterations, no AAD) decrypt cleanly without errors.
- Schema tests in `backup.schema.spec.ts` validating both v1 and v2 envelopes and rejecting unsupported versions (e.g., `version: 3`).
- Pass `npm run verify:quiet`.
