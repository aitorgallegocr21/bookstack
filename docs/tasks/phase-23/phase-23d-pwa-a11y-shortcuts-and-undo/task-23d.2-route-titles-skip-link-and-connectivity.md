# Task 23D.2: Locale-Aware `TitleStrategy`, WCAG Skip-to-Main Link & Passive Connectivity Indicator

## Objective

Ensure every route and active reader book sets a descriptive, localized browser tab `<title>`, provide a WCAG 2.1 AA `Skip to main content` landmark link for keyboard and screen-reader users, and surface passive browser online/offline awareness cleanly without interfering with manual `offlineMode`.

---

## Target Files

- `src/app/core/routing/bookstack-title.strategy.ts` _(new `TitleStrategy` reactive to `I18nService.language()`)_
- `src/app/core/routing/bookstack-title.strategy.spec.ts`
- `src/app/app.routes.ts` _(attach route title keys)_
- `src/app/app.config.ts` _(provide `BookstackTitleStrategy`)_
- `src/app/features/reader/pages/reader-page/reader-page.ts` _(update `<title>` to `<Book Title> · BookStack` when book loads)_
- `src/app/app.html` _(add `sr-only focus:not-sr-only` Skip link + `id="main-content"` + `tabindex="-1"` on `<main>`)_
- `src/app/core/services/network-status.service.ts` _(new signal wrapper for `navigator.onLine` + `online`/`offline` events)_
- `src/app/core/i18n/domains/shell.i18n.ts`

---

## Implementation Plan

1. **Dynamic Localized Route Titles (`BookstackTitleStrategy`):**
   - Map each route in `app.routes.ts` to a typed title key (`dashboard`, `books`, `series`, `stats`, `settings`, `about`, `reader`).
   - Update `Title.setTitle(...)` on navigation AND reactively via `effect()` when the user switches `I18nService.language()` between `es` and `en`.
   - In `ReaderPageComponent`, set `<Book Title> · BookStack` once the book resolves.
2. **WCAG 2.1 AA Skip-to-Main Link:**
   - Add `<a href="#main-content" class="sr-only focus:not-sr-only ...">{{ i18n.t().shell.skipToMain }}</a>` as the first focusable element in `app.html` and add `id="main-content" tabindex="-1"` on `<main>`.
3. **Passive `NetworkStatusService`:**
   - Expose `isOnline = signal(typeof navigator === 'undefined' ? true : navigator.onLine)` updated by `window` `online`/`offline` listeners (cleaned up via `DestroyRef`).
   - Surface a subtle, non-blocking inline notice in metadata lookup / cover enrichment when `!isOnline()` (distinct from manual `offlineMode`).
4. **Unit Tests:**
   - Verify route title updates across navigation & language toggles, skip link target presence, and `online`/`offline` signal reactivity.

---

## Verification & Sync

- Run `npm run test:file` on new specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23d-pwa-a11y-shortcuts-and-undo/index.md` (Tier-1 sync) and commit.
