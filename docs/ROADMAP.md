# BookStack Product & Architecture Roadmap (Phase 23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **upcoming phases only**. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md) and `docs/tasks/phase-XX-*/`.
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Final Hardening & Ongoing Backlog (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs (`Phase 22A` `v2.8.0`, `Phase 22B` `v2.9.0`, `Phase 22C` `v2.9.1`, and `Phase 22D` `v2.9.2` completed)—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside deferred reader extensions and polish items.

---

## 2. Detailed Phase Specifications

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
