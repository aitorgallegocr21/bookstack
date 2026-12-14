# BookStack

> 🌐 **Language:** English | [Leer en Español](README.es.md)

Modern, minimalist, **Local-First** web application for personal reading tracking, session logging, habit analytics, and private library management.

![Angular](https://img.shields.io/badge/Angular-22%2B-DD0031?style=flat-square&logo=angular)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-38B2AC?style=flat-square&logo=tailwind-css)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Core Features

- **Interactive Dashboard Hub:** "Currently Reading" hero showcase with inline fast page updater, parallel active reads selector, smart dual empty states (welcome prompt vs. pick from pending), daily reading streak with animated flame and weekly activity indicators, combined annual goals (books + pages) with modal editor, and recent activity feed.
- **Versatile Catalog Browsing & View Density:** Switch seamlessly between three distinct library views (Visual Bookshelf Grid, Media-Object Detailed Cards, and High-Density Compact List). Features progressive 36-card catalog windowing (`IntersectionObserver`), `120ms` debounced omni-search across title, author, and saga/series, quick status filter chips with dynamic count badges, an **Advanced Filters Modal** (format, minimum rating, smart expandable Top-8 genres + search, saga membership, cover/metadata completeness, publication & reading years, page tiers, and publisher) with 1-click removable active filter chips, comprehensive sorting (7 criteria), persistent view preferences in LocalStorage, and a dedicated zero-match empty state with 1-click filter reset.
- **Sagas, Series & Collections (`/series`):** Variable-scale Bento gallery (`1×1` compact, `2×1` medium, `2×2` showcase) grouping series automatically with a Missing-Volume Radar, 1-click "Continue / Next Volume" action, an **Advanced Saga Filters Modal** (publication status, volume tiers, rating, format, smart expandable genres, author, reading year, missing covers) with 1-click removable active chips, interactive Saga Detail Modal (chronological volume timeline, inline renumbering, `+ Add Vol. X` prefill, and standalone book bulk linker), series autocomplete, and full IndexedDB v2 + JSON/`.ZIP` backup portability.
- **Modular Analytics Studio (`/stats`):** 100% client-side analytics powered by Angular Signals and native SVG/CSS visualizations across **16 customizable Bento widgets** with drag-and-drop & accessible button reordering, show/hide toggles, span sizing, and 3 1-click presets persisted in `AppPreferencesService` (featuring balanced desktop Bento rows and container-aware zero-truncation format legends). Includes reactive time-horizon filters, period-over-period delta badges, **proportional hybrid page distribution & inferred daily sessions** (with subtle "Estimated" heatmap badges), **adaptive time/reading-speed disclosure**, **Annual Goal Pace Forecast**, **365-day GitHub-style Activity Heatmap**, Bar/Cumulative Area velocity chart, **Genres & Thematic DNA**, triple-mode **Top Authors**, expandable **Top 10 Longest & Highest-Rated Books** rankings (with Completed/All toggle), **Length & Longevity**, **Publication Eras**, **Reader Critic Profile**, **Saga Analytics**, **TBR Clear-Time Forecast**, **All-Time Hall of Fame** with `--book-tint` cover cards, click-to-inspect **Drill-Down Modal** & direct **Book Detail** inspection from widgets, and a **Reading Card PNG Preview Modal** with **4 curated styles** (`editorial-light`, `editorial-dark`, `warm-parchment`, `accent-bold`).
- **Genres & Custom Tags Taxonomy (`Book.genre`):** Reusable `<app-tag-chips-input>` with library autocomplete and bilingual presets across Create/Edit modals, clickable chips in Book Detail view, and deep-linked `/books?genre=` catalog filtering.
- **Library Management:** Organize books by reading status (_Pending_, _Reading_, _Completed_, _Abandoned_) with cover previews, ratings, and format tracking.
- **Local eBook Binary Storage, Metadata Extractor & Structured `.ZIP` Export:** Attach 1 DRM-free eBook file per book (`.EPUB`, `.MOBI`, `.AZW3`/`KF8`, `.FB2`, `.CBZ`) stored 1:1 in an isolated IndexedDB `ebookFiles` store, extract embedded metadata/covers/TOC locally via lazy-loaded `foliate-js`, selectively merge metadata while preserving physical edition page counts (`<app-ebook-attach-modal>`), inspect/delete eBook binaries per book in `/settings`, include eBooks in full `.ZIP` backups (AES-GCM compatible), and export a clean `<Author>/<Saga>/01 - <Title>.<ext>` eBook library `.ZIP`.
- **Integrated Distraction-Free eBook Reader (`/reader/:id`):** Lazy-loaded `100dvh` reader powered by `foliate-js` with paginated (1/2-column) & continuous scroll modes, comic fit-width/fit-page zoom, configurable auto-hiding editorial HUD with explicit hide/show controls, viewport-normalized center-tap menu zone, `2px` hairline progress indicator, chapter scrubber & ETA, hierarchical TOC drawer, full-text in-book search, lightweight CFI bookmarks (with full mobile parity), 5 reading themes (`Follow App`, `Day Paper`, `Warm Sepia`, `Editorial Night`, `Pure OLED`) & 4 font families synced with `AppPreferencesService`, exact CFI resumption with physical-page projection, and automatic active-reading `ReadingLog` session tracking.
- **ISBN Barcode Scanner & 5-Source Metadata Auto-Fill:** Native `getUserMedia()` + hardware `BarcodeDetector` & lazy local `ZXing-WASM` (`barcode-detector`) camera/photo ISBN-10/13 scanner with `<500 ms` repeat rear-camera startup, progressive autofocus, and flashlight (torch) control, paired with an on-demand 5-provider progressive metadata waterfall (**Open Library**, **Google Books**, **Wikidata**, **Apple Books ES**, and **Internet Archive / Crossref**) with streaming incremental results, tiered timeouts, `AbortController` cancellation, cross-edition fusion, balanced 8-result ranking, on-demand edition enrichment, automatic local cover compression, duplicate detection, and smart edit-mode field protection.
- **Session Logging & Bidirectional Progress:** Log reading sessions with page deltas and time spent; BookStack automatically recalculates `currentPage`, completion percentage, and status transitions.
- **Reading Analytics:** Real-time computed metrics for reading speed (`pp/h`), status distribution, and monthly reading activity.
- **Client-Side Cover Optimization:** Built-in HTML5 Canvas pipeline compresses uploaded covers ($\le 400\text{px}$, WebP/JPEG) before saving locally.
- **Warm Modern Editorial Design System & 4-Edge Dockable Shell:** Semantic `@theme` surfaces with 5 WCAG AA accent palettes (`blue`, `indigo`, `emerald`, `amber`, `rose`), `Light` / `Dark` / `System` theme persistence, per-key $O(1)$ `16×16` canvas cover-color adaptive tinting (`--book-tint`) with zero-cost pure-CSS hover intensification and strict reduced-motion guards, lightweight GPU-composited editorial route transitions (`withViewTransitions`) & `@media (hover: hover)` micro-interactions, a 4-edge dockable desktop shell (`left`/`right` collapsible `68px` ↔ `240px`, or `top`/`bottom` floating bar with magnetic drag-and-snap and auto-closing layout popover), and a symmetric 2-edge (`top`/`bottom`) floating mobile dock (`< 768px`) with centered drag pill and `@container`-driven grids.
- **100% Local-First Privacy & Offline PWA:** Data stays on your device using ACID-resilient `IndexedDB` v6 batch transactions with secondary indexes (including isolated `ebookFiles`, lightweight `ebookMetadata`, and bounded LRU `ObjectURL`-hydrated `bookCovers` `Blob` storage, real-time cross-tab `BroadcastChannel` sync, `pagehide`/`beforeunload` unsaved-changes guards, full Factory Reset, and `zod` `jitless` runtime validation), while `@angular/service-worker` caches the app shell, prompts cleanly on new releases (`SwUpdate`), exposes an in-app install button (`beforeinstallprompt`), and configures OS launcher `shortcuts` + `.epub`/`.cbz` `file_handlers` (`launchQueue`). Includes dynamic localized `<title>` tags, a WCAG `Skip to main content` link, passive offline connectivity notices, global keyboard shortcuts (`N`, `/`, `?`) + `@defer` `Ctrl/Cmd+K` Command Palette, 5-second Undo toasts for book/log deletions, an eBook XHTML/HTML sanitizer (`script-src 'none'`), ZIP decompression bounds, transparent privacy/MIT/API disclosures in `/about`, and an explicit camera consent gate for barcode scanning.
- **Categorized Settings Control Center, Privacy & Encrypted Backups (`/settings`):** 5-tab Master-Detail hub (**General & Appearance**, **Catalog & Reading**, **Data & Backups**, **Privacy & Scanner**, **Advanced & System**) with zero-scroll Adaptive Bento mobile/tablet category navigation, `?tab=` URL sync, bilingual instant settings search, passive 30-day backup reminder, unified `AppPreferencesService` (adaptive cover tinting, reduced motion, catalog/reading defaults, granular confirmation toggles), master **100% Offline Mode**, enable/reorder controls for all 5 metadata providers, camera consent & scanner defaults, `navigator.storage.persist()` eviction protection, 4-mode export/import (`.ZIP` with SHA-256 `integrity.json` tamper detection, Full JSON, Light JSON, RFC 4180 CSV) offloaded to a dedicated **Web Worker** with optional zero-dependency **OWASP `600_000`-iteration `PBKDF2` + `AES-GCM-256` AAD password encryption** (and v1 backward compatibility), local passphrase strength meter, and preferences sync, post-import **Integral Metadata & Cover Enrichment**, 1-click **Data Health Auditor** (including orphan cover/eBook asset cleanup), cover compression tuning, selective partial resets, and anonymous diagnostics.
- **Multi-Language i18n (`es` / `en`):** Spanish (`es`) default UI with complete modular Signal-based Spanish and English translation dictionaries switchable live from `/settings`.

---

## Tech Stack

- **Frontend:** Angular 22+ (Standalone Components, Signals, `@if`/`@for` Control Flow, `OnPush`, Lazy Routes)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Icons:** Pure Lucide SVG data registry (`src/app/core/icons/`)
- **Validation:** `zod`
- **Local Persistence:** Browser `IndexedDB` + `LocalStorage` fallback
- **Testing & Quality:** Vitest 5, Playwright E2E, ESLint + `angular-eslint`, Prettier

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/aitorgallegocr21/bookstack.git
cd bookstack

# 2. Checkout develop for active development
git checkout develop

# 3. Install dependencies
npm install

# 4. Start the local dev server
npm run dev
```

---

## Quality & Verification Commands

| Command                    | Description                                                                           |
| :------------------------- | :------------------------------------------------------------------------------------ |
| `npm run verify:quiet`     | Token-optimized gate (auto-fixes format/lint + compact `check`/`lint`/`test`/`build`) |
| `npm run verify`           | Full verbose quality gate (`check` + `lint` + `format` + `test` + `build`)            |
| `npm run verify:fast`      | Quick quality gate (`check` + `lint` + `format` + `test`)                             |
| `npm run test:file -- <f>` | Run Vitest on a single spec file with minimal output                                  |
| `npm run check`            | Strict TypeScript type checking (`app` and `spec`)                                    |
| `npm run lint`             | ESLint + `angular-eslint` + template accessibility rules                              |
| `npm run format`           | Prettier formatting and Tailwind v4 class sorting check                               |
| `npm test`                 | Run Vitest unit & component tests                                                     |
| `npm run test:e2e`         | Run Playwright End-to-End browser tests                                               |
| `npm run build`            | Production build to `dist/bookstack/browser`                                          |

---

## Branching & Documentation Workflow

- **`main`:** Production-ready branch deployed automatically to GitHub Pages. Updated strictly via verified GitHub Pull Requests from `develop`.
- **`develop`:** Primary integration branch for daily feature, fix, and refactoring work.
- **Engineering Docs:** See [`AGENTS.md`](AGENTS.md), [`CONTEXT.md`](CONTEXT.md), [`docs/TASKS.md`](docs/TASKS.md), [`docs/ROADMAP.md`](docs/ROADMAP.md), and [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

---

## License

Licensed under the [MIT License](LICENSE).
