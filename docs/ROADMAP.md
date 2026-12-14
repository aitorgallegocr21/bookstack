# BookStack Product & Architecture Roadmap (Phases 24–29)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing draft-concept phases (`Phase 24A`, `Phase 24B`, `Phase 25`, `Phase 26`, `Phase 28`, `Phase 29`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P24A["Phase 24A: Core Fixes, Reader Sync, Stats Depth & Multi-Format"] --> P24B["Phase 24B: Visual README & OSS Issues/Contributing"]
  P24B --> P25["Phase 25: Metadata, Synopsis, Notes & Quote Cards"]
  P25 --> P26["Phase 26: Reading Companion (Entity Graph)"]
  P26 --> P27["Phase 27: Import, Rereads, Bulk Edit, Shelves & Lending"]
  P27 --> P28["Phase 28: Local Folder Sync (File System Access)"]
  P28 --> P29["Phase 29: Reading Gamification (XP & Levels)"]
```

---

## 2. Upcoming Feature Phases (Phases 24–29)

### [Phase 24A: Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books](tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md)

- **Status:** Planned (Pending `/grill-me`)
- **Planned Branch:** `feat/phase-24a-core-fixes-stats-depth-and-multiformat`
- **Summary:** Fix Dashboard annual pages hybrid calculation, fix eBook reader progress synchronization against physical `totalPages`, fix tablet/medium viewport theme-toggle overflow, introduce multi-format book ownership (Physical + eBook + Audiobook simultaneously), audit and fix `/stats` accuracy bugs (`longestBook` unread exclusion, `highestRatedBook` ties, `topRatedBooks` omissions), and add deeper expandable drill-downs (e.g., per-book pages per day in Daily Activity) plus direct book/saga shortcuts across `/stats`.

### [Phase 24B: Visual README Showcase & Open-Source Contributions / Issues System](tasks/phase-24/phase-24b-readme-showcase-and-oss-governance/index.md)

- **Status:** Planned (Pending `/grill-me`)
- **Planned Branch:** `docs/phase-24b-readme-showcase-and-oss-governance`
- **Summary:** Visual-first redesign of `README.md` and `README.es.md` (less dense text, prominent Live Demo link, curated light/dark/mobile screenshots) paired with a complete GitHub Open-Source workflow (validated YAML Issue Forms, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, refined PR template, and label taxonomy).

### [Phase 25: Smart Book & Saga Metadata, Dedicated Synopsis, Unified Notes/Quotes & Quote Cards](tasks/phase-25-metadata-synopsis-notes-and-quote-cards/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Smarter book metadata matching + new external saga metadata lookup, dedicated `Book.synopsis` field separated from personal notes, unified reading notes/quotes/bookmarks, direct "Currently Reading" Dashboard shortcut to Book Detail, Home random quote/note recall widget, and local Canvas PNG Quote Card export.

### [Phase 26: Reading Companion — Character, Place & Entity Relationship Graph](tasks/phase-26-reading-companion-entity-graph/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Interactive **"Reading Companion"** (_Compañero_ in Spanish)—inspired by the open-source Android reader **Liseur**—mapping relationships between characters, places, and key proper nouns per book/saga with spoiler-safe progress filtering and Local-First portability.

### [Phase 27: Power-User Library Management — Goodreads/StoryGraph Import, Reread History, Bulk Edit, Custom Shelves & Lending Tracker](tasks/phase-27-power-library-import-rereads-shelves-lending/index.md)

- **Status:** Planned (Atomic Tasks Documented)
- **Summary:** 1-click Goodreads, StoryGraph & Calibre CSV import presets, multi-read `readHistory` preserving original completion dates with full analytics support, `/books` multi-select bulk edit mode, free-form custom shelves, and a physical book lending tracker with 1-click return and `.ZIP`/JSON portability.

### [Phase 28: Local Folder Auto-Backup Sync (File System Access API)](tasks/phase-28-local-folder-sync/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Zero-cloud, 100% Local-First 1-click or periodic `.ZIP` backup synchronization directly into a user-selected local folder (e.g., Dropbox/Nextcloud/Syncthing/Google Drive Desktop) via `window.showDirectoryPicker()`, with graceful download fallback on unsupported browsers.

### [Phase 29: Reading Gamification — XP, Levels, Literary Ranks & Milestones](tasks/phase-29-reading-gamification-xp-and-levels/index.md)

- **Status:** Future Roadmap Concept (Deferred to Final Phase)
- **Summary:** Opt-in, data-derived reading progression system (XP, levels, literary ranks, and milestones) rewarding real reading habits without punitive mechanics, governed via `/settings` and `reducedMotion`.
