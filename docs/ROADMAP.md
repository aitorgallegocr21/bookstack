# Pawlum Product & Architecture Roadmap (Phases 28–35)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming Open-Source Local-First web phases only**. Detailed ideas, open questions, and atomic task specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before implementing planned or draft-concept phases (`Phase 28A–28C`, `Phases 29–35`), run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P28A["Phase 28A: Design Tokens, UI Polish & About"] --> P28B["Phase 28B: Shelves, Goals, Dashboard & Sagas"]
  P28B --> P28C["Phase 28C: Reading Speed, Sharing, Sessions & Cache"]
  P28C --> P29["Phase 29: UI Evolution, 3-Tab Metadata & eReader Import"]
  P29 --> P30["Phase 30: Local Folder Sync (File System Access)"]
  P30 --> P31["Phase 31: Saga Visual Showcase Overhaul"]
  P31 --> P32["Phase 32: Audiobook Engine & Background Player"]
  P32 --> P33["Phase 33: Extended eBook Formats & Local Converter"]
  P33 --> P34["Phase 34: Reading Companion (Local Entity Graph)"]
  P34 --> P35["Phase 35: Reading Gamification (Opt-in Local XP)"]
```

---

## 2. Immediate Pre-Evolution Polish & UX Enhancements (Phase 28)

> **Release Policy:** `v3.3.0` will be released **only** upon completing the entire Phase 28 (`28A` + `28B` + `28C`) along with any intermediate fixes that arise. Completing Phase 28A or 28B individually does not trigger `v3.3.0`.

### [Phase 28A: Global Design Tokens, Select & Filter Polish, Discarded Catalog Parity, Mobile Loan & `/about` Overhaul](tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md)

- **Status:** In Progress (Ready for Implementation — `/grill-me` Completed)
- **Summary:** Global themeable CSS design tokens (spacing, radii, sizes, geometry) + `/settings?tab=catalog` spacing fix, taller viewport-aware `<app-ui-select>` dropdowns fixing mobile bottom clipping, wider symmetric filter modals, including `discarded` books in `/books` `"All"` while keeping them excluded from `/stats`, relocating the mobile `BookDetailModal` loan button to save a row, `/about` author card & OSS quick-access links (`LICENSE`, `CONTRIBUTING.md`, Issues, etc.), and external platform trademark disclaimer.

### [Phase 28B: Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting](tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md)

- **Status:** Planned (Pending `/grill-me`)
- **Summary:** First-class custom shelves browsing & quick filtering in `/books`, universal annual reading goals editing across `/`, `/stats`, and `/settings`, Dashboard cleanup (removing the monthly activity widget), progressive evolving streak flame & motivational messages (`reducedMotion`-compliant), and expanded `/series` sorting (`completed-first`, volumes, title, gaps, pages).

### [Phase 28C: Reading Speed Calibration, Social & Entity Sharing, Full Session History & Smart Caching](tasks/phase-28/phase-28c-reading-speed-sharing-sessions-and-caching/index.md)

- **Status:** Planned (Pending `/grill-me`)
- **Summary:** Interactive Reading Speed Test (WPM) with comprehension mini-quiz powering chapter/book ETAs, upgraded `/stats` Reading Cards + direct Web Share API social sharing, Book & Saga sharing (metadata cards, summaries, optional legal local file share), full browsable Reading Sessions History view, TTL-bounded smart client-side caching for metadata/saga lookups, and customizable keyboard shortcuts in `/settings` allowing power users to remap keybindings across all supported library and reader operations (with conflict detection and defaults reset).

---

## 3. Upcoming Major Feature Phases (Phases 29–35)

### [Phase 29: UI Evolution, 3-Tab Metadata Sheet, Ownership Spending & Local eReader Import](tasks/phase-29-ui-evolution-metadata-sheet-ereader-import/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Refined modern minimalist Light/Dark/AMOLED identity, structured 3-tab book metadata sheet (_About / Publishing / Advanced_), book ownership & spending analytics, and 100% local KOReader/Kobo progress & highlights import.

### [Phase 30: Local Folder Auto-Backup Sync (File System Access API)](tasks/phase-30-local-folder-sync/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Zero-cloud, 100% Local-First 1-click or periodic `.ZIP` backup synchronization directly into a user-selected local folder (e.g., Dropbox/Nextcloud/Syncthing/Google Drive Desktop) via `window.showDirectoryPicker()`, with graceful download fallback on unsupported browsers.

### [Phase 31: Saga Visual Showcase & Detail Modal Overhaul](tasks/phase-31-saga-visual-showcase-overhaul/index.md)

- **Status:** Future Roadmap Concept (Deferred by user)
- **Summary:** Visual redesign of the `/series` gallery page and `SagaDetailModal` elevating cover presentation, chronological volume storytelling, progress clarity, and spatial ergonomics.

### [Phase 32: Audiobook Engine, Smart Background Player & Media Session Controls](tasks/phase-32-audiobook-engine-and-background-player/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Multi-format local audiobook storage (`MP3`, `M4B`, `M4A`, `OGG`, `OPUS`, `WAV`, `FLAC`) in IndexedDB, persistent mini-player & full-screen `/listen/:id` player, lock-screen / OS notification controls via `Media Session API`, sleep timer, automatic session logging, and optional eBook-to-Audiobook progress sync.

### [Phase 33: Extended eBook Formats & Local Client-Side Format Converter](tasks/phase-33-extended-ebook-formats-and-converter/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Expand supported DRM-free eBook formats (`.PDF`, `.TXT`, `.MD`, `.HTML`, `.KF8`/`.AZW`, evaluating `.CBR`) plus a lazy Web Worker client-side format converter for viable format pairs (including reflowable/comic $\to$ `.PDF`).

### [Phase 34: Reading Companion — Character, Place & Entity Relationship Graph](tasks/phase-34-reading-companion-entity-graph/index.md)

- **Status:** Future Roadmap Concept
- **Summary:** Interactive Local-First **"Reading Companion"** mapping relationships between characters, places, and key proper nouns per book/saga with spoiler-safe progress filtering and `.ZIP` portability.

### [Phase 35: Reading Gamification — XP, Levels, Literary Ranks & Milestones](tasks/phase-35-reading-gamification-xp-and-levels/index.md)

- **Status:** Future Roadmap Concept (Deferred)
- **Summary:** Opt-in, data-derived reading progression system (XP, levels, literary ranks, and milestones) rewarding real reading habits without punitive mechanics, governed via `/settings` and `reducedMotion`.

---

## 4. Future Cross-Cutting Enhancements (To Be Specified Later)

- **In-Progress Operation Notifications:** Non-blocking status/progress notifications for long-running operations (such as bulk imports, `.ZIP` backups/restores, or format conversions). Detailed behavior, UX, and architecture will be documented in a later phase.
