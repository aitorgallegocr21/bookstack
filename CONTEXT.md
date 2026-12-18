# CONTEXT.md - Pawlum (Single Source of Truth)

## 1. Project Overview & Long-Term Vision

- **Name:** Pawlum
- **Purpose:** Minimalist, visual, private, high-performance **Local-First** web application for personal reading tracking, session logging, habit analytics, and private library management.
- **Current Stage (Local-First Priority):** 100% client-side browser execution with local persistence (`IndexedDB` primary store + safe `LocalStorage` fallback) and zero mandatory backend.
- **Long-Term Future Roadmap:** Native **Android client (Kotlin + Jetpack Compose)** and optional **cloud backend for multi-device sync**. Keep domain contracts (`Book`, `ReadingLog`, `ReadingStats`, `ReadingGoals`) purely serializable, UUID-identified, and UTC ISO-8601 timestamped, treating `StorageAdapterService` as the repository boundary.
- **Branching & CI/CD Model:** `develop` is the primary integration branch; `main` is the production release branch (CI runs on `pull_request` to `main`, deployment runs via `deploy.yml` on merge). For full branch hygiene and cleanup rules, see `AGENTS.md` Section 2.5.

---

## 2. Technology Stack & Architectural Decision Records (ADR)

1. **Signal-First State (`Angular 22+`):** Standalone `OnPush` components, native `@if`/`@for`/`@defer`, lazy routes (`loadComponent`), and Signals (`signal`, `computed`, `effect`). RxJS subscriptions are forbidden for local state.
2. **Asymmetric 4-Edge & 2-Edge Dockable Shell (`Tailwind CSS v4` `@theme`):**
   - Tablet & Desktop ($\ge 768\text{px}$): 4-edge dockable `SidebarComponent` (`hidden md:flex`, `left`/`right` collapsible `68px` $\leftrightarrow$ `240px`, or `top`/`bottom` floating horizontal bar) persisted via `DockPositionService` & `UiStateService`, with magnetic quadrant drag-and-snap (`dock-snap.utils.ts`) and quick-dock popover.
   - Mobile ($< 768\text{px}$): Unified floating translucent `BottomNavComponent` movable between `bottom` (default) and `top` (`env(safe-area-inset-*)`), housing the 4 primary routes, central `+` Add Book CTA, and `<app-brand-logo>` overflow menu.
   - **Warm Modern Editorial Surfaces & Adaptive Cover Tinting:** Semantic `@theme` tokens in `src/styles.css` with 5 WCAG AA `[data-accent]` palettes (`blue`, `indigo`, `emerald`, `amber`, `rose`), `light`/`dark`/`system` theme mode (`ThemeService`), and `CoverColorService` (per-key $O(1)$ signals, concurrency-2 idle queue, debounced `localStorage` persistence, `16×16` canvas extraction & deterministic fallback) driving `--book-tint` ambient washes and zero-cost pure-CSS hover intensification (`data-book-tint-active="true"`) on cards and `BookDetailModal` hero, with clean neutral fallbacks when `adaptiveCoverTint` is off.
   - **Editorial Route Transitions & Hover Craft:** Native `withViewTransitions({ skipInitialTransition: true })` with pinned dock `view-transition-name` layers, GPU-composited cross-fade/rise animations, `.page-enter` fallback, `.catalog-card-contain` expanded paint-box (`padding: 6px 4px 10px; margin: -6px -4px -10px;`) preventing hover border clipping, `@media (hover: hover)` hover polish, and `@media (prefers-reduced-motion: reduce)` / `html[data-reduced-motion='reduce']` neutralization guards.
   - **Container-Aware Grids & Toolbars (`@container`):** Dashboard split, catalog grids/card actions, `/stats` Format Distribution legend, and unified filter toolbars adapt to actual container width (accounting for sidebar expand/collapse at ~1000px and `compact` vs `full` Bento spans), paired with `h-full` uniform paired-row Bento height matching and `.no-scrollbar` + `.modal-scroll-area` scroll cues on modal bodies.
3. **Rendering & Bundle Efficiency:** Discrete CSS transitions (`transition-colors`, `transition-[width]`, `transition-[grid-template-rows]`); `transition-all` is banned. UI icons use a pure SVG data registry (`src/app/core/icons/`) via `<svg [lucideIcon]>` instead of `@lucide/angular` component classes, Zod imports only needed schema primitives + `jitless: true` (`zod-config.ts`), `I18nService` lazy-loads the secondary locale (`en.ts`), and heavy modals + below-the-fold `/stats` widgets load via `@defer` to keep the initial production bundle well below `850kB`/`950kB`. `/books` and `/series` apply CSS `content-visibility: auto`, progressive `IntersectionObserver` windowing, and `120ms` debounced search; `CommandPaletteComponent` pre-normalizes indexed entries and debounces input. Cover images use `decoding="async" loading="lazy"`. Shared modal/form primitives reside in `src/styles.css`.
4. **Client-Side Canvas Cover Optimization:** `ImageOptimizerService` scales and compresses uploaded covers ($\le 400\text{px}$, quality `0.75`, WebP/JPEG fallback) before persistence.
5. **Bidirectional Reading Delta Sync:** Logging, updating, or deleting a `ReadingLog` automatically adjusts `Book.currentPage` and status transitions (`pending` / `reading` / `completed`).
6. **Accessible Modal & Scroll-Lock Discipline:** Modals implement `host: { '(document:keydown.escape)': ... }`, programmatic initial focus via `viewChild()`, and reference-counted scroll locks via `UiStateService.acquireScrollLock()` / `releaseScrollLock()`.
7. **Storage Resilience, IndexedDB v7, Multi-Tab Sync, Crypto v2 & Web Worker Offloading:** `StorageAdapterService` (`IndexedDB` v7 with `books` [`by_status`], `readingLogs` [`by_bookId`, `by_date`], `seriesMetadata`, `ebookFiles`, `ebookMetadata`, `bookCovers` `Blob` store, and `readingAnnotations` [`by_bookId`, `by_type`]) enforces ACID batch transactions, skips redundant `localStorage` deletes in `putMany`/`set` when clean, traps `QuotaExceededError` safely, and supports complete Factory Reset. `ReadingAnnotationsService` unifies quotes, notes, and bookmarks across `BookDetailModal` (`<app-book-annotations-section>`), `/reader/:id` (`?cfi=` deep-links), Dashboard (`<app-quote-recall-widget>` governed by `showDashboardQuoteRecall`), and `@defer` Canvas PNG Quote Cards (`<app-quote-card-preview-modal>`), with automatic legacy `ebook.bookmarks` migration, cascade delete + Undo, orphan cleanup, and JSON/`.ZIP` portability. `CoverBlobService` + `ResolveCoverPipe` lazily hydrate `idb-cover://<bookId>` `ObjectURL`s with a reference-counted `250`-entry LRU cap (`retainCover`/`releaseCover`), LIFO viewport-first queue, and safe revocation, transparently migrating legacy base64 covers. `TabSyncService` validates and broadcasts cross-tab updates via `BroadcastChannel('bookstack-sync')`, while `pagehide` flushes active reader sessions and `beforeunload` guards dirty book modals. `zod-config.ts` configures `z.config({ jitless: true })` before any schema evaluates so strict CSP (`script-src 'self'`) passes with zero `eval` violations; `isSafeCoverUrl` blocks `javascript:`/`data:text/html`; `foliate-sanitizer.utils.ts` strips active scripts/handlers and injects `<meta CSP script-src 'none'>` into eBook XHTML; `backup-crypto.utils.ts` encrypts `version: 2` backups with OWASP `600_000` PBKDF2-SHA256 iterations + AES-GCM `additionalData` (AAD) while preserving v1 decryption; `zip-archive.utils.ts` + `zip-backup.utils.ts` enforce entry/byte/path-traversal bounds and SHA-256 `integrity.json` manifest verification; and `portability.worker.ts` + `PortabilityWorkerService` offload `.ZIP` and crypto workloads off the main thread with automatic fallback.
8. **Bilingual Signal i18n (`es` default, `en` lazy-loaded mirror):** Resolved via `I18nService` (`preloadInitialLocale()` + lazy dynamic `import('./en')`) + memoized `Intl.DateTimeFormat` (`date-formatter.ts`).
9. **5-Source Metadata Waterfall & Browser-Native `.ZIP` Portability:** Public metadata lookup queries Open Library (Bibkey, Search, on-demand `workEditions` via `enrichCandidateOnApply()`, direct ISBN cover probe), Google Books, Wikidata SPARQL (`VALUES ?bookType`), Apple Books ES, and Internet Archive/Crossref using progressive streaming (`searchByQuery(..., { signal, onProgress })`), tiered timeouts (`4500ms`/`3500ms`), `AbortController` cancellation, cross-source fusion (`merged` candidate), and balanced 8-result quota; `DataPortabilityService` supports Lightweight JSON, Full Base64 JSON, expanded RFC 4180 CSV, and zero-dependency `.ZIP` bundles (`zip-archive.utils.ts` via Web `CompressionStream`/`DecompressionStream`).

---

## 3. Semantic Source Map & JIT Line Pointers

Read targeted line ranges (`StartLine`/`EndLine`) using this map; never scan `node_modules`, `dist`, or `playwright-report`:

```text
src/
├── index.html                                 # Document root (<meta CSP>, <meta name="referrer" content="no-referrer" />, theme-init.js, PWA icons)
├── main.ts                                    # Entry point (imports zod-config.ts first, then bootstrapApplication)
├── test-setup.ts                              # Global Vitest setup (fake-indexeddb + matchMedia mock)
├── styles.css                                 # Tailwind CSS v4 entry, dark variant, reduced-motion & shared modal/form styles
└── app/
    ├── app.config.ts / app.routes.ts          # Root config & lazy routes (/, /books, /series, /stats, /settings, /about, /reader/:id)
    ├── app.ts / app.html / app.spec.ts        # Root shell (<app-sidebar>, <main>, <app-bottom-nav>, snap preview, @defer modal)
    ├── core/
    │   ├── zod-config.ts                      # L1-7: Global Zod jitless: true configuration before schema evaluation
    │   ├── components/{sidebar,bottom-nav,brand-logo,confirm-dialog,command-palette,pwa-update-banner}/  # Docks, brand logo, confirm dialog, @defer Ctrl/Cmd+K Command Palette & SwUpdate banner
    │   ├── errors/
    │   │   └── global-error-handler.ts        # GlobalErrorHandler filtering benign ResizeObserver loop ErrorEvents
    │   ├── i18n/                              # i18n.types.ts (L1-21), es.ts (L1-20), en.ts (L1-20, lazy), i18n.service.ts (L1-93)
    │   │   └── domains/                       # shell, dashboard, books/{core,form,filters,modals}, analytics/{core,widgets}, series, settings/{core,data,system}, about, reader
    │   ├── icons/                             # lucide-icons.ts & lucide-icon.ts (pure SVG data registry + suffixless directive)
    │   ├── models/
    │   │   ├── analytics-layout.model.ts      # AnalyticsWidgetId, ANALYTICS_WIDGET_REGISTRY & layout presets
    │   │   ├── app-preferences.model.ts       # AppPreferences, MetadataProviderId & default bounds
    │   │   ├── catalog-preferences.model.ts   # CatalogViewMode, CatalogSortOption & runtime guards
    │   │   ├── series-preferences.model.ts    # SagaSortOption, SAGA_SORT_OPTIONS & isSagaSortOption runtime guard
    │   │   ├── command-palette.model.ts       # COMMAND_PALETTE_SOURCES token & CommandPaletteItem
    │   │   └── confirm-dialog.model.ts        # ConfirmDialogOptions, ConfirmEntityPreview & ConfirmSuppressionKey
    │   ├── routing/
    │   │   └── bookstack-title.strategy.ts    # BookstackTitleStrategy reactive localized <title> resolver
    │   ├── schemas/
    │   │   └── app-preferences.schema.ts      # Zod AppPreferencesSchema runtime validation
    │   ├── services/
    │   │   ├── app-preferences.service.ts     # L1-243: Unified reactive preferences store (Signals + localStorage)
    │   │   ├── confirm-dialog.service.ts      # L1-117: Promise-based Signal confirmation dialog & suppression preferences
    │   │   ├── cover-blob.service.ts          # L1-325: IndexedDB v5 bookCovers Blob store, lazy ObjectURLs & base64 migration
    │   │   ├── cover-color.service.ts         # L1-557: Per-key O(1) cover hue signals, idle queue & debounced persistence
    │   │   ├── dock-position.service.ts       # L1-108: 4-edge desktop & 2-edge mobile dock position + drag preview signals
    │   │   ├── keyboard-shortcuts.service.ts  # Global Ctrl/Cmd+K, N, /, ? & Escape shortcuts honoring editable/modal/reader guards
    │   │   ├── network-status.service.ts      # Reactive navigator.onLine status + passive offline metadata warning
    │   │   ├── pwa-install.service.ts         # beforeinstallprompt capture & launchQueue file handling
    │   │   ├── storage-adapter.service.ts     # L1-577: IndexedDB v5 (6 stores) + LocalStorage fallback + ACID batching
    │   │   ├── tab-sync.service.ts            # L1-139: BroadcastChannel('bookstack-sync') cross-tab sync with self-echo filter & 100ms debounce
    │   │   ├── theme.service.ts               # L1-176: Light/dark/system theme mode, 5 accent palettes & reduced motion
    │   │   ├── ui-state.service.ts            # Sidebar collapse, modals, scroll lock & 5s Undo action toasts
    │   │   └── undo-history.service.ts        # Global 30-entry LIFO Undo/Redo command stack (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y)
    │   └── utils/
    │       ├── date-formatter.ts              # Locale-aware Intl date & month formatters
    │       └── dock-snap.utils.ts             # Quadrant snap-edge detection & preview rect calculation
    ├── shared/
    │   ├── components/
    │   │   ├── annual-goal-editor-modal/      # Shared annual reading goals modal used by / and /stats
    │   │   └── ui-select/                     # Theme-aware accessible custom <app-ui-select> replacing native <select>
    │   ├── pipes/resolve-cover.pipe.ts        # Reactive pipe resolving idb-cover://<bookId> references via CoverBlobService
    │   └── utils/book-display.utils.ts        # Shared getStatusBadgeClass & formatRatingBadge helpers
    ├── domain/                                # Shared library domain (@domain/* — zero feature imports)
    │   ├── books/
    │   │   ├── models/                        # book.model.ts, ebook.model.ts
    │   │   ├── schemas/                       # book.schema.ts, ebook.schema.ts, reading-goals.schema.ts
    │   │   ├── services/                      # books.service.ts, ebook-storage.service.ts, reading-log.service.ts
    │   │   └── utils/                         # temporal-bounds.utils.ts, ebook-sync.utils.ts
    │   └── series/
    │       ├── models/                        # series.model.ts
    │       ├── schemas/                       # series.schema.ts
    │       ├── services/                      # series.service.ts
    │       └── utils/                         # series.utils.ts
    └── features/
        ├── dashboard/                         # Home launchpad (/)
        │   ├── pages/dashboard-page/          # Dashboard layout coordinator
        │   ├── utils/streak-tier.utils.ts     # 8-tier progressive streak flame resolver
        │   └── components/{currently-reading-hero,reading-streak-widget,annual-goal-card,recent-activity-feed}/
        ├── books/                             # Books catalog & reading logs domain (/books)
        │   ├── models/
        │   │   ├── book-metadata.model.ts     # L1-34: Metadata lookup result & duplicate check models
        │   │   └── catalog-filter.model.ts    # L1-63: CatalogViewMode, CatalogSortOption, CatalogFilterState, StatusCounts
        │   ├── schemas/
        │   │   ├── book-metadata.schema.ts    # Thin re-export facade over schemas/metadata/*
        │   │   └── metadata/                  # metadata-common, open-library, google-books, wikidata, apple-books, archive-crossref schemas
        │   ├── services/
        │   │   ├── barcode-decoder.service.ts # L1-211: Hybrid native BarcodeDetector + lazy local ZXing-WASM ponyfill
        │   │   ├── camera-stream.service.ts   # L1-550: Native getUserMedia, preferred rear deviceId memory, progressive autofocus & torch
        │   │   ├── reading-stats.service.ts   # L1-490: Computed stats, streaks & annual goals progress
        │   │   ├── catalog-filter.service.ts  # L1-306: Omni-search, status/format/rating filters, 7 sorts & view mode state
        │   │   ├── image-optimizer.service.ts # L1-198: Canvas WebP/JPEG compression & offline-aware remote cover fetch
        │   │   ├── command-palette-data.service.ts # Provides book & saga search entries to COMMAND_PALETTE_SOURCES
        │   │   ├── book-metadata.service.ts   # L1-351: 5-source metadata waterfall, cross-edition fusion, 8-result quota & duplicate detector
        │   │   └── ebook-metadata-extractor.service.ts # L1-340: Lazy-loaded foliate-js metadata/cover extractor & DRM detector
        │   ├── types/
        │   │   └── foliate-js.d.ts            # Typed ES module declarations for lazy-loaded foliate-js & zip.js
        │   ├── utils/
        │   │   ├── book-form.utils.ts         # L1-468: Shared status/autofill/format/rating/series & metadata form-patch helpers
        │   │   ├── camera-selection.utils.ts  # L1-234: Pure camera facing classification, auxiliary lens filtering & switcher plan builder
        │   │   ├── catalog-filter.utils.ts    # L1-451: Pure search indexing, filter predicates & comparator helpers
        │   │   ├── ebook-metadata-merge.utils.ts # L1-405: Pure eBook format detection, virtual page estimator & metadata merge planner
        │   │   ├── isbn.utils.ts              # L1-129: Pure ISBN-10/13 checksum & normalization helpers
        │   │   ├── metadata-fusion.utils.ts   # L1-351: Cross-edition candidate fusion & balanced 8-result ranking
        │   │   ├── metadata-providers.utils.ts # L1-292: Provider URL/query builders & response mappers
        │   │   └── tag-normalization.utils.ts # L1-114: Pure genre/tag normalization, deduplication & curated locale suggestions
        │   ├── pages/books-page/              # Catalog coordinator, 3 view modes & zero-match empty state
        │   └── components/                    # Sub-grouped: cards/{book-grid-card,book-detailed-card,book-compact-row}, modals/{book-create-modal,book-edit-modal,book-detail-modal,catalog-advanced-filters-modal,custom-shelves-modal,ebook-attach-modal,reading-log-editor}, form/{book-form-fields,book-metadata-lookup,cover-picker,isbn-scanner,tag-chips-input}, catalog/{catalog-toolbar,catalog-shelves-strip,catalog-bulk-action-bar}
        ├── analytics/                         # Reading analytics domain (/stats)
        │   ├── models/analytics.model.ts      # Period, KPI, trend, distribution, drilldown, heatmap & records contracts
        │   ├── services/analytics.service.ts  # Reactive period filtering, adaptive time, deltas & single-pass aggregations
        │   ├── utils/
        │   │   ├── hybrid-distribution.utils.ts  # Proportional hybrid page distribution & inferred daily sessions engine
        │   │   └── reading-card-export.utils.ts  # 100% local Canvas Editorial Reading Card PNG exporter (4 curated styles)
        │   ├── components/                    # Sub-grouped: layout/{analytics-header,analytics-widget-shell}, modals/{analytics-drilldown-modal,reading-card-preview-modal}, widgets/{15 Bento analytics widgets}
        │   └── pages/stats-page/              # Modular Bento Studio (/stats), Customize Mode, @defer (on viewport) & integration spec
        ├── series/                            # Sagas, Series & Collections domain (/series; shared domain in @domain/series/)
        │   ├── models/series-metadata-lookup.model.ts # SagaMetadataCandidate & lookup result contracts
        │   ├── services/series-metadata-lookup.service.ts # Offline-aware Wikidata SPARQL + Open Library saga metadata lookup
        │   ├── components/{series-toolbar,series-advanced-filters-modal,saga-bento-card,saga-detail-modal}/
        │   └── pages/series-page/             # Variable-scale Bento gallery (/series) & modal coordinator
        ├── settings/                          # Settings, Data Portability & Backup Engine (/settings)
        │   ├── models/backup-crypto.model.ts          # Worker-safe EncryptedBackupEnvelope & payload types
        │   ├── models/cover-enrichment.model.ts       # CoverEnrichmentState, MissingCoverSummary & skipped report contracts
        │   ├── models/data-health.model.ts            # DataHealthReport, DataHealthIssue & remediation contracts
        │   ├── models/data-portability.model.ts       # BackupEnvelope, ImportPreviewSummary, StorageBreakdownSummary
        │   ├── models/portability-worker.model.ts     # PortabilityWorkerRequest & PortabilityWorkerResponse contracts
        │   ├── models/settings-navigation.model.ts    # 5-tab SettingsTabId, SETTINGS_TABS & SETTINGS_SEARCH_ENTRIES
        │   ├── schemas/backup.schema.ts               # Zod BackupEnvelopeSchema, EncryptedBackupEnvelopeSchema & versioned restore validation
        │   ├── services/cover-enrichment.service.ts   # Integral metadata & cover auto-enrichment (ISBN -> Title+Author cascade) + visual assistant
        │   ├── services/data-health.service.ts        # Local 4-category data health auditor & 1-click remediation engine
        │   ├── services/data-portability.service.ts   # Light/Full JSON, expanded CSV, .ZIP bundle, AES-GCM encrypted export/import & quota inspector
        │   ├── services/metadata-auto-sync.service.ts # Opt-in idle-time periodic metadata/cover auto-sync scheduler honoring offlineMode()
        │   ├── services/portability-worker.service.ts # Offloads .ZIP & PBKDF2/AES-GCM crypto to portability.worker.ts with main-thread fallback
        │   ├── workers/portability.worker.ts          # Dedicated Web Worker for .ZIP pack/unpack and Web Crypto encrypt/decrypt
        │   ├── utils/
        │   │   ├── backup-crypto.utils.ts             # L1-236: Zero-dependency Web Crypto PBKDF2 + AES-GCM-256 backup encryption/decryption
        │   │   ├── passphrase-strength.utils.ts       # Pure local passphrase strength & entropy evaluator (0-4 score + hints)
        │   │   ├── backup-merge.utils.ts              # L1-274: Pure backup import merge/overwrite reconciliation & rollback helpers
        │   │   ├── cover-enrichment-merge.utils.ts    # L1-417: Pure enrichment candidate scoring & field merge helpers
        │   │   ├── cover-visual-assistant.utils.ts    # L1-125: Pure visual cover picker queue & state helpers
        │   │   ├── csv-catalog.utils.ts               # Pure RFC 4180 CSV export/import parser & normalizer
        │   │   ├── csv-external-presets.utils.ts      # Goodreads, StoryGraph & Calibre CSV preset detection/mapping + Goodreads CSV export
        │   │   ├── csv-primitives.utils.ts            # Shared RFC 4180 CSV tokenizer, cell serializer & formula-injection guard
        │   │   ├── data-health-analyzers.utils.ts     # L1-411: Pure 4-category library data health analyzers
        │   │   ├── data-portability-format.utils.ts   # Shared formatBytesLabel helper for portability panels
        │   │   ├── ebook-export-tree.utils.ts         # L1-91: Pure structured <Author>/<Saga>/01 - <Title>.<ext> ZIP path builder
        │   │   ├── metadata-audit.utils.ts            # Missing-fields audit counters & legacy notes -> synopsis migration helpers
        │   │   ├── storage-breakdown.utils.ts         # L1-165: Pure IndexedDB/LocalStorage byte breakdown calculators
        │   │   ├── zip-archive.utils.ts               # L1-448: Bounded browser-native .ZIP reader/writer (CompressionStream/DecompressionStream)
        │   │   └── zip-backup.utils.ts                # L1-506: Pure .ZIP backup bundle pack/unpack helpers
        │   ├── components/{settings-preferences-section,settings-catalog-reading-section,settings-privacy-scanner-section,settings-advanced-section,storage-quota-inspector,data-portability-section,backup-export-panel,backup-import-panel,import-workspace,external-migration-panel,cover-enrichment-section,legacy-notes-migration-modal,data-health-section,danger-zone-section}/
        │   └── pages/settings-page/                   # 5-tab Master-Detail /settings coordinator, ?tab= sync, search & 30-day backup reminder
        ├── about/pages/about-page/            # Project info, offline author card, OSS links, trademark notice & Local-First manifesto (/about)
        └── reader/                            # Distraction-free integrated eBook reader (/reader/:id)
            ├── models/reader.model.ts         # ReaderLocationState, ReaderTocItem, ReaderSearchMatch, ReaderLoadError, ReaderStylePrefs
            ├── services/
            │   ├── reader-persistence.service.ts      # Debounced CFI/page sync, pagehide/destroy flush, bookmark CRUD & eBook re-attach
            │   ├── reader-session-tracker.service.ts  # Active reading session timer, visibility/inactivity pause & daily ReadingLog merge
            │   └── reader-ui.service.ts               # Component-scoped HUD, drawer lazy-mount, layout, zoom & fullscreen state
            ├── utils/
            │   ├── foliate-sanitizer.utils.ts # L1-185: XHTML/HTML sanitizer stripping scripts/handlers + injecting <meta CSP script-src 'none'>
            │   ├── reader-bookmarks.utils.ts  # L1-44: Pure CFI bookmark deduplication & formatting helpers
            │   ├── reader-browser.utils.ts    # Tap-hint controller & fullscreen DOM helpers
            │   ├── reader-iframe-gestures.utils.ts # L1-121: Normalized iframe tap/swipe gesture helpers
            │   ├── reader-keyboard.utils.ts   # L1-83: Pure reader keyboard shortcut resolver
            │   ├── reader-progress.utils.ts   # L1-89: Physical page projection, initial fraction fallback & status transition helpers
            │   ├── reader-stylesheet.utils.ts # L1-185: 5 reader theme palettes, 4 font families, safe vertical margins & CSS builder
            │   └── reader-tap-zone.utils.ts   # L1-61: Viewport-normalized 30%/40%/30% paginated & 100% scrolled tap-zone resolver
            ├── components/                    # ebook-reader-viewport, reader-hud, reader-toc-drawer, reader-search-drawer, reader-bookmarks-drawer, reader-appearance-panel, reader-selection-popover
            └── pages/reader-page/             # Full-100dvh reader coordinator, auto-hide HUD, one-time tap hint & recovery states

tests/e2e/                                     # Playwright specs: overflow, navigation-and-theme, books-flow, dashboard-flow, catalog-flow, analytics-flow, settings-flow, isbn-lookup-flow, series-flow, ebook-management-flow, ebook-reader-flow, annotations-and-quote-cards, hardening-regressions, phase-23b-regressions, phase-23c-regressions, phase-23d-regressions, phase-23g-regressions, phase-24a-regressions, phase-26a-web-polish-ebook-metadata, phase-26b-discarded-books-and-discontinued-sagas, phase-27a-portability-studio, phase-28a-ui-polish-and-about, phase-28b-shelves-goals-streak-sagas (+ fixtures/sample-book.epub)
public/theme-init.js                           # Pre-paint synchronous IIFE applying theme, accent & reduced-motion from localStorage (zero FOUC)
scripts/verify-quiet.mjs                       # Token-optimized auto-fix + quiet verification gate
scripts/capture-readme-screenshots.mjs         # Opt-in Playwright README screenshot generator (docs/assets/screenshots/)
CONTRIBUTING.md / CODE_OF_CONDUCT.md / SECURITY.md  # Open-source contribution, conduct & security policies
.github/                                       # YAML Issue Forms, config.yml, labels.yml, PR template & CI/CD workflows
```

---

## 4. Antigravity Token, Quota & Dynamic Model Routing Strategy

See `AGENTS.md` Section 3 for the full Dynamic Model Routing, Subagent Delegation, and Quota Optimization rules.

---

## 5. Phase Documentation & Major Changes Protocol (Interactive Discovery)

Whenever the user requests documenting a new phase or planning major features:

1. **Pre-Phase Autonomous Branch Hygiene:** Follow `AGENTS.md` Section 2.5 before starting/defining a new phase.
2. **Interactive Interview (`/grill-me` in Spanish):**
   - Conduct a step-by-step interview walking through the decision tree one question at a time via `ask_question`.
   - Maintain high-standard UX/UI and architecture focus aligned with Pawlum's vision and provide opinionated recommendations prefixed with `(Recommended)`.
3. **Zero-Ambiguity Phase Artifacts Synthesis:**
   - Translate resolved decisions into `docs/tasks/phase-XX-<name>/index.md` and atomic `task-X.Y-*.md` files.
   - **Mandatory JIT Requirement:** Every `task-X.Y-*.md` MUST include a `## Target Files & Line Pointers` section listing the exact files and line ranges to read/edit so the implementing agent requires zero exploratory searches.
   - **Synchronize `docs/TASKS.md`, `docs/ROADMAP.md`, `README.md`, `README.es.md`, and `CONTEXT.md` (Tier 2 Per-Phase Sync).**
4. **Periodic Project Hardening & Consolidation Protocol (Every Several Phases / On User Request):**
   - Whenever the user asks to run a general project improvement, consolidation, security/schema hardening, or performance/architecture sweep after developing several feature phases (like `Phase 12` and its post-phase hardening commits), immediately load `.agents/skills/periodic-project-hardening/SKILL.md`.
   - Follow its **Low-Token Static Diagnostic Sweep** first and audit all 8 mandatory pillars (Token Hygiene & Monolith Splitting first, Legal/Privacy/CSP & Zod `.max()` bounds, Offline PWA & Brand Assets, IndexedDB Batch ACID & `DataPortabilityService` cross-service sync, Memoized `Intl.*` & single-pass $O(N)$ engines, `@defer` modal splitting & budgets, Clean Architecture `core`/`shared`/`features` boundaries & suffixless naming, and Unit/E2E Regression coverage).
