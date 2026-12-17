# Pawlum Product & Architecture Roadmap (Phases 27–31)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming Open-Source Local-First web phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing draft-concept phases (`Phase 28`, `Phase 29`, `Phase 30`, `Phase 31`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P27B["Phase 27B: Rereads, Bulk Edit, Shelves & Lending"] --> P27C["Phase 27C: Editorial Spatial UI & Custom Select"]
  P27C --> P28["Phase 28: UI Evolution, 3-Tab Metadata & eReader Import"]
  P28 --> P29["Phase 29: Local Folder Sync (File System Access)"]
  P29 --> P30["Phase 30: Reading Companion (Local Entity Graph)"]
  P30 --> P31["Phase 31: Reading Gamification (Opt-in Local XP)"]
```

---

## 2. Upcoming Feature Phases (Phases 27B–31)

### [Phase 27B: Power-User Library Management — Reread History, Bulk Edit, Custom Shelves & Lending Tracker (`v3.2.0`)](tasks/phase-27/phase-27b-rereads-bulk-edit-shelves-and-lending/index.md)

- **Status:** Completed on feature branch — Target release: **`v3.2.0`** (ships together with Phase 27A & Phase 27C)
- **Summary:** Multi-read `readHistory` preserving original completion dates with full analytics support, `/books` multi-select bulk edit mode with ACID batching, free-form custom shelves, and a physical book lending tracker with 1-click return and full `.ZIP`/JSON/CSV portability.

### [Phase 27C: Editorial Spatial UI Overhaul, Settings & Analytics Polish & Custom Styled Select (`v3.2.0`)](tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md)

- **Status:** Planned — Target release: **`v3.2.0`** (ships together with Phase 27A & Phase 27B)
- **Summary:** App-wide theme-aware `<app-ui-select>` replacing OS-native `<select>` dropdowns; `BookDetailModal` mobile horizontal cover+identity hero and wide `max-w-5xl` 2-column desktop layout; `BookCreateModal`/`BookEditModal` wide `max-w-4xl` 2-column desktop forms; `/settings` `max-w-7xl` container with 2-row Portability layout, symmetric toggle iconography, and modern tonal external-platform buttons; and `/stats` unified 4-option segmented period bar + rebalanced header actions.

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
