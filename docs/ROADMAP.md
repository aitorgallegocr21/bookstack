# BookStack Product & Architecture Roadmap (Phases 22C–23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **upcoming phases only**. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md) and `docs/tasks/phase-XX-*/`.
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P22C["Phase 22C: Reader HUD Ergonomics & Mobile Immersion (v2.9.1)"] --> P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Reader HUD Ergonomics & Mobile Immersion (`Phase 22C`, `v2.9.1`):** Targeted UX/bug-fix patch immediately following Phase 22B (`v2.9.0`)—fixing paginated `foliate-js` center-tap coordinate projection on mobile/desktop, adding explicit visual HUD hide/show controls (including a discreet floating corner pill when hidden), preventing text overlap via configurable `autoHideHud` + safe vertical margins, restoring mobile Bookmarks parity, and adding a subtle hairline progress bar + one-time tap-zone hint.
2. **Final Hardening & Ongoing Backlog (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs (`Phase 22A` `v2.8.0` & `Phase 22B` `v2.9.0` completed)—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside deferred reader extensions and polish items.

---

## 2. Detailed Phase Specifications

### Phase 22C (Reader UX Patch): Reader HUD Ergonomics, Tap-Zone Coordinate Fix & Mobile Immersion (`v2.9.1`)

- **Status:** Planned & Specified ([`docs/tasks/phase-22c-reader-hud-ergonomics-and-mobile-immersion/index.md`](tasks/phase-22c-reader-hud-ergonomics-and-mobile-immersion/index.md))
- **Primary Goal:** Make `/reader/:id` genuinely distraction-free and ergonomic on both mobile and desktop by fixing paginated `foliate-js` center-tap detection, introducing explicit visual HUD hide/show buttons, eliminating HUD overlap over book text, and closing mobile toolbar gaps.
- **Core Deliverables:**
  1. **Viewport-Normalized Tap Zones & Swipe Guard:** Project `iframe` clicks via `frameElement.getBoundingClientRect()` relative to `viewportHost` (`30%` Prev / `40%` Center Menu / `30%` Next in paginated/fixed mode; `100%` toggle HUD in scrolled mode), plus outer-margin host fallback and post-swipe synthetic click debounce.
  2. **Visual HUD Controls & Mobile Parity:** Explicit 1-tap Hide HUD button in the top bar, discreet semi-transparent floating Show HUD corner pill when hidden (`>= 44x44px`, safe-area aware), 1-tap Focus/Fullscreen parity, and visible Bookmarks button on `< 640px` mobile with zero horizontal overflow down to `320px`.
  3. **Auto-Hide HUD, Safe Vertical Margins & Immersion Polish:** Configurable `autoHideHud` preference (default `true`) synced across `AppPreferencesService`, Zod schema, `/settings?tab=catalog`, and `ReaderAppearancePanelComponent`; safe minimum vertical book margins; `2px` bottom hairline progress bar + subtle `%` chip when HUD is hidden; and a one-time tap-zone onboarding hint persisted in `localStorage`.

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
