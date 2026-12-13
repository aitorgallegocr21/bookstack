# Phase 23D: Native-Grade PWA, Dynamic Route Titles, WCAG Skip-Link, Connectivity Indicator, Shortcuts & Undo (`v2.12.0`)

- **Status:** In Progress (`v2.12.0` — Platform ergonomics, PWA & accessibility polish subphase)
- **Target Version:** `2.12.0` (Minor release via `npm version minor --no-git-tag-version`)
- **Planned Branch:** `feat/phase-23d-pwa-a11y-shortcuts-undo`
- **Primary Objective:** Elevate BookStack to a native-grade Local-First PWA with Service Worker update prompts, OS launcher shortcuts, `.epub`/`.cbz` file handling, and in-app install controls; improve accessibility and orientation with dynamic localized `<title>` tags, a WCAG `Skip to main content` link, and passive online/offline connectivity feedback; and accelerate daily workflows with global keyboard shortcuts (`Ctrl/Cmd+K` Command Palette, `N`, `/`, `?`) plus a 5-second Undo toast for accidental deletions.

---

## Atomic Task Breakdown

- [x] **[Task 23D.1: PWA `SwUpdate` Prompt, Install Control, Launcher `shortcuts` & `.epub`/`.cbz` `file_handlers`](task-23d.1-pwa-updates-install-shortcuts-and-file-handlers.md)** — Listen to `SwUpdate.versionUpdates` with a non-intrusive update banner/toast, capture `beforeinstallprompt` for an _"Install App"_ button in `/settings` & `/about`, add launcher `shortcuts` and `.epub`/`.cbz` `file_handlers` to `manifest.webmanifest`, and handle `window.launchQueue` file openings cleanly.
- [x] **[Task 23D.2: Locale-Aware `TitleStrategy`, WCAG Skip-to-Main Link & Passive Connectivity Indicator](task-23d.2-route-titles-skip-link-and-connectivity.md)** — Implement `BookstackTitleStrategy` synced with `I18nService` (including active book title in `/reader/:id`), add an accessible `sr-only focus:not-sr-only` Skip-to-Main link in `app.html`, and add `NetworkStatusService` surfacing passive offline feedback when external metadata lookups are attempted without internet.
- [ ] **[Task 23D.3: Global Keyboard Shortcuts, Command Palette (`Ctrl/Cmd+K`) & 5-Second Delete Undo Toast](task-23d.3-keyboard-shortcuts-command-palette-and-undo-toast.md)** — Add `KeyboardShortcutsService`, lazy `@defer` Command Palette (`Ctrl/Cmd+K`) searching books/sagas/routes/settings, single-key shortcuts (`N`, `/`, `?` help modal, ignored inside inputs/modals/reader), and a 5-second Undo toast restoring accidentally deleted books or reading logs.
- [ ] **[Task 23D.4: Multi-Viewport Playwright E2E Regressions, `v2.12.0` Bump & Tier-2 Sync](task-23d.4-e2e-regressions-and-release-sync.md)** — Add Playwright E2E tests covering dynamic titles, skip link, keyboard shortcuts & Command Palette, Undo toast recovery, and PWA manifest validity; run `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.12.0`; execute Tier-2 sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Evaluate and expose a `keyboardShortcutsEnabled` toggle in `/settings?tab=general` (default `true`, persisted in `AppPreferencesService` + Zod schema, indexed in `SETTINGS_SEARCH_ENTRIES`, bilingual `es`/`en`).
  - Command Palette transitions, update banner, and Undo toast animations must strictly honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 23D.4 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 23D.1 & 23D.2 $\to$ Gemini 4 Hydrogen (Medium); Tasks 23D.3 & 23D.4 $\to$ Gemini 4 Neon (Medium).
