# Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking (`v2.9.0`)

- **Status:** Completed (2026-12, Depends on [Phase 22A](../phase-22a-ebook-storage-metadata-and-portability/index.md))
- **Target Version:** `2.9.0` (Minor release on top of `v2.8.0`)
- **Planned Branch:** `feature/phase-22b-integrated-ebook-reader`
- **Primary Objective:** Deliver a modern, distraction-free, 100% Local-First integrated eBook Reader at `/reader/:id` powered by lazy-loaded `foliate-js` (`.EPUB`, `.MOBI`, `.AZW3`/`KF8`, `.FB2`, `.CBZ`), featuring an auto-hiding editorial HUD, paginated & continuous scroll modes, interactive TOC, full-text search, customizable themes & typography, lightweight CFI bookmarks, real-time physical-page progress projection, and automatic active-reading session logging (`ReadingLog`).

---

## Key Architectural Decisions (User-Aligned)

1. **Distraction-Free Lazy Route (`/reader/:id`):**
   - Loaded strictly on demand via `loadComponent` (`src/app/features/reader/`) so main app routes carry zero reader bundle overhead.
   - Hides BookStack's global `SidebarComponent` and `BottomNavComponent` while active on `/reader/:id` to grant `100dvh` full-viewport immersion (respecting `env(safe-area-inset-*)` on notched mobile devices).
2. **Scoped Feature Set (Clean, Fast, Focused):**
   - Full `foliate-js` reading experience across `.epub`, `.mobi`, `.azw3`/`kf8`, `.fb2`, and `.cbz`.
   - Includes **lightweight CFI bookmarks** (1-click mark & jump), **interactive TOC**, and **full-text in-book search**.
   - **Explicitly excluded from Phase 22B:** `.PDF` rendering and text highlights/inline annotations (deferred to future backlog in `docs/ROADMAP.md`).
3. **Physical-Page-Safe Progress Projection & Automatic `ReadingLog` Sync:**
   - Exact reading position is persisted via **CFI + `progressFraction` (`0..1`)** on `Book.ebook`, guaranteeing exact sentence resumption across screen sizes and font changes.
   - `Book.currentPage` is projected cleanly onto `Book.totalPages` (`Math.round(progressFraction * book.totalPages)`), seamlessly honoring preserved physical edition page counts.
   - A silent active-reading timer (`ReaderSessionTrackerService`) pauses automatically on tab blur/hide (`document.visibilityState`) or user inactivity and logs/merges daily `ReadingLog` entries (`pagesRead` + `timeSpentMinutes`) when `ebookAutoLogSessions` is enabled—feeding `/stats` velocity (`pp/h`) and the 365-day activity heatmap automatically.
4. **Reduced-Motion & Settings Parity (`AGENTS.md` Rule 11):**
   - All reader appearance controls (Theme, Layout, Font Family, Font Size, Line Height, Margins, Alignment) sync bidirectionally with `AppPreferencesService.readerPreferences` (configurable both in `/settings?tab=catalog` and live inside `/reader/:id`).
   - Strictly honors `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` by disabling page-turn animations and HUD slide transitions.

---

## Atomic Task Breakdown

- [x] **[Task 22B.1: Distraction-Free `/reader/:id` Route Shell, `foliate-js` Viewport Bridge & App Entry Points](task-22b.1-reader-route-shell-and-foliate-engine-bridge.md)** — Register lazy `/reader/:id` route, hide global dock shell while reading, build Signal-based `foliate-js` viewport host supporting EPUB/MOBI/AZW3/FB2/CBZ with clean teardown & CSP verification, and add `"Read now"` CTAs in Dashboard (`CurrentlyReadingHero`), `BookDetailModal`, and catalog cards/rows.
- [x] **[Task 22B.2: Auto-Hiding HUD, Navigation Ergonomics, Interactive TOC & Full-Text Search](task-22b.2-reader-hud-navigation-toc-and-search.md)** — Build collapsible top/bottom HUD with chapter scrubber & remaining time estimate, swipe/tap-zone/keyboard/wheel navigation, 1-column mobile & optional 2-column desktop spread, paginated vs. scroll toggle, hierarchical TOC drawer, and full-text in-book search panel.
- [x] **[Task 22B.3: Reading Themes, Typography Panel & Lightweight CFI Bookmarks](task-22b.3-reader-typography-themes-and-simple-bookmarks.md)** — Build live Reading Appearance popover (`Follow App`, `Day Paper`, `Warm Sepia`, `Editorial Night`, `Pure OLED`; Serif/Sans/Mono/OpenDyslexic; font size, line height, margins, alignment) synced to `AppPreferencesService`, plus 1-click CFI bookmarks drawer.
- [x] **[Task 22B.4: Exact CFI Resume, Physical-Page Projection & Automatic Reading Session Timer](task-22b.4-automatic-progress-sync-and-reading-session-timer.md)** — Persist CFI + `progressFraction` in real time, project progress onto `Book.currentPage` & status transitions (`pending` $\to$ `reading` $\to$ `completed`), and implement `ReaderSessionTrackerService` (visibility + inactivity pause) to auto-log/merge `ReadingLog` sessions.
- [x] **[Task 22B.5: Multi-Viewport Playwright E2E Suite, `v2.9.0` Bump & Tier 2 Sync](task-22b.5-qa-e2e-regression-and-release-sync.md)** — Add Playwright E2E specs (`375px` mobile + `1280px` desktop) covering opening `/reader/:id`, page turning, TOC jump, search, theme/font persistence, bookmarks, CFI reload resume, and automatic `currentPage` + `ReadingLog` sync; pass `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.9.0`; execute Tier 2 doc sync and merge into `develop`.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Reader appearance settings stay 100% synchronized between `/settings?tab=catalog` and `/reader/:id` via `AppPreferencesService`.
  - Auto-session logging honors both `ebookAutoLogSessions` and `trackReadingTime` (when `trackReadingTime` is off, `timeSpentMinutes` is omitted/`0` while `pagesRead` still syncs cleanly).
  - Zero external network calls (100% `offlineMode` compliant).
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; UI/routing tasks and Task 22B.5 must pass `npm run test:e2e`.
