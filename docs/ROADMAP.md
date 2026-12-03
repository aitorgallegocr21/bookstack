# BookStack Product & Architecture Roadmap (Phases 16–23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **Phases 16 through 23**. For the active sprint index and completed phase archive, see [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P16["Phase 16: Data Health, Year Fix & Confirm Dialogs"] --> P17["Phase 17: Major Visual Overhaul & @theme Design System"]
  P17 --> P18["Phase 18: Modern Native ISBN Scanner Engine"]
  P18 --> P19["Phase 19: Extended Settings, Advanced Mode & Privacy/Crypto"]
  P19 --> P20["Phase 20: Expanded Analytics, Adaptive Time & Tags/Genres"]
  P20 --> P21["Phase 21: Advanced Filters, Full ZIP Parity & UX Fixes"]
  P21 --> P22["Phase 22: Integrated eBook Reader & Binary Metadata Engine"]
  P22 --> P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Why Foundation & Data Hygiene First (`Phase 16`):** Fixes the anomalous year filter defect (`2925`) in `/stats`, enforces temporal sanity bounds across schemas/forms/importers, replaces all native browser `window.confirm()` alerts with an accessible in-app confirmation modal (`ConfirmDialogService` + `<app-confirm-dialog>`), and introduces a Library Data Health Auditor before visual or schema expansions.
2. **Why the Design System Overhaul Second (`Phase 17`):** Centralizing semantic design tokens (`@theme` in Tailwind CSS v4) and executing the site-wide visual modernization _before_ building multi-tab Extended Settings (`Phase 19`), new Analytics visualizations (`Phase 20`), or the eBook Reader (`Phase 22`) ensures all upcoming views are built directly on the new visual language rather than styled twice.
3. **Why Modernizing the Native ISBN Scanner Third (`Phase 18`):** Replaces the unmaintained `html5-qrcode` wrapper with a fast, 100% Local-First native `getUserMedia()` + `BarcodeDetector` / local ZXing-C++ WASM engine, resolving Android multi-lens Camera2 startup delays, cutting bundle weight, and adding flashlight (torch) control before expanding settings and analytics.
4. **Why Extended Settings & Privacy Fourth (`Phase 19`):** Consolidates user-configurable preferences (including theme/accent tokens from Phase 17, confirmation dialog toggles from Phase 16, strict 100% Offline Mode, metadata provider toggles, `navigator.storage.persist()`, and `AES-GCM` encrypted backups) into a structured, categorized `/settings` hub with an **Advanced Mode**.
5. **Why Expanded Analytics & Adaptive Time Fifth (`Phase 20`):** Leverages the new design tokens and user preferences to make time/velocity metrics adaptive (hiding `pp/h` and time tabs when no timed sessions exist), introduces book genres/tags (`tags`), annual activity heatmaps, longevity/pacing metrics, and period-over-period comparisons.
6. **Why Advanced Filters, Full `.ZIP` Portability & UX Fixes Sixth (`Phase 21`):** Unlocks full multi-dimensional discovery across `/books` and `/series` (publication year, reading year, publisher, page length, saga membership, missing covers, metadata completeness, and smart expandable multi-genre tags) via clean filter modals + removable active chips, guarantees 100% round-trip `.ZIP` export/import fidelity, links enrichment reports straight to `/books?bookId=`, and eliminates remaining Dashboard friction before undertaking the heavyweight eBook Reader milestone.
7. **Why the Integrated eBook Reader Seventh (`Phase 22`):** Serves as the flagship long-term evolution. By storing `.epub`/`.pdf` binaries in a dedicated IndexedDB `ObjectStore` (`ebookFiles`), extracting embedded metadata/covers natively in the browser, and auto-logging timed reading sessions from `/reader/:id`, it organically feeds the adaptive time/velocity analytics created in Phase 20 without manual stopwatch friction.
8. **Why Final Hardening & Ongoing Backlog Last (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside incremental polish ideas collected along the way.

---

## 2. Detailed Phase Specifications

### Phase 16: Data Health, Temporal Bounds Fix (`2925`) & Native Confirmation Dialog Engine

- **Status:** Completed ([`docs/tasks/phase-16-data-health-and-confirm-dialogs/index.md`](tasks/phase-16-data-health-and-confirm-dialogs/index.md))
- **Primary Goal:** Eliminate native browser confirmation dialogs in favor of a cohesive, accessible in-app confirmation system, resolve anomalous date/year filtering bugs (`2925`) across analytics and forms while honoring antique book publication years, and provide a 1-click Data Health Auditor.
- **Core Deliverables:**
  1. **Temporal Sanity Bounds, Antique Book Tolerance & `/stats` Year Filter Fix (`2925` Defect):**
     - Enforce logical personal reading date bounds (`1900-01-01` through `currentYear + 1`) across `BookSchema`, `ReadingLogSchema`, `<input type="date">` controls (`min`/`max`), and `DataPortabilityService` import normalizers, while strictly rejecting impossible future years (`> currentYear + 1` such as `2925`).
     - **Source-Aware Antique Book Publication Years (`publicationYear`):** Allow classic/antique books that are hundreds of years old (`< 1900`). When `publicationYear` comes from an external metadata provider/database (`Open Library`, `Google Books`, `Wikidata`, `Apple Books`, `Internet Archive / Crossref`) or backup import, accept historical years silently; when entered **manually** by the user (`< 1900`), show a confirmation warning asking the user to verify that the antique year is intentional and not a typo.
     - Harden `AnalyticsService.availableYears()` and the `all-time` multi-year trend bucket generator so out-of-range typo years (e.g., `2925` instead of `2025`) cannot pollute the year selector or spawn hundreds of empty chart buckets.
  2. **In-App Confirmation Dialog Engine (`ConfirmDialogService` & `<app-confirm-dialog>`):**
     - Replace all native `window.confirm()` calls with a Promise-based, Signal-driven modal component styled with BookStack's modal animations, keyboard focus trap, Escape closure, and `UiStateService` reference-counted scroll lock.
     - Support contextual entity summaries (e.g., cover thumbnail + book title/author when deleting a book, session details when deleting a reading log, saga summary when unlinking/deleting), severity variants (`danger`, `warning`, `info`), and an optional **"Do not ask again for minor actions"** checkbox persisted in preferences.
     - Apply across all sensitive operations:
       - Deleting a book (`/books` cards, rows, and detail modals).
       - Deleting a reading session log (`books-page` and `book-detail-modal`).
       - Unlinking a book from a saga or deleting saga metadata in `/series`.
       - Overwriting the library during backup restoration (`Overwrite` mode) or executing bulk data health fixes in `/settings`.
  3. **Library Data Health Auditor:**
     - Detect anomalous records locally (impossible future/past dates like `2925`, completed books with `0` total pages, probable duplicate ISBN/title entries, or near-duplicate saga names) and surface guided 1-click remediation actions.

---

### Phase 17: Major Visual Overhaul & Tailwind CSS v4 `@theme` Design System Modernization

- **Status:** Completed ([`docs/tasks/phase-17-visual-overhaul-and-dock-shell/index.md`](tasks/phase-17-visual-overhaul-and-dock-shell/index.md), plus follow-ups 17B–17D)
- **Primary Goal:** Elevate BookStack's entire UI to a modern, editorial-grade aesthetic while preserving its fast Local-First ergonomics, asymmetric responsive shell, and `320px` mobile parity.
- **Core Deliverables:**
  1. **Semantic Tailwind CSS v4 `@theme` Token Architecture (`src/styles.css`):**
     - Centralize surface hierarchy (`--surface-canvas`, `--surface-card`, `--surface-elevated`, `--surface-glass`), subtle border tokens, elevation shadows, radii, and semantic typography scales.
     - Introduce a richer, warmer high-contrast dark mode alongside a crisp editorial light mode.
  2. **Customizable Brand Accent Palettes:**
     - Support user-selectable accent themes (e.g., Classic Blue, Indigo, Emerald, Editorial Amber, Rose/Violet) powered by CSS custom properties with zero runtime bundle overhead.
  3. **Modernized Floating / Dock Navigation Shell:**
     - Redesign the desktop collapsible `SidebarComponent`, mobile `HeaderComponent`, and mobile `BottomNavComponent` with refined glassmorphism, subtle borders, pill/dock indicators, and fluid discrete transitions.
  4. **Editorial Typography & Bento Surface Refresh:**
     - Apply tabular numerals (`tabular-nums`) across all KPIs, page counters, and progress badges; refine spacing, hierarchy, and container breathing room across Dashboard (`/`), Catalog (`/books`), Sagas (`/series`), Analytics (`/stats`), Settings (`/settings`), and About (`/about`).
  5. **Premium Book & Saga Card Craftsmanship:**
     - Realistic cover depth and shadow framing, subtle hover/focus elevation, integrated progress bars, and tactile micro-interactions across all 3 catalog view modes and saga Bento cards.

---

### Phase 18: Modern Native ISBN Scanner Engine (`getUserMedia` + `BarcodeDetector` & Local ZXing-WASM)

- **Status:** Completed (`v2.4.0`, [`docs/tasks/phase-18-native-isbn-scanner-engine/index.md`](tasks/phase-18-native-isbn-scanner-engine/index.md))
- **Primary Goal:** Replace the unmaintained, heavyweight `html5-qrcode` wrapper with a fast, 100% Local-First, offline-capable native camera and barcode scanning engine that opens primary rear lenses in `<500 ms` across multi-camera Android, iOS Safari, Firefox, and desktop browsers.
- **Core Deliverables:**
  1. **Hybrid Native `BarcodeDetector` + Local ZXing-C++ WASM Ponyfill (`BarcodeDecoderService`):**
     - Use hardware-accelerated browser-native `window.BarcodeDetector` (`ean_13`, `ean_8`) on Chrome/Brave/Edge with zero extra JS overhead, and lazy-load `barcode-detector/ponyfill` backed by a locally bundled `assets/wasm/zxing_reader.wasm` (zero CDN dependencies, CSP `'wasm-unsafe-eval'`, offline Service Worker cache) on Safari/Firefox.
  2. **Native Camera Controller & Device Memory (`CameraStreamService`):**
     - Own `navigator.mediaDevices.getUserMedia()`, passive `enumerateDevices()`, Camera2 primary-sensor index ranking (`camera 0` / `camera 1`), `localStorage` preferred rear `deviceId` memory for instant repeat startup, short dead-sensor timeouts, progressive continuous autofocus/HD enhancement, and guaranteed `MediaStreamTrack.stop()` cleanup.
  3. **Modernized `<app-isbn-scanner>` Viewfinder & Flashlight (Torch) Control:**
     - Native `<video playsinline muted autoplay>` with a sleek Tailwind v4 viewfinder overlay, throttled live scan loop, conditional `>= 44×44px` flashlight/torch toggle button, 1-tap front/rear flip or cleaned desktop `<select>`, and unified static photo upload decoding—removing `html5-qrcode` completely.

---

### Phase 19: Extended Categorized Settings (`/settings`), Privacy/Offline Controls & Web Crypto Backups

- **Status:** Completed (`v2.5.0`, [`docs/tasks/phase-19-extended-settings-privacy-crypto/index.md`](tasks/phase-19-extended-settings-privacy-crypto/index.md))
- **Primary Goal:** Transform `/settings` into a comprehensive, well-organized **Master-Detail Control Center** separated into 5 thematic categories with URL `?tab=` sync and instant search, while hardening local data persistence, network privacy, scanner defaults, and backup security.
- **Core Deliverables:**
  1. **Master-Detail Categorized Settings Architecture & Live Search:**
     - Organize `/settings` into 5 navigable categories (sticky vertical sidebar on desktop + horizontally scrollable pill tabs on mobile): **General & Appearance**, **Catalog & Reading**, **Data & Backups**, **Privacy & Scanner**, and **Advanced & System** (always visible with `"Expert"` badge), backed by `?tab=` URL sync, bilingual instant settings search with jump-and-highlight, and a passive 30-day backup reminder banner.
  2. **Unified `AppPreferencesService`, Appearance & Catalog/Reading Defaults:**
     - Add Adaptive Cover Tinting (`--book-tint`) toggle and manual Reduced Motion override; move & expand Catalog/Reading controls (default view & sort, new book default format/status, card quick-actions & progress bar visibility, Dashboard quick-page increment step, reading time tracking toggle, and granular per-action confirmation dialog switches).
  3. **Strict Network Privacy, 5-Provider Controls & Scanner Privacy:**
     - Master **"100% Offline Mode"** toggle blocking all outbound requests to external metadata/cover providers.
     - Granular provider controls allowing the user to enable, disable, or reorder the 5 public metadata sources (Google Books, Open Library, Apple Books ES, Wikidata, Internet Archive / Crossref), plus camera consent management, remembered rear camera `deviceId` reset, and scanner defaults (Photo Mode / Auto-Torch).
  4. **Storage Resilience, Preferences Sync & Password-Encrypted Backups (`AES-GCM-256`):**
     - 1-click **Persistent Storage Request** (`navigator.storage.persist()`) with live browser eviction-protection status and IndexedDB health diagnostics.
     - Optional inclusion/restoration of app preferences in full `.JSON` and `.ZIP` backups.
     - Zero-dependency password-encrypted `.JSON` and `.ZIP` backups using browser-native Web Crypto API (`PBKDF2` + `AES-GCM-256`) with transparent password-prompted import.
  5. **Advanced System Controls, Selective Resets & Diagnostics:**
     - Configurable cover compression parameters (max pixel dimension and WebP/JPEG quality factor), metadata search quota tuning (`4`/`8`/`12`), selective partial resets (clear cover color cache, clear reading logs only, or reset preferences without losing books), strictly anonymous technical diagnostic JSON export, and relocated Danger Zone (`#danger-zone`) with a quick-jump link from Data & Backups.

---

### Phase 20: Expanded Analytics Studio (`/stats`), Customizable Widget Layout, Adaptive Time/Velocity Engine & Genres/Tags Taxonomy

- **Status:** Completed (`v2.6.0`, [`docs/tasks/phase-20-expanded-analytics-studio/index.md`](tasks/phase-20-expanded-analytics-studio/index.md))
- **Primary Goal:** Elevate `/stats` into a flagship, user-customizable **Analytics Studio** with 14 modular Bento widgets, smart adaptive time/velocity disclosure, full end-to-end Genres/Tags (`Book.genre`) taxonomy, deep reading habit & library intelligence, interactive drill-down exploration, and a 100% local Editorial Reading Card PNG export.
- **Core Deliverables:**
  1. **Customizable Modular Bento Studio (`Edit Layout` Mode):**
     - Register all 14 analytics visualizations as independent, reorderable widgets (`AnalyticsWidgetId`) persisted via `AppPreferencesService` (`analyticsLayout` + Zod `AnalyticsLayoutPreferencesSchema`, synced in backups and resettable in `/settings?tab=catalog`).
     - Support desktop drag-and-drop reordering, accessible Move Up/Down buttons for mobile/keyboard users, show/hide toggles with a restore tray, `compact` vs. `full` width span toggling, and 3 1-click presets (**Editorial Balanced**, **Minimalist Focus**, **Deep Library & Data**).
  2. **Adaptive Time & Reading Speed (`pp/h`) Disclosure + Period Deltas:**
     - When the active period contains zero timed reading sessions (`totalTimeMinutes === 0`)—or when `trackReadingTime` is disabled in `/settings`—automatically hide reading speed (`pp/h`) and the `"Time"` velocity chart tab, dynamically promoting non-timed KPIs (**Average Book Rating**, **Average Pages per Completed Book**, **Active Reading Days**).
     - Add period-over-period delta badges (`+%` / `-%` vs. previous year/window), Bar vs. Cumulative Area velocity mode with Annual Goal target line, and an **Annual Goal Pace & Year-End Forecast** gauge.
  3. **Genres & Custom Tags Taxonomy (`Book.genre` End-to-End):**
     - Expose BookStack's existing `Book.genre` field with pure normalization utilities, `<app-tag-chips-input>` autocomplete in Create/Edit modals, clickable chips in `BookDetailModal`, `/books?genre=` catalog filtering, and a **Genres & Thematic DNA** widget (books, pages, and average rating per genre) plus triple-mode **Top Authors** (Books / Pages / Avg Rating).
  4. **365-Day Activity Heatmap & Deep Library Intelligence:**
     - GitHub-style 365-day SVG/CSS activity heatmap using the active brand accent palette, upgraded Weekday vs. Weekend & session depth habits, **Book Length Tiers & Time-to-Finish Longevity**, **Publication Eras & Decades Timeline**, **Reader Critic Profile**, **Sagas & Series Progress Analytics**, and **TBR Backlog Clear-Time Forecast & Top Publishers**.
  5. **All-Time Hall of Fame, Interactive Drill-Down & Local Reading Card PNG Export:**
     - Personal milestone cards with miniature book covers and `--book-tint` ambient washes, click-to-inspect **Analytics Drill-Down Modal** across charts and heatmap days, and a zero-dependency client-side Canvas **Editorial Reading Card PNG Exporter**.

---

### Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Round-Trip Portability & Dashboard/Enrichment UX Fixes (`v2.7.0`)

- **Status:** Completed (`v2.7.0`, [`docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md`](tasks/phase-21-advanced-filters-and-ux-fixes/index.md))
- **Primary Goal:** Deliver comprehensive, high-ergonomics advanced filtering across both `/books` and `/series` via dedicated filter modals + dismissible active filter chips, guarantee 100% lossless `.ZIP` backup export/import round-trip fidelity, add direct book navigation from `/settings` enrichment reports, and resolve targeted Dashboard UX defects.
- **Core Deliverables:**
  1. **Books Catalog Advanced Filter Engine & Modal (`/books`):**
     - Expand `CatalogFilterCriteria` and `CatalogFilterService` to filter by every meaningful `Book` attribute: **multi-select Genres/Tags**, **Publication Year (min/max range)**, **Reading Year** (books started, completed, or logged in that year), **Publisher**, **Page Count (presets & custom range)**, **Saga Membership** (`all` / `in-saga` / `standalone` + specific saga), **Cover Status** (`all` / `has-cover` / `missing-cover`), and **Metadata Completeness** (`missing-isbn`, `missing-publisher`, `missing-year`, `missing-pages`, `unrated`, `has-notes`).
     - Present all secondary filters inside an accessible `<app-catalog-advanced-filters-modal>` (with smart expandable Genres: top 8 most-used tags preview + inline tag search + `"Show all (N)"` toggle) paired with a 1-click dismissible **Active Filter Chips Bar** below `CatalogToolbarComponent`.
  2. **Sagas Advanced Filter Engine & Modal (`/series`):**
     - Expand `SagaFilterState` and `SeriesService` with **Publication Status** (`ongoing` / `completed` / `hiatus` / `unset`), **Volume Count Tiers**, **Minimum Average Rating / Unrated**, **Format**, **Multi-select Genres/Tags** (smart expandable), **Author**, **Reading Activity Year**, and **Missing Covers** filters via `<app-series-advanced-filters-modal>` + dismissible Active Filter Chips Bar.
  3. **Full `.ZIP` Export/Import Round-Trip Parity (`/settings`):**
     - Guarantee that any exported `.ZIP` bundle restores 100% of library records (`books`, binary `covers/*`, `readingLogs`, `seriesMetadata`, `readingGoals`, `preferences`, and `confirmSuppressions`) across `merge` and `overwrite` modes, handling nested ZIP folder prefixes and gracefully stripping unresolved relative cover paths so zero books are dropped.
  4. **Enrichment Report Direct Book Navigation (`/settings` $\to$ `/books?bookId=`):**
     - Track `updatedItems` alongside `skippedItems` in `CoverEnrichmentState` and make every book entry in the updated report, skipped report, and visual assistant not-found list a direct link to `/books?bookId=<id>`.
  5. **Dashboard Annual Page Goal Input Fix & `+10` Quick-Increment Removal (`/`, `/settings`):**
     - Fix the annual pages goal reset bug in `AnnualGoalCardComponent` (caused by immediate `NaN -> 10` input clobbering, `parseInt` truncating locale thousands separators like `5.000` $\to$ `5`, and `step="50"` with `min="10"`).
     - Remove the `+10 páginas` quick-increment button from `CurrentlyReadingHeroComponent` and retire the orphaned `quickPageStep` selector from `/settings?tab=catalog` while keeping `AppPreferencesSchema` backwards-compatible for older backups.

---

### Phase 22 (Long-Term Milestone): Integrated eBook Reader (`/reader/:id`) & Binary Metadata Extractor

- **Status:** Long-Term Roadmap Milestone
- **Primary Goal:** Allow users to upload, inspect, and read `.EPUB` (and optional `.PDF`) files directly inside BookStack with 100% client-side metadata extraction, isolated binary storage, and automatic reading progress & session time synchronization.
- **Core Deliverables:**
  1. **Isolated IndexedDB Binary Storage (`ebookFiles` ObjectStore):**
     - Store uploaded eBook binaries (`Blob` / `ArrayBuffer`) in a dedicated IndexedDB store keyed by `bookId`, keeping the primary `books` store lightweight so catalog rendering and lightweight JSON backups remain instantaneous.
  2. **100% Client-Side eBook Metadata & Cover Extractor:**
     - Reuse BookStack's native `.ZIP` decompression pipeline (`zip-archive.utils.ts`) to inspect `.epub` packages (`META-INF/container.xml` $\to$ `content.opf`) upon upload.
     - Automatically extract title, author, ISBN, publisher, publication date, language, synopsis, high-resolution embedded cover image, table of contents, and estimated total pages/word count to prefill or enrich the book record.
  3. **Lazy-Loaded Integrated Reader View (`/reader/:id`):**
     - Dedicated route loaded strictly on demand via `loadComponent` so the main application bundle stays lean.
     - Customizable reading experience: font family, font size, line height, page margins, reading themes (Day, Sepia, Night, High-Contrast Dark), interactive Table of Contents drawer, and local bookmarks/highlights.
  4. **Bidirectional Progress & Automatic Reading Session Timer:**
     - Sync reading position with `Book.currentPage` and completion percentage in real time.
     - Automatically track active reading duration while `/reader/:id` is focused and log/merge `ReadingLog` entries with accurate `pagesRead` and `timeSpentMinutes`—effortlessly powering the adaptive reading speed (`pp/h`) analytics in `/stats`.
  5. **eBook Storage Inspector & Portability Controls (`/settings`):**
     - Per-book binary size inspector in `/settings`, ability to delete only the heavy eBook file while retaining the book metadata and reading history, and optional inclusion of eBook files in full `.ZIP` archive exports.

---

### Phase 23 (Final Hardening & Ongoing Backlog): Bundle Budget Optimization, ZIP Security Bounds & Accumulated Polish

- **Status:** Living Hardening Backlog (Append incremental ideas discovered along the way)
- **Primary Goal:** Consolidate non-blocking performance, security, and DX/UX refinements accumulated across Phases 19–22 into a final stabilization and hardening pass (aligned with `.agents/skills/periodic-project-hardening/SKILL.md`).
- **Core Deliverables:**
  1. **Initial Bundle Size Reduction & Angular Budget Alignment:**
     - Audit the initial production bundle (`~1.22 MB` raw / `214 kB` transfer as of `v2.5.1`, which triggers a non-blocking warning against the `1.10 MB` raw budget in `angular.json`).
     - Evaluate lazy-loading heavy non-critical startup modules (e.g., deferring secondary services/icons or trimming shared chunk imports) and recalibrate `angular.json` budgets so `ng build --configuration production` finishes with zero warnings.
  2. **ZIP Decompression Safety Bounds (`zip-archive.utils.ts`):**
     - Enforce explicit per-entry and total uncompressed byte ceilings inside `inflateRawBytes()` (`src/app/features/settings/utils/zip-archive.utils.ts`) to guard client-side memory against malformed or excessively compressed `.ZIP` archives (and future `.EPUB` packages in Phase 22).
     - Add dedicated unit/regression tests verifying oversized compressed streams abort cleanly with a typed error.
  3. **Accumulated Polish & Ideas Backlog (Rolling):**
     - Dedicated slot to capture additional micro-improvements, accessibility refinements, performance tweaks, and security checks surfaced during Phases 20–22 before executing the final hardening sweep.
