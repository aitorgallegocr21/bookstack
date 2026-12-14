# Task 23D.1: PWA `SwUpdate` Prompt, Install Control, Launcher `shortcuts` & `.epub`/`.cbz` `file_handlers`

## Objective

Close the PWA lifecycle loop so users receive timely updates on GitHub Pages deployments, can install BookStack cleanly from `/settings` or `/about`, can jump directly to key screens from OS launcher shortcuts, and can open local `.epub`/`.cbz` files directly into BookStack on supported desktop/Android PWAs.

---

## Target Files

- `public/manifest.webmanifest`
- `src/app/core/services/pwa-lifecycle.service.ts` _(new — manages `SwUpdate.versionUpdates`, `beforeinstallprompt`, and `window.launchQueue`)_
- `src/app/core/services/pwa-lifecycle.service.spec.ts`
- `src/app/app.ts` & `src/app/app.html` _(render update-ready toast with "Reload" CTA)_
- `src/app/features/settings/components/settings-advanced-section/` & `src/app/features/about/pages/about-page/` _(in-app Install PWA button when installable)_
- `src/app/core/i18n/domains/shell.i18n.ts`, `settings/`, `about.i18n.ts`

---

## Implementation Plan

1. **Manifest Enhancements (`public/manifest.webmanifest`):**
   - Add `shortcuts` for _"Add Book"_ (`./books?action=add`), _"Library"_ (`./books`), and _"Analytics"_ (`./stats`).
   - Add `file_handlers` for `application/epub+zip` (`.epub`) and `application/vnd.comicbook+zip` (`.cbz`) targeting `./books?action=import-ebook`.
2. **`PwaLifecycleService`:**
   - Subscribe to `SwUpdate.versionUpdates` (filtering `VERSION_READY`) when `swUpdate.isEnabled` and expose `isUpdateAvailable = signal(false)` + `applyUpdate(): Promise<void>`.
   - Capture `window` `beforeinstallprompt` (calling `event.preventDefault()`) to expose `canInstall = signal(false)` + `promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'>`, and clear on `appinstalled`.
   - When `window.launchQueue` is present, consume launched `.epub`/`.cbz` `FileSystemFileHandle`s and route them into the existing eBook attach/create flow.
3. **UI Integration & Tests:**
   - Display a non-intrusive update toast in `app.html` with an _"Update now"_ button when `isUpdateAvailable()` is `true`.
   - Show the _"Install BookStack"_ button in `/settings` and `/about` when `canInstall()` is `true`.
   - Unit test `SwUpdate`, `beforeinstallprompt`, and `launchQueue` handling with mocks.

---

## Verification & Sync

- Run `npm run test:file -- src/app/core/services/pwa-lifecycle.service.spec.ts` and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23d-pwa-a11y-shortcuts-and-undo/index.md` (Tier-1 sync) and commit.
