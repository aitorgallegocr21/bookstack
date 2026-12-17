# Task 27A.2: Minimalist Symmetrical Data Portability Studio Redesign (`/settings?tab=data`)

## Objective

Redesign the native Import & Export experience in `/settings?tab=data` into a clean, modern, Warm Modern Editorial **two-column studio** where **Import Files** sits at the exact same visual prominence and height as **Export Backup**, the Export card keeps only the two most-used `.ZIP` actions (**Full `.ZIP` with eBooks** and **`.ZIP` without eBooks**) directly visible while tucking secondary formats behind an expandable disclosure button, and the active Import Preview expands cleanly at full width with detected external preset badges.

---

## Target Files & Line Pointers

- `src/app/features/settings/components/data-portability-section/data-portability-section.ts` _(L1–L84: coordinate Export & Import panels, active import state / preview handoff, and feedback banners)_
- `src/app/features/settings/components/data-portability-section/data-portability-section.html` _(L1–L108: symmetrical `grid-cols-1 lg:grid-cols-2` Native Backup Studio + full-width active import preview slot)_
- `src/app/features/settings/components/backup-export-panel/backup-export-panel.ts` _(L1–L272: add `showMoreExportOptions = signal(false)`, `toggleMoreExportOptions()`, dedicated `onExportZipWithEbooks()` & `onExportZipWithoutEbooks()` actions)_
- `src/app/features/settings/components/backup-export-panel/backup-export-panel.html` _(L1–L379: compact inline backup option toggles, 2 primary `.ZIP` cards/buttons, and expandable "More export options" disclosure for Full JSON, Light JSON, Native CSV, and Structured eBook Library `.ZIP`)_
- `src/app/features/settings/components/backup-import-panel/backup-import-panel.ts` _(L1–L351: add drag-and-drop `isDragOver` state + `onDragOver`/`onDragLeave`/`onDrop` handlers, `openFilePicker(accept?)` helper for external preset triggers, and expose active preview/decrypt state cleanly)_
- `src/app/features/settings/components/backup-import-panel/backup-import-panel.html` _(L1–L391: elevated equal-height editorial dropzone card with format pills + full-width decrypt & preview workspace displaying `detectedSourcePreset` pill)_
- `src/app/core/icons/lucide-icons.ts` _(register any missing SVG icons such as `download`, `upload`, `file-archive`, `chevron-down`, `lock`, `sliders-horizontal`, `arrow-left-right` if not already present)_
- `src/app/core/i18n/domains/settings/settings-portability.i18n.ts` _(bilingual `es` / `en` copy for primary `.ZIP` with/without eBooks actions, "More export options" disclosure, drag-and-drop hints, and detected source badges)_
- `src/app/features/settings/components/backup-export-panel/backup-export-panel.spec.ts` & `backup-import-panel.spec.ts` & `data-portability-section.spec.ts` _(update & expand Vitest component specs)_

---

## Implementation Plan

1. **Symmetrical 2-Column Native Studio (`data-portability-section.html`):**
   - Keep the header strip (`portability-section-title`, subtitle, `last-backup-indicator` pill) and Status/Error feedback banners at top.
   - Render `<app-backup-export-panel>` and `<app-backup-import-panel>` side-by-side inside a responsive grid: `grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-stretch`.
   - Both cards share identical editorial surface styling (`flex h-full flex-col rounded-2xl border border-subtle bg-surface-subtle/40 p-4 sm:p-5`) and matching header typography (Lucide icon badge + title + concise 1-line subtitle).
2. **Streamlined Export Panel (`backup-export-panel.ts` & `.html`):**
   - **Compact Backup Options Strip:** Place `Include preferences` (`data-testid="include-preferences-toggle"`) and `Encrypt with password` (`data-testid="pref-backup-encryption"`) in a clean, low-noise compact toggle block at the top of the Export card. Keep the password input + strength meter panel hidden until `encryptionEnabled()` is toggled on.
   - **Two Primary Always-Visible `.ZIP` Actions:**
     1. **Full `.ZIP` Backup (with eBooks)** (`data-testid="export-zip-with-ebooks-btn"`): Accent-styled primary card/button displaying live `ebookCount()` & `formattedEbookSize()` badge. When `ebookCount() === 0`, disable gracefully with a clear muted hint ("No eBooks attached yet").
     2. **`.ZIP` Backup (without eBooks)** (`data-testid="export-zip-btn"`): Clean high-contrast action for fast, lightweight full-fidelity backups (books, covers, reading logs, annotations, sagas, goals, preferences).
   - **Expandable Secondary Export Disclosure:**
     - Add `showMoreExportOptions = signal(false)` and a minimalist disclosure trigger button (`data-testid="toggle-more-export-options-btn"`, `min-h-[44px]`, `[attr.aria-expanded]="showMoreExportOptions()"`, rotating Lucide `chevron-down` icon with `reducedMotion` guard).
     - Collapsed by default (`false`). When expanded (`@if (showMoreExportOptions())`), render a clean compact list of secondary formats preserving existing `data-testid`s:
       - Full JSON (`data-testid="export-json-btn"`)
       - Lightweight Text-Only JSON (`data-testid="export-json-light-btn"`)
       - Native Catalog CSV (`data-testid="export-csv-btn"`)
       - Structured eBook Library `.ZIP` (`data-testid="export-ebook-library-card"`, `data-testid="export-ebook-library-stats"`, `data-testid="export-ebook-library-btn"`)
3. **Elevated Import Card & Full-Width Active Preview (`backup-import-panel.ts` & `.html`):**
   - Elevate the file picker into a prominent, full-height (`flex-1`) **Drag-and-Drop / Browse Dropzone** matching the Export card's height on desktop:
     - Support drag-and-drop (`dragover`, `dragleave`, `drop`) with an `isDragOver` signal applying subtle accent border/surface tint (respecting `reducedMotion`).
     - Display crisp format pills (`.ZIP`, `.JSON`, `.ENC.JSON`, `.CSV`) and the primary `Select file` button (`data-testid="import-select-btn"`, `min-h-[44px]`).
     - Keep hidden `<input #fileInput id="portability-import-file-input" name="importBackupFile" data-testid="import-file-input" ...>` intact so all E2E `setInputFiles` hooks continue working seamlessly.
   - **Full-Width Active Import Workspace:**
     - When `pendingEncryptedBackup()` or `previewSummary()` is active, render the Step 1.5 Decrypt Prompt or Step 2 Validation Preview across the full width of the portability section (below the 2-column Native Studio grid) so the 4 KPI counters and Merge/Overwrite cards never feel cramped on desktop or tablet.
     - Inside `import-preview-panel`, when `preview.detectedSourcePreset` is set, display a clean editorial pill (`data-testid="import-preview-source-preset"`, e.g. `Goodreads CSV`, `The StoryGraph CSV`, `Calibre CSV`).
4. **Reduced-Motion, Mobile-First & Unit Tests:**
   - Ensure zero horizontal overflow down to `320px`, `>= 44×44px` hit areas on all switches/buttons, and strict `html[data-reduced-motion='reduce']` + `@media (prefers-reduced-motion: reduce)` guards on chevron rotation and dropzone hover states.
   - Update and expand Vitest specs for `BackupExportPanelComponent` (disclosure toggle, both `.ZIP` buttons, encryption gating), `BackupImportPanelComponent` (drag-and-drop, preset badge rendering), and `DataPortabilitySectionComponent`.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/components/backup-export-panel/backup-export-panel.spec.ts`
- Run `npm run test:file -- src/app/features/settings/components/backup-import-panel/backup-import-panel.spec.ts`
- Run `npm run test:file -- src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts`
- Run `npm run verify:quiet`.
- Check off Task 27A.2 in `docs/tasks/phase-27/phase-27a-portability-studio-and-external-migration/index.md` (Tier-1 sync) and commit (`feat(settings): redesign Data Portability into symmetrical Export/Import studio`).
