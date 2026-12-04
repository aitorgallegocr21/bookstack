# BookStack Product & Architecture Roadmap (Phases 22–23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **upcoming phases only**. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md) and `docs/tasks/phase-XX-*/`.
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P22A["Phase 22A: eBook Storage, Metadata & .ZIP Portability"] --> P22B["Phase 22B: Integrated eBook Reader (/reader/:id)"]
  P22B --> P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Why eBook Storage, Metadata & Portability First (`Phase 22A`):** Establishes the isolated IndexedDB `ebookFiles` binary store (`1:1` per book), lazy-loaded `foliate-js` multi-format metadata/cover extraction, physical page-count preservation rules, `/settings` quota controls, and `.ZIP` export/import parity (both full backups and structured `<Author>/<Saga>/<Book>` archives) before building the interactive reader UI.
2. **Why the Integrated eBook Reader Second (`Phase 22B`):** Builds the distraction-free lazy-loaded `/reader/:id` viewport on top of `Phase 22A` binaries and preferences, syncing reading progress (`CFI` + projected `Book.currentPage`) and active reading sessions (`ReadingLog`) directly into `/stats`.
3. **Why Final Hardening & Ongoing Backlog Last (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside deferred reader extensions and polish items.

---

## 2. Detailed Phase Specifications

### Phase 22 (Long-Term Milestone): Integrated eBook Reader (`/reader/:id`) & Binary Metadata Engine (Split into 22A & 22B)

- **Status:** Planned & Documented ([`Phase 22A`](tasks/phase-22a-ebook-storage-metadata-and-portability/index.md) & [`Phase 22B`](tasks/phase-22b-integrated-ebook-reader/index.md))
- **Primary Goal:** Allow users to attach 1 eBook file per book (`.EPUB`, `.MOBI`, `.AZW3`/`KF8`, `.FB2`, `.CBZ` via lazy-loaded `foliate-js`), inspect and selectively merge embedded metadata while preserving physical edition page counts, export both full backups with eBooks and a clean Author/Saga structured eBook `.ZIP` archive, and read directly inside a distraction-free `/reader/:id` view with automatic progress and reading session synchronization.
- **Explicit Scope Boundaries (Deferred to Future Backlog):**
  - `.PDF` rendering (`pdfjs-dist`) and text **highlights / inline annotations** are intentionally deferred so Phase 22 focuses on delivering a rock-solid, fast, multi-format `foliate-js` core experience first.
  - Strict **1:1 Book ↔ eBook file** relationship (attach, replace, or delete binary without losing book metadata or history).
- **Phase 22A — Storage, Multi-Format Metadata, Settings & `.ZIP` Portability (`v2.8.0`):**
  1. **Isolated IndexedDB Binary Storage (`ebookFiles` ObjectStore):** Store uploaded eBook binaries (`Blob`) keyed 1:1 by `bookId` in a dedicated store, keeping the primary `books` store lightweight.
  2. **100% Client-Side Multi-Format Metadata & Cover Extractor (`foliate-js`):** Lazy-load `foliate-js` to inspect `.epub`, `.mobi`, `.azw3`, `.fb2`, and `.cbz` files natively in the browser, extract metadata/cover/TOC/estimated virtual pages, and detect DRM-protected files gracefully.
  3. **Smart Metadata Diff & Physical Page Count Protection:** Provide a selectable field-by-field comparison modal when attaching an eBook to an existing book (preserving physical `totalPages` and existing fields by default) and an explicit page-count choice when creating a book from an eBook first (eBook estimate, manual physical pages, or 5-source metadata lookup).
  4. **eBook Settings & Storage Quota Manager (`/settings`):** Expose merge policy (`ask` / `fill-empty` / `never`), physical-page preservation toggle, auto-session logging toggle, default reader typography/theme settings, and a per-book eBook binary size inspector with _"Delete eBook file only"_ actions.
  5. **Full `.ZIP` Backup Parity + Structured Author/Saga eBook `.ZIP` Export:** Add an optional _"Include attached eBook files"_ toggle to full `.ZIP` backups (merge/overwrite + AES-GCM compatible) AND introduce a dedicated **Structured eBook Library `.ZIP` Export** organizing only eBook files cleanly from root as `<Author>/<Saga>/01 - <Title>.<ext>` and `<Author>/<Standalone Title>.<ext>`.
- **Phase 22B — Integrated eBook Reader (`/reader/:id`) & Automatic Session Tracking (`v2.9.0`):**
  1. **Distraction-Free Lazy-Loaded Reader (`/reader/:id`):** Dedicated route hiding the main navigation shell for full `100dvh` reading, powered by `foliate-js` with paginated (1- or 2-column) and continuous scroll modes, mobile swipe/tap zones, keyboard shortcuts, and `reducedMotion` compliance.
  2. **Auto-Hiding HUD, Interactive TOC, Full-Text Search & Simple Bookmarks:** Collapsible top/bottom bars with chapter scrubber, hierarchical TOC drawer, full-text in-book search with snippets, and lightweight CFI bookmarks.
  3. **Dedicated Reading Themes & Typography Controls:** 5 themes (`Follow App`, `Day Paper`, `Warm Sepia`, `Editorial Night`, `Pure OLED`), font families (`Editorial Serif`, `Clean Sans`, `Mono`, `OpenDyslexic`), font size, line height, margins, and alignment synced with `AppPreferencesService`.
  4. **Bidirectional Progress Projection & Automatic `ReadingLog` Timer:** Persist exact CFI + `progressFraction`, project `%` cleanly onto `Book.currentPage` (honoring physical `totalPages`), and automatically track active reading time (pausing on tab hide/inactivity) to log/merge `ReadingLog` sessions feeding `/stats`.

---

### Phase 23 (Final Hardening & Ongoing Backlog): Bundle Budget Optimization, ZIP Security Bounds & Accumulated Polish

- **Status:** Living Hardening Backlog (Append incremental ideas discovered along the way)
- **Primary Goal:** Consolidate non-blocking performance, security, and DX/UX refinements accumulated across Phases 19–22 into a final stabilization and hardening pass (aligned with `.agents/skills/periodic-project-hardening/SKILL.md`).
- **Core Deliverables:**
  1. **Initial Bundle Size Reduction & Angular Budget Alignment:**
     - Audit the initial production bundle (`~1.22 MB` raw / `214 kB` transfer as of `v2.5.1`, which triggers a non-blocking warning against the `1.10 MB` raw budget in `angular.json`).
     - Evaluate lazy-loading heavy non-critical startup modules (e.g., deferring secondary services/icons or trimming shared chunk imports) and recalibrate `angular.json` budgets so `ng build --configuration production` finishes with zero warnings.
  2. **ZIP Decompression Safety Bounds (`zip-archive.utils.ts`):**
     - Enforce explicit per-entry and total uncompressed byte ceilings inside `inflateRawBytes()` (`src/app/features/settings/utils/zip-archive.utils.ts`) to guard client-side memory against malformed or excessively compressed `.ZIP` archives.
     - Add dedicated unit/regression tests verifying oversized compressed streams abort cleanly with a typed error.
  3. **Accumulated Polish & Deferred Reader Enhancements (Rolling):**
     - Dedicated slot to capture additional micro-improvements, accessibility refinements, performance tweaks, and security checks surfaced during Phases 20–22, as well as deferred Phase 22 reader extensions (optional `.PDF` reader via local `pdfjs-dist` worker, text highlights & inline notes with Markdown quote export, and native `Web Speech API` TTS).
