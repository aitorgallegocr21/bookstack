# BookStack Product & Architecture Roadmap (Phases 22–23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **upcoming phases only**. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md) and `docs/tasks/phase-XX-*/`.
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P22B["Phase 22B: Integrated eBook Reader (/reader/:id)"] --> P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Integrated eBook Reader (`Phase 22B` — `v3.0.0`):** Builds the distraction-free lazy-loaded `/reader/:id` viewport on top of `Phase 22A` (`v2.8.0`, completed) binaries and preferences, syncing reading progress (`CFI` + projected `Book.currentPage`) and active reading sessions (`ReadingLog`) directly into `/stats`.
2. **Final Hardening & Ongoing Backlog (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside deferred reader extensions and polish items.

---

## 2. Detailed Phase Specifications

### Phase 22B (Major Milestone `v3.0.0`): Integrated eBook Reader (`/reader/:id`) & Automatic Session Tracking

- **Status:** Planned & Documented ([`Phase 22B`](tasks/phase-22b-integrated-ebook-reader/index.md))
- **Primary Goal:** Build a distraction-free `/reader/:id` viewport on top of the Phase 22A `ebookFiles` binary store (`v2.8.0`, completed), with automatic progress projection and reading session synchronization.
- **Explicit Scope Boundaries (Deferred to Future Backlog):**
  - `.PDF` rendering (`pdfjs-dist`) and text **highlights / inline annotations** are intentionally deferred so Phase 22B focuses on delivering a rock-solid, fast, multi-format `foliate-js` core experience first.
  - Strict **1:1 Book ↔ eBook file** relationship (attach, replace, or delete binary without losing book metadata or history).
- **Phase 22B — Integrated eBook Reader (`/reader/:id`) & Automatic Session Tracking (`v3.0.0`):**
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
