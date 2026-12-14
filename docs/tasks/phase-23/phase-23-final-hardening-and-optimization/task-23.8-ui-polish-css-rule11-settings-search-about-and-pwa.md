# Task 23.8: CSS/Tailwind Fixes, Rule 11 Governance, Settings Search, `/about` Parity & PWA Installability

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 2 (`/about` Transparency), Pillar 3 (PWA Installability & Brand Assets), Pillar 6 (CSS Integrity), Pillar 7 (Rule 11 Governance & Settings Search)
- **Status:** Completed

---

## Objective

Fix every visual/CSS utility bug, complete full Rule 11 (`adaptiveCoverTint` & `reducedMotion`) governance, index all missing controls in Settings Search, align `/about` legally and functionally with every feature shipped through v2.10.0, and make BookStack 100% PWA-installable on Chrome, Android, and iOS.

---

## Detailed Requirements

### 1. Fix Undefined Tailwind v4 Classes & Prune Unused CSS (`src/styles.css` + templates)

- Replace undefined Tailwind v4 utility classes that silently generate zero CSS:
  - `text-accent-text` $\to$ `text-accent-soft-text` (`book-detail-modal.html:104`, `tag-chips-input.html:11,17,62,83`, `series-advanced-filters-modal.html:214`).
  - `hover:bg-surface-hover` $\to$ `hover:bg-surface-subtle` (`app.html:49`, `settings-page.html:42,64,166,207`, `settings-advanced-section.html:47,127,200`).
  - `border-border-default` $\to$ `border-subtle` (`app.html:43`).
- Prune dead custom CSS classes from `src/styles.css`: `.field-file` (`L224,248,304-310`), `.editorial-hover-card` (`L476-494,767,775,810,819`), `.btn-tactile` (`L496-506,768,811`).

### 2. Complete Rule 11 (`adaptiveCoverTint` & `reducedMotion`) Governance

- **`adaptiveCoverTint` fixes:**
  - `src/app/features/series/components/saga-bento-card/saga-bento-card.html:4`: add `[attr.data-book-tint-active]="sagaTint() ? 'true' : null"` so adaptive hover tinting activates on Saga cards.
  - `src/app/features/books/components/book-detail-modal/book-detail-modal.html:10,53,68` & `src/styles.css:616-643`: gate `.book-tint-hero` gradient strictly behind `[data-book-tint-active='true']` (falling back to clean neutral surface when `adaptiveCoverTint` is disabled) and add neutral fallback `--surface-subtle` on missing-cover placeholder gradients (`book-grid-card.html:28`, `book-detailed-card.html:25`, `book-compact-row.html:27`, `book-detail-modal.html:68`).
- **`reducedMotion` fixes (`src/styles.css:751-836`):**
  - Neutralize `.cover-dropzone:hover` / `.cover-dropzone--active` (`L330-335`) in **both** `@media (prefers-reduced-motion: reduce)` and `html[data-reduced-motion='reduce']`.
  - Add `.analytics-widget-frame` to `@media (prefers-reduced-motion: reduce)` (`L766-772`) to match `[data-reduced-motion='reduce']`.
  - Add neutralization rules under **both** `@media (prefers-reduced-motion: reduce)` and `html[data-reduced-motion='reduce']` for `.animate-pulse`, `.animate-spin` (keep subtle or static progress indication where needed, disable decorative pulse), and interactive hover/active lift/scale transforms (`hover:-translate-y-*`, `group-hover:scale-*`, `active:scale-*`) used across `sidebar.html`, `bottom-nav.html`, `currently-reading-hero.html`, `reading-streak-widget.html`, `isbn-scanner.html`, and `saga-bento-card.html`.

### 3. Settings Search Completeness & Minor Settings UI Fixes

- **`src/app/features/settings/models/settings-navigation.model.ts` (`L1-337`):**
  - Add granular `SETTINGS_SEARCH_ENTRIES` targeting all unindexed DOM `data-setting-id` controls: `pref-adaptive-tint`, `pref-reduced-motion`, `pref-card-actions`, `pref-card-progress`, `pref-default-format`, `pref-default-status`, `pref-track-time`, `pref-confirmations`, `pref-metadata-providers`, `pref-scanner-privacy`, `pref-cover-compression`, `pref-metadata-quota`, `pref-selective-resets`, `pref-diagnostics`, plus Calibre/ZIP keywords on `data-portability`.
  - Ensure `settings-page.html` / CSS highlights nested `[data-setting-id]` targets smoothly when jumped to via search.
- **`src/app/features/settings/components/data-portability-section/data-portability-section.ts:131`:** Include `preview.invalidSeriesMetadataCount` in `skippedRecordsCount` (matching `DataPortabilityService.executeImport`).
- **`src/app/features/settings/pages/settings-page/settings-page.ts:61-65`:** Align `INITIAL_STORAGE_BREAKDOWN` with IndexedDB v4 (`version: 4, objectStoresCount: 5`).

### 4. `/about` Page & `about.i18n.ts` Full Transparency Parity

- Update `src/app/features/about/pages/about-page/about-page.html` and `src/app/core/i18n/domains/about.i18n.ts` (both `es` and `en`) to accurately reflect everything shipped through `v2.10.0`:
  - **External Metadata APIs (100% aligned with `src/index.html` CSP `connect-src`):** Open Library (Internet Archive), Google Books API, Apple Books (iTunes Search API), Wikidata (SPARQL / Wikimedia Commons), Internet Archive Advanced Search, and Crossref API.
  - **100% Local Storage & Privacy:** Explicitly cover locally attached binary eBooks (`ebookFiles` IndexedDB store), strict 100% Offline Mode toggle, and zero-telemetry local execution.
  - **Portability & Encryption:** Lightweight/Full JSON, RFC 4180 CSV, portable `.ZIP` bundles (covers + optional eBooks), Calibre-style structured eBooks `.ZIP` export, and PBKDF2 + AES-GCM-256 encrypted backups (`.enc.json`).
  - **Integrated eBook Reader & Open-Source Attribution:** Distraction-free reader (EPUB, MOBI, AZW3, FB2, CBZ), bookmarks, session tracking, and explicit open-source attributions for **`foliate-js`** and **`zxing-wasm`** alongside Angular, Tailwind CSS v4, and Zod.
  - **Core Features Summary:** Refresh bullet list to showcase all flagship domains (Catalog & Sagas, Integrated eBook Reader, Bento Analytics Studio + Editorial Reading Cards, 5-Source Lookup + Camera Barcode Scanner, Data Health & Auto-Enrichment, Adaptive Cover Tinting & 4-Edge Dock Shell).

### 5. PWA Installability & Brand Asset Parity

- Generate crisp raster PNG icons from `public/favicon.svg` into `public/icons/`:
  - `public/icons/icon-192x192.png`
  - `public/icons/icon-512x512.png`
  - `public/icons/icon-maskable-512x512.png` (with safe-zone padding for adaptive Android launcher masks)
- Update `public/manifest.webmanifest`:
  - Add `id: "./"`, `scope: "./"`, `description`, `lang: "es"`, `categories: ["books", "lifestyle", "productivity"]`, PNG `192x192` + `512x512` (`any`) + `512x512` (`maskable`) icons alongside `favicon.svg`, and palette-aligned `background_color: "#111010"` / `theme_color: "#2563eb"`.
- Update `src/index.html`:
  - Add `<link rel="apple-touch-icon" href="icons/icon-192x192.png" />`.
  - Clean up duplicate `<meta name="theme-color">` tags so light uses `#f6f4ef` and dark uses `#111010` matching `src/styles.css`.
- Update `ngsw-config.json`: include `/favicon.svg` in the `app` `prefetch` asset group.

---

## Target Files & Line Pointers

- `src/styles.css` (`L220-345`, `L475-510`, `L615-645`, `L750-836`)
- `src/app/app.html` (`L39-55`)
- `src/app/features/books/components/{book-detail-modal,book-grid-card,book-detailed-card,book-compact-row,tag-chips-input}/*.html`
- `src/app/features/series/components/{saga-bento-card,series-advanced-filters-modal}/*.html`
- `src/app/features/settings/models/settings-navigation.model.ts` (`L1-337`)
- `src/app/features/settings/pages/settings-page/settings-page.{ts,html}` (`L55-75`, `L35-225`)
- `src/app/features/settings/components/{settings-advanced-section,data-portability-section}/*`
- `src/app/features/about/pages/about-page/about-page.{ts,html,spec.ts}` & `src/app/core/i18n/domains/about.i18n.ts`
- `public/favicon.svg`, `public/icons/` (new PNGs), `public/manifest.webmanifest`, `src/index.html`, `ngsw-config.json`

---

## Acceptance Criteria & Verification

- Zero undefined Tailwind utility classes (`text-accent-text`, `hover:bg-surface-hover`, `border-border-default`) remain in `src/`.
- Saga Bento cards properly render `data-book-tint-active="true"` when `adaptiveCoverTint` is enabled and fall back cleanly when disabled.
- All new `SETTINGS_SEARCH_ENTRIES` resolve to valid `[data-setting-id]` targets (verified in `settings-page.spec.ts` / `settings-navigation.model.spec.ts`).
- `about-page.spec.ts` asserts presence of all 5 metadata providers, `foliate-js`, encrypted backups, and eBook reader documentation.
- `public/icons/icon-192x192.png`, `icon-512x512.png`, and `icon-maskable-512x512.png` exist with valid PNG dimensions matching `manifest.webmanifest`.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
