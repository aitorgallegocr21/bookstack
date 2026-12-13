# BookStack Product & Architecture Roadmap (Phases 23B–28)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing draft-concept phases (`Phase 24`, `Phase 25`, `Phase 26`, `Phase 28`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P23B["Phase 23B: rAF Budget, CSP & Anti-FOUC"] --> P23C["Phase 23C: IDB v5 Covers, Tab Sync & Integrity"]
  P23C --> P23D["Phase 23D: Native PWA, A11y, Shortcuts & Undo"]
  P23D --> P24["Phase 24: Metadata, Synopsis, Notes & Quote Cards"]
  P24 --> P25["Phase 25: Reading Gamification (XP & Levels)"]
  P25 --> P26["Phase 26: Reading Companion (Entity Graph)"]
  P26 --> P27["Phase 27: Import, Rereads, Bulk Edit, Shelves & Lending"]
  P27 --> P28["Phase 28: Local Folder Sync (File System Access)"]
```

---

## 2. Upcoming Platform & Hardening Subphases (Phase 23B–23D)

### [Phase 23B: DevTools Frame-Budget, Search Debounce, Strict CSP & Anti-FOUC (`v2.10.1`)](tasks/phase-23/phase-23b-devtools-raf-frame-budget-and-dev-ergonomics/index.md)

- **Status:** Planned (Ready to Execute)
- **Summary:** Progressive 36-card catalog windowing (`IntersectionObserver`) and `120ms` omni-search debounce, post-paint `CoverColorService` yield, strict `script-src` CSP without `'unsafe-inline'`, static pre-paint `theme-init.js` eliminating dark-mode/accent FOUC, and `npm run dev:no-hmr` for local `@defer` profiling.

### [Phase 23C: Storage v5 `bookCovers` Blob Offloading, Multi-Tab Sync, Backup Integrity & Data Health (`v2.11.0`)](tasks/phase-23/phase-23c-storage-v5-multitab-sync-and-integrity/index.md)

- **Status:** Planned (Ready to Execute)
- **Summary:** IndexedDB v5 `bookCovers` `Blob` store + lazy `ObjectURL` hydration slashing startup RAM, real-time cross-tab sync via `BroadcastChannel`, `pagehide`/`beforeunload` reader-flush and dirty-form guards, backup passphrase strength meter, SHA-256 `.ZIP` integrity manifests, and orphan binary asset cleanup in `DataHealthService`.

### [Phase 23D: Native-Grade PWA, Dynamic Route Titles, WCAG Skip-Link, Connectivity Indicator, Shortcuts & Undo (`v2.12.0`)](tasks/phase-23/phase-23d-pwa-a11y-shortcuts-and-undo/index.md)

- **Status:** Planned (Ready to Execute)
- **Summary:** `SwUpdate` new-version toast, in-app `beforeinstallprompt` install button, manifest launcher `shortcuts` and `.epub`/`.cbz` `file_handlers`, locale-aware `TitleStrategy` route/book `<title>`, WCAG `Skip to main content` link, passive online/offline connectivity indicator, global keyboard shortcuts + `@defer` `Ctrl/Cmd+K` Command Palette, and 5-second delete Undo toast.

---

## 3. Upcoming Feature Phases (Phases 24–28)

### [Phase 24: Smart Book & Saga Metadata, Dedicated Synopsis, Unified Notes/Quotes & Quote Cards](tasks/phase-24-metadata-synopsis-notes-and-quote-cards/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Smarter book metadata matching + new external saga metadata lookup, dedicated `Book.synopsis` field separated from personal notes, unified reading notes/quotes/bookmarks, direct "Currently Reading" Dashboard shortcut to Book Detail, Home random quote/note recall widget, and local Canvas PNG Quote Card export.

### [Phase 25: Reading Gamification — XP, Levels, Literary Ranks & Milestones](tasks/phase-25-reading-gamification-xp-and-levels/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Opt-in, data-derived reading progression system (XP, levels, literary ranks, and milestones) rewarding real reading habits without punitive mechanics, governed via `/settings` and `reducedMotion`.

### [Phase 26: Reading Companion — Character, Place & Entity Relationship Graph](tasks/phase-26-reading-companion-entity-graph/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Interactive **"Reading Companion"** (_Compañero_ in Spanish)—inspired by the open-source Android reader **Liseur**—mapping relationships between characters, places, and key proper nouns per book/saga with spoiler-safe progress filtering and Local-First portability.

### [Phase 27: Power-User Library Management — Goodreads/StoryGraph Import, Reread History, Bulk Edit, Custom Shelves & Lending Tracker](tasks/phase-27-power-library-import-rereads-shelves-lending/index.md)

- **Status:** Planned (Atomic Tasks Documented)
- **Summary:** 1-click Goodreads, StoryGraph & Calibre CSV import presets, multi-read `readHistory` preserving original completion dates with full analytics support, `/books` multi-select bulk edit mode, free-form custom shelves, and a physical book lending tracker with 1-click return and `.ZIP`/JSON portability.

### [Phase 28: Local Folder Auto-Backup Sync (File System Access API)](tasks/phase-28-local-folder-sync/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Zero-cloud, 100% Local-First 1-click or periodic `.ZIP` backup synchronization directly into a user-selected local folder (e.g., Dropbox/Nextcloud/Syncthing/Google Drive Desktop) via `window.showDirectoryPicker()`, with graceful download fallback on unsupported browsers.
