# Pawlum Product & Architecture Roadmap (Phases 26–31)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming Open-Source Local-First web phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing draft-concept phases (`Phase 26`, `Phase 28`, `Phase 29`, `Phase 30`, `Phase 31`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P26["Phase 26: Web Polish, eBook UX, Metadata Sync & Perf"] --> P27["Phase 27: Import, Rereads, Bulk Edit, Shelves & Lending"]
  P27 --> P28["Phase 28: UI Evolution, 3-Tab Metadata & eReader Import"]
  P28 --> P29["Phase 29: Local Folder Sync (File System Access)"]
  P29 --> P30["Phase 30: Reading Companion (Local Entity Graph)"]
  P30 --> P31["Phase 31: Reading Gamification (Opt-in Local XP)"]
```

---

## 2. Upcoming Feature Phases (Phases 26–31)

### [Phase 26: Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance](tasks/phase-26-web-polish-ebook-metadata-perf/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Mobile-first eBook attachment card redesign in `BookDetailModal`, comfortable in-reader text selection for Quotes/Notes/Bookmarks, full `synopsis` & `genre` backfill in `CoverEnrichmentService` with Open Library work-description fallback + Settings missing-fields audit & legacy notes helper, opt-in periodic metadata auto-sync preference in `/settings`, and Book Detail GPU/CPU hardware spike resolution.

### [Phase 27: Power-User Library Management — Goodreads/StoryGraph Import, Reread History, Bulk Edit, Custom Shelves & Lending Tracker](tasks/phase-27-power-library-import-rereads-shelves-lending/index.md)

- **Status:** Planned (Atomic Tasks Documented)
- **Summary:** 1-click Goodreads, StoryGraph & Calibre CSV import presets, multi-read `readHistory` preserving original completion dates with full analytics support, `/books` multi-select bulk edit mode, free-form custom shelves, and a physical book lending tracker with 1-click return and `.ZIP`/JSON portability.

### [Phase 28: UI Evolution, 3-Tab Metadata Sheet, Ownership Spending & Local eReader Import](tasks/phase-28-ui-evolution-metadata-sheet-ereader-import/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Refined modern minimalist Light/Dark/AMOLED identity, structured 3-tab book metadata sheet (_About / Publishing / Advanced_), book ownership & spending analytics, and 100% local KOReader/Kobo progress & highlights import.

### [Phase 29: Local Folder Auto-Backup Sync (File System Access API)](tasks/phase-29-local-folder-sync/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Zero-cloud, 100% Local-First 1-click or periodic `.ZIP` backup synchronization directly into a user-selected local folder (e.g., Dropbox/Nextcloud/Syncthing/Google Drive Desktop) via `window.showDirectoryPicker()`, with graceful download fallback on unsupported browsers.

### [Phase 30: Reading Companion — Character, Place & Entity Relationship Graph](tasks/phase-30-reading-companion-entity-graph/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Interactive Local-First **"Reading Companion"** mapping relationships between characters, places, and key proper nouns per book/saga with spoiler-safe progress filtering and `.ZIP` portability.

### [Phase 31: Reading Gamification — XP, Levels, Literary Ranks & Milestones](tasks/phase-31-reading-gamification-xp-and-levels/index.md)

- **Status:** Future Roadmap Concept (Deferred)
- **Summary:** Opt-in, data-derived reading progression system (XP, levels, literary ranks, and milestones) rewarding real reading habits without punitive mechanics, governed via `/settings` and `reducedMotion`.
