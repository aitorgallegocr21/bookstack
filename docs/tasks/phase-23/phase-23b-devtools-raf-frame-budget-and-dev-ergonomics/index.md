# Phase 23B: DevTools Frame-Budget, Search Debounce, Strict CSP & Anti-FOUC (`v2.10.1`)

- **Status:** Completed 2026-12 (`v2.10.1` — Patch on top of [Phase 23](../phase-23-final-hardening-and-optimization/index.md))
- **Target Version:** `2.10.1` (Patch release via `npm version patch --no-git-tag-version`)
- **Planned Branch:** `perf/phase-23b-frame-budget-csp-fouc`
- **Primary Objective:** Eliminate residual DevTools frame-budget violations (`[Violation] 'requestAnimationFrame' handler took 96ms`), debounce fast catalog search typing, remove `'unsafe-inline'` from `script-src` CSP by extracting a static pre-paint `theme-init.js` (eliminating dark-mode/accent FOUC), and add a `--no-hmr` dev script for verifying real `@defer` lazy chunking locally.

---

## DevTools Findings & Root-Cause Triage

1. **`passkeys-inject.js:177 Uncaught (in promise) Error: Could not establish connection. Receiving end does not exist.`**
   - **Verdict:** **External browser extension (Not a BookStack bug — Won't Fix).**
   - **Root Cause:** Injected by a user-installed password manager extension (e.g., Bitwarden, 1Password, Proton Pass) whose WebAuthn/Passkeys content script attempts to message an inactive extension background service worker. BookStack uses no WebAuthn, passkeys, or authentication.
2. **`_debug_node-chunk.mjs:11988 NG0751: Angular has detected that this application contains @defer blocks and the hot module replacement (HMR) mode is enabled.`**
   - **Verdict:** **Expected Angular 22 dev-server notice (never occurs in production).**
   - **Actionable Ergonomics:** Add `npm run dev:no-hmr` (`ng serve --no-hmr`) in `package.json` for local `@defer` verification and clean frame profiling while keeping HMR enabled on `npm run dev`.
3. **`_pending_tasks-chunk.mjs:2430 [Violation] 'requestAnimationFrame' handler took 96ms`**
   - **Verdict:** **Actionable frame-budget optimization.**
   - **Actionable Fixes:** Progressive catalog windowing (`36` + `IntersectionObserver`), post-paint `CoverColorService` scheduling yield, and `120ms` catalog omni-search input debounce.

---

## Atomic Task Breakdown

- [x] **[Task 23B.1: Progressive Catalog Windowing, Search Debounce & Post-Paint Frame-Budget Hardening](task-23b.1-progressive-catalog-windowing-and-raf-budget.md)** — Progressive `36`-card chunked rendering + `IntersectionObserver` sentinel in `BooksPage`, `120ms` search input debounce in `CatalogToolbarComponent`, and post-paint `CoverColorService` yield with Vitest specs.
- [x] **[Task 23B.2: Strict `script-src` CSP, Pre-Paint `theme-init.js` (Zero FOUC) & `dev:no-hmr` Script](task-23b.2-strict-csp-anti-fouc-and-dev-no-hmr.md)** — Extract tiny static `public/theme-init.js` applying `.dark`, `data-accent`, and `data-reduced-motion` before first paint, remove `'unsafe-inline'` from `script-src` in `src/index.html`, and add `dev:no-hmr` to `package.json`.
- [x] **[Task 23B.3: Playwright E2E Regressions, `v2.10.1` Bump & Tier-2 Sync](task-23b.3-e2e-regressions-and-release-sync.md)** — Add Playwright E2E tests verifying progressive windowing, search debounce, zero dark-mode FOUC, and zero CSP/console errors; run `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.10.1`; execute Tier-2 sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):** `theme-init.js` must read `bookstack_app_preferences_v1` to apply `data-reduced-motion="reduce"` prior to first paint as well. No new `/settings` toggle is needed.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 23B.3 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 23B.1 & 23B.2 $\to$ Gemini 4 Hydrogen (Medium); Task 23B.3 $\to$ Gemini 4 Neon (Medium).
