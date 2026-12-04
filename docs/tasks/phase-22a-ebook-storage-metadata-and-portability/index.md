# Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability (`v2.8.0`)

- **Status:** In Progress
- **Target Version:** `2.8.0` (Minor release on top of `v2.7.1`)
- **Planned Branch:** `feature/phase-22a-ebook-storage-metadata-and-portability`
- **Primary Objective:** Build the complete 100% Local-First eBook foundation for BookStack: isolated IndexedDB binary storage (`ebookFiles`, 1:1 per book), lazy-loaded multi-format metadata & cover extraction via `foliate-js` (`.EPUB`, `.MOBI`, `.AZW3`/`KF8`, `.FB2`, `.CBZ`), smart metadata diffing with physical page-count preservation, dedicated `/settings` preferences & quota management, full `.ZIP` backup eBook integration, and a brand-new structured `<Author>/<Saga>/<Book>` eBook `.ZIP` library export.

---

## Key Architectural Decisions (User-Aligned)

1. **Multi-Format `foliate-js` Engine (No `.PDF`, No Highlights/Notes):**
   - Standardize on `foliate-js` (pure ES Modules, lazy-loaded strictly on demand) to support **`.epub` (EPUB 2 & 3), `.mobi`, `.azw3` / `.kf8`, `.fb2` (and `.fb2.zip`), and `.cbz`** natively in the browser with zero backend or CDN dependencies.
   - `.PDF` (`pdfjs-dist`) and text highlights/inline annotations are explicitly deferred to future backlog phases (`docs/ROADMAP.md`).
2. **Strict 1:1 Book ↔ eBook Binary Relationship:**
   - Each `Book` may have at most **one** attached eBook file stored in a dedicated IndexedDB `ObjectStore` (`ebookFiles`, keyed by `bookId`), supporting clean attach, replace, and delete-binary-only flows without bloating the `books` store or slowing catalog rendering.
3. **Smart Metadata Merge & Physical Page-Count Preservation:**
   - **Attaching to an existing book:** Honors user settings (`ebookMetadataMergePolicy`: `'ask'` | `'fill-empty'` | `'never'` and `ebookPreservePhysicalPages`: `true` by default). In `'ask'` mode, displays a selectable `Current vs. eBook` diff modal where empty fields are checked automatically while populated fields (especially **Cover** and **Total Pages**) remain unchecked by default so physical edition page counts are never silently overwritten.
   - **Creating a book from an eBook first:** Displays an explicit **Page Count Strategy** selector inside the creation/review flow so the user can choose between (a) the eBook's internal/estimated page count, (b) entering their physical edition's page count manually, or (c) triggering the existing 5-source metadata lookup to fetch physical edition pages and cover.
4. **Settings Governance (`AGENTS.md` Rule 11):**
   - Persist all eBook merge, page-preservation, auto-session logging, and default reader appearance settings inside `AppPreferencesService` + `AppPreferencesSchema` (Zod), expose them in `/settings?tab=catalog`, register them in `SETTINGS_SEARCH_ENTRIES`, and add a per-book eBook quota breakdown in `StorageQuotaInspector` (`/settings?tab=data`) with 1-click _"Delete eBook file only"_ actions.
5. **Dual `.ZIP` Export Capabilities (`/settings?tab=data`):**
   - **Full BookStack Backup `.ZIP` (Round-Trip):** Add an optional `"Include attached eBook files"` checkbox (unchecked by default for fast daily backups, compatible with AES-GCM encryption) storing `ebooks/<bookId>.<ext>` and restoring cleanly in both `Merge` and `Overwrite` modes.
   - **Structured eBook Library `.ZIP` Export (New Dedicated Mode):** Export **only** the attached eBook binaries organized cleanly from the ZIP root by **Author → Saga (zero-padded volume prefix) & Standalone books** (`<Author>/<Saga>/01 - <Title>.<ext>` and `<Author>/<Standalone Title>.<ext>`), ready for external eReaders, Calibre, or desktop archiving.

---

## Atomic Task Breakdown

- [x] **[Task 22A.1: eBook Domain Models, Zod Schemas & Isolated IndexedDB `ebookFiles` Store](task-22a.1-ebook-models-schemas-and-indexeddb-store.md)** — Define `EbookFormat`, `EbookFileRecord`, `EbookSummary`, `EbookBookmark`, and Zod schemas; extend `Book` with optional lightweight `ebook?: EbookSummary`; upgrade IndexedDB schema in `StorageAdapterService` with an isolated `ebookFiles` store and build `EbookStorageService` (CRUD, quota accounting, cascade cleanup on book delete).
- [x] **[Task 22A.2: Lazy-Loaded `foliate-js` Metadata/Cover Extractor, DRM Guard & Merge Planner](task-22a.2-foliate-metadata-extractor-and-drm-detection.md)** — Install `foliate-js`, build lazy-loaded `EbookMetadataExtractorService` extracting title, authors, ISBN, publisher, year, language, synopsis, cover (`ImageOptimizerService`), TOC summary, and virtual page count across EPUB/MOBI/AZW3/FB2/CBZ with friendly DRM detection, plus pure `buildEbookMetadataMergePlan()` honoring user preferences.
- [x] **[Task 22A.3: eBook Upload/Link Flow, Metadata Diff Modal & Catalog Indicators](task-22a.3-ebook-upload-linking-and-metadata-diff-modal.md)** — Build `<app-ebook-attach-modal>` with drag & drop + selectable `Current vs. eBook` diff checkboxes and new-book Page Count Strategy; wire into `BookCreateModal`, `BookEditModal`, `BookDetailModal` (attach/replace/remove), and catalog card/row eBook badges.
- [x] **[Task 22A.4: eBook Settings Controls, Reader Defaults & Storage Quota Manager (`/settings`)](task-22a.4-ebook-settings-and-storage-quota-inspector.md)** — Extend `AppPreferences` & `AppPreferencesSchema` with eBook metadata/page policies, auto-session logging, and reader appearance defaults; add controls to `/settings?tab=catalog`, register in `SETTINGS_SEARCH_ENTRIES`, upgrade `StorageQuotaInspector` with eBook binary breakdown + _"Delete eBook file only"_ manager, and add full `es`/`en` i18n.
- [x] **[Task 22A.5: Full `.ZIP` Backup eBook Parity & Structured Author/Saga eBook `.ZIP` Export (`/settings`)](task-22a.5-ebook-zip-backup-integration-and-structured-library-export.md)** — Integrate optional eBook binaries into full `.ZIP` export/import (including AES-GCM encrypted bundles & preview summary), implement pure `ebook-export-tree.utils.ts`, and add the dedicated Structured eBook Library `.ZIP` export (`<Author>/<Saga>/01 - <Title>.<ext>` & `<Author>/<Standalone Title>.<ext>`).
- [ ] **[Task 22A.6: Multi-Viewport Playwright E2E Suite, `v2.8.0` Bump & Tier 2 Sync](task-22a.6-qa-e2e-regression-and-release-sync.md)** — Add fixture-backed Playwright E2E specs for eBook upload, physical-page preservation, metadata diffing, `/settings` preferences & quota cleanup, full `.ZIP` round-trip, and structured Author/Saga `.ZIP` export; pass `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.8.0`; execute Tier 2 doc sync and merge into `develop`.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - All new eBook behaviors (`ebookMetadataMergePolicy`, `ebookPreservePhysicalPages`, `ebookAutoLogSessions`, `readerPreferences`) are configurable in `/settings` and persisted via `AppPreferencesService` + Zod.
  - All new modals/drawers use BookStack's `.modal-backdrop` / `.modal-panel` primitives, discrete `transition-colors`, and honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
  - 100% client-side execution: zero external network requests during eBook inspection, storage, or export (strict `offlineMode` compliance).
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; UI/settings/portability tasks and Task 22A.6 must pass `npm run test:e2e`.
