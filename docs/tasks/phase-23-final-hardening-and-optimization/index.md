# Phase 23: Final Hardening, DevTools Remediation, Bundle Optimization & ZIP Security

- **Status:** Planned (Pre-Audit Backlog — Pending Deep Codebase Scan & `/grill-me`)
- **Primary Goal:** Perform a comprehensive stabilization, optimization, and hardening sweep across the entire codebase after completing Phases 19–22 (aligned with `.agents/skills/periodic-project-hardening/SKILL.md`), resolving browser DevTools warnings, reducing initial bundle size, enforcing ZIP decompression safety bounds, and upgrading hardening documentation.

---

## Captured Scope & Objectives

1. **Browser DevTools Warnings & Console Issue Remediation:**
   - Catalog and resolve all warnings, deprecations, and runtime notices reported in browser DevTools across routes and viewports (exact list to be provided and audited during Phase 23 scoping).
2. **Initial Bundle Size Reduction & Angular Budget Alignment:**
   - Audit the initial production bundle against the raw budget in `angular.json`.
   - Defer non-critical startup services, icons, or shared chunks via `@defer` / lazy boundaries and calibrate `angular.json` budgets so `ng build --configuration production` completes with zero warnings.
3. **ZIP Decompression Safety Bounds (`zip-archive.utils.ts`):**
   - Enforce explicit per-entry and total uncompressed byte ceilings inside `inflateRawBytes()` (`src/app/features/settings/utils/zip-archive.utils.ts`) to protect client memory against malformed or zip-bomb archives.
   - Add dedicated unit and regression tests verifying oversized compressed streams abort cleanly with a typed error.
4. **Deep 8-Pillar Codebase Optimization & Hardening:**
   - Full audit of Angular 22+ Signals/OnPush reactivity, IndexedDB batch performance & orphan cleanup, PWA/offline resilience, WCAG 2.1 AA accessibility, i18n parity (`es`/`en`), dead-code/duplication cleanup, and test coverage gaps.
   - Enhance existing hardening documentation and protocols with newly discovered checklists and best practices.
5. **Accumulated Polish & Deferred Reader Items (To Evaluate):**
   - Triage any minor UX/visual polish accumulated across Phases 20–22 and decide whether deferred reader extensions (e.g., optional `.PDF` support or native `Web Speech API` TTS) belong here or in a separate milestone.

---

## Next Steps Before Implementation

- Collect user's browser DevTools warnings/notes.
- Run a deep full-codebase audit using `.agents/skills/periodic-project-hardening/SKILL.md`.
- Run `/grill-me` to finalize atomic `task-23.Y-*.md` specifications.
