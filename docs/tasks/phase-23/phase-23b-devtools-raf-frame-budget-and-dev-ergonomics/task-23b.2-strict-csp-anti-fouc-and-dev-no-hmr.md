# Task 23B.2: Strict `script-src` CSP, Pre-Paint `theme-init.js` (Zero FOUC) & `dev:no-hmr` Script

## Objective

Eliminate dark-mode and accent-palette Flash of Unstyled Content (FOUC) on initial page load, harden the Content Security Policy by removing `'unsafe-inline'` from `script-src`, and add a `dev:no-hmr` npm script for local `@defer` lazy-loading verification without `NG0751`.

---

## Target Files

- `public/theme-init.js` _(new tiny static pre-paint script)_
- `src/index.html`
- `ngsw-config.json` _(ensure `/theme-init.js` is prefetched by the Service Worker)_
- `package.json`

---

## Implementation Plan

1. **Static Pre-Paint `public/theme-init.js`:**
   - Create a minimal, zero-dependency IIFE (`< 1 kB`) wrapped in `try { ... } catch {}` that runs synchronously in `<head>` before first paint:
     - Reads `bookstack_theme_v1` (`'light' | 'dark' | 'system'`) and `window.matchMedia('(prefers-color-scheme: dark)').matches` to toggle `document.documentElement.classList.toggle('dark', isDark)` and set `document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'`.
     - Reads `bookstack_accent_v1` against the whitelist `['blue', 'indigo', 'emerald', 'amber', 'rose']` and sets `data-accent`.
     - Reads `bookstack_app_preferences_v1` (safe `JSON.parse`) to apply `data-reduced-motion="reduce"` if `reducedMotion === 'reduce'` before CSS animations evaluate.
   - Include `<script src="theme-init.js"></script>` in `src/index.html` `<head>` and ensure `ngsw-config.json` prefetches `/theme-init.js` (already covered by `/*.js` in `app` assetGroup — verify explicitly).
2. **Strict `script-src` CSP in `src/index.html`:**
   - Remove `'unsafe-inline'` from `script-src` so it becomes `script-src 'self' 'wasm-unsafe-eval';`.
   - Verify production build (`npm run build`) and dev server emit zero CSP `script-src` violations.
3. **Dev-Server Ergonomics (`package.json`):**
   - Add `"dev:no-hmr": "ng serve --no-hmr"` alongside `"dev": "ng serve"`.

---

## Verification & Sync

- Run `npm run verify:quiet`
- Verify production `dist/` has no inline `<script>` tags blocked by strict `script-src 'self' 'wasm-unsafe-eval'`.
- Update checkbox in `docs/tasks/phase-23/phase-23b-devtools-raf-frame-budget-and-dev-ergonomics/index.md` (Tier-1 sync) and commit.
