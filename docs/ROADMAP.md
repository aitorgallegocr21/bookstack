# BookStack Product & Architecture Roadmap (Phases 25–29)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing draft-concept phases (`Phase 26`, `Phase 28`, `Phase 29`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P25A["Phase 25A: Metadata, Synopsis & Dashboard Shortcut"] --> P25B["Phase 25B: Annotations, Recall Widget & Quote Cards"]
  P25B --> P26["Phase 26: Reading Companion (Entity Graph)"]
  P26 --> P27["Phase 27: Import, Rereads, Bulk Edit, Shelves & Lending"]
  P27 --> P28["Phase 28: Local Folder Sync (File System Access)"]
  P28 --> P29["Phase 29: Reading Gamification (XP & Levels)"]
```

---

## 2. Upcoming Feature Phases (Phases 25–29)

### [Phase 25A: Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut](tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md)

- **Status:** Planned (Atomic Tasks Documented)
- **Summary:** Dedicated `Book.synopsis` field separated from personal notes (with eBook extractor & JSON/CSV/`.ZIP` portability), smarter book metadata matching + language affinity + synopsis extraction, Local-First external Saga/Series metadata lookup in `/series`, and direct one-click Dashboard (`/`) "Currently Reading" shortcut opening `BookDetailModal` inline.

### [Phase 25B: Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards](tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md)

- **Status:** Planned (Atomic Tasks Documented)
- **Summary:** Dedicated IndexedDB v7 `readingAnnotations` store unifying reading notes, quotes, and bookmarks with automatic `ebook.bookmarks` migration, bidirectional `/reader/:id` ↔ `BookDetailModal` sync, full backup/cascade/data-health parity, inline Dashboard Random Quote/Note Recall Bento widget governed via `/settings`, and 100% local Canvas PNG Quote Card export (4 editorial styles × 3 aspect ratios `1:1` / `4:5` / `9:16`).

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
