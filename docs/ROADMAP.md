# BookStack Product & Architecture Roadmap (Phases 22D–23)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision, architectural boundaries, and functional requirements for **upcoming phases only**. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md) and `docs/tasks/phase-XX-*/`.
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `docs/tasks/phase-XX-<name>/task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to incorporate any new details or visual adjustments for that specific phase.

---

## 1. Strategic Sequencing & Architectural Rationale

```mermaid
flowchart LR
  P22D["Phase 22D: Reader CSP blob: Styles & ResizeObserver Loop Fix (v2.9.2)"] --> P23["Phase 23: Final Hardening, Bundle Budget & Ongoing Backlog"]
```

1. **Reader CSP `blob:` Styles & `ResizeObserver` Loop Fix (`Phase 22D`, `v2.9.2`):** Targeted stability patch addressing two runtime console issues observed in `/reader/:id`—allowing `blob:` stylesheets in `src/index.html` CSP so EPUB internal CSS loads cleanly, hardening `EbookReaderViewportComponent.teardownView()` against `foliate-js` `Paginator.destroy()` observer leaks (`paginator.js#L550,L1158`), and filtering the benign `ResizeObserver loop completed with undelivered notifications` `ErrorEvent` in a custom Angular `ErrorHandler` with regression tests.
2. **Final Hardening & Ongoing Backlog (`Phase 23`):** Acts as the living consolidation and stabilization milestone after major feature arcs (`Phase 22A` `v2.8.0`, `Phase 22B` `v2.9.0`, and `Phase 22C` `v2.9.1` completed)—capturing non-blocking performance/security improvements identified during pre-release audits (initial bundle budget tuning, ZIP decompression byte caps) alongside deferred reader extensions and polish items.

---

## 2. Detailed Phase Specifications

### Phase 22D (Quick Runtime Patch): Reader CSP `blob:` Styles & `ResizeObserver` Loop Fix (`v2.9.2`)

- **Status:** Documented & Ready to Implement (Quick Patch on top of `v2.9.1`)
- **Primary Goal:** Eliminate the continuous `ResizeObserver loop completed with undelivered notifications.` error storm triggered by `foliate-js` and unblock EPUB internal `blob:` CSS stylesheets in `/reader/:id`.
- **Root Causes Identified:**
  1. **CSP blocking EPUB stylesheets (`src/index.html#L10`):** `style-src 'self' 'unsafe-inline'` omits `blob:`, causing the browser to block `foliate-js` extracted EPUB `.css` `blob:` URLs inside chapter iframes.
  2. **`foliate-js` synchronous `ResizeObserver` loop & cleanup bug (`node_modules/foliate-js/paginator.js`):**
     - `View` (`#L201,L265,L354-L400`) observes `doc.body` and mutates iframe/container dimensions synchronously inside `expand()`, while `Paginator` (`#L422,L550`) observes `this.#container` and calls `render()` synchronously.
     - `Paginator.destroy()` (`#L1158`) calls `this.#observer.unobserve(this)` instead of `this.#observer.unobserve(this.#container)` / `disconnect()`, and `View.destroy()` (`#L411`) uses `if (this.document) unobserve(...)` instead of `disconnect()`.
     - Angular 22's `provideBrowserGlobalErrorListeners()` (`src/app/app.config.ts#L9`) wraps the resulting `ErrorEvent` (`error === null`) into `ERROR Error: An ErrorEvent with no error occurred...` on every animation frame.
- **Core Deliverables:**
  1. **CSP Fix (`src/index.html`):** Add `blob:` to `style-src` (`style-src 'self' 'unsafe-inline' blob:`) and verify zero CSP violations in Playwright E2E when opening EPUBs with internal CSS.
  2. **Clean Viewport Teardown (`ebook-reader-viewport.ts`):** Harden `teardownView()` so chapter iframes/containers are cleanly detached and `foliate-view` teardown cannot leave observers spinning after leaving `/reader/:id`.
  3. **Targeted `ErrorHandler` Guard (`src/app/core/errors/` + `app.config.ts`):** Provide a custom Angular `ErrorHandler` that ignores only the benign `ResizeObserver loop completed with undelivered notifications` / `ResizeObserver loop limit exceeded` `ErrorEvent` wrappers while forwarding all genuine errors unchanged, backed by unit + Playwright E2E regression tests (zero console errors during and after exiting `/reader/:id`).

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
