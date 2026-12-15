# Security Policy

## Supported Versions

BookStack is a static, client-side Local-First Progressive Web App deployed from the `main` branch. Security fixes are shipped continuously to the latest release on `main`:

| Version                 | Supported              |
| ----------------------- | ---------------------- |
| Latest `main` release   | :white_check_mark: Yes |
| Older snapshots / forks | :x: No                 |

---

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or Pull Requests.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting**:

1. Go to the [**Security Advisories**](https://github.com/aitorgallegocr21/bookstack/security/advisories/new) page of this repository.
2. Click **"Report a vulnerability"** and include:
   - Affected component, route, or file path.
   - Reproduction steps or a minimal proof-of-concept (e.g., crafted EPUB/HTML/ZIP/CSV/JSON payload).
   - Impact assessment under BookStack's client-side threat model.

We aim to acknowledge reports within **72 hours** and keep you informed as a fix is verified and released.

---

## Security Scope & Local-First Threat Model

BookStack has **no backend server, no user accounts, and no telemetry**. All library data, reading logs, and eBooks stay inside the user's browser (`IndexedDB` / `LocalStorage`). Security therefore focuses on protecting the user's browser origin against untrusted local files, imported backups, and third-party metadata responses:

- **Strict Content Security Policy (CSP):** Production enforces `script-src 'self' 'wasm-unsafe-eval'` (no `'unsafe-eval'`, no inline `<script>` tags, and JIT-less Zod v4 configuration).
- **eBook XHTML / HTML Sanitization:** Untrusted eBook content rendered in `blob:` iframes MUST pass through `foliate-sanitizer.utils.ts` and a `<meta>` CSP (`script-src 'none'`).
- **ZIP Decompression & Path Traversal Bounds:** Imported archives (`.epub`, `.cbz`, `.zip` backups) enforce entry count, uncompressed byte limits, and path-traversal checks.
- **CSV Formula Injection Neutralization:** Exported CSV cells neutralize leading formula triggers (`=`, `+`, `-`, `@`) at the service layer.
- **Encrypted Backup Cryptography:** Encrypted backups use Web Crypto **PBKDF2-SHA256** (`>= 600,000` iterations for new exports) and **AES-GCM** with envelope header `additionalData` (AAD) binding.
- **Offline Mode Isolation:** When `offlineMode` is enabled in `/settings`, all external `fetch()` calls and remote cover image requests are blocked.
