# Phase 24A: Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books

- **Status:** Ready for Implementation (Design aligned — 6 atomic tasks defined)
- **Planned Branch:** `feat/phase-24a-core-fixes-stats-depth-and-multiformat`
- **Primary Goal:** Resolve high-priority tracking, reader, responsive layout, and analytics accuracy bugs; deepen `/stats` interactive drill-downs and book/saga navigation shortcuts; and evolve book ownership from a single format to multi-format support (e.g., Physical + eBook + Audiobook simultaneously).

---

## Locked Design Decisions

1. **Hall of Fame Scope & Ties (`/stats`):** Restrict Hall of Fame records (`longestBook`, `oldestPublicationBook`, `highestRatedBook`, etc.) to `completed` books by default, with an optional `Completed` / `All library` segmented toggle in the widget header. Display tied records via a clickable `+N tied` badge that opens the drill-down modal listing all tied books.
2. **Multi-Format Ownership (`formats[]`):** Support simultaneous multi-format selection (Physical, eBook, Audiobook, etc.) with backward-compatible legacy `format` migration. Count each owned format in `/stats` Format Distribution, and automatically include `ebook` when attaching a local eBook file.
3. **eBook ↔ Physical Page Sync (`/reader/:id`):** Always preserve configured physical `Book.totalPages` as the page ceiling, project `ebook.progressFraction` proportionally onto `Book.currentPage` (`0..totalPages`), and display both exact eBook `%` and projected physical page (`currentPage / totalPages`) in the Reader HUD and Book Detail.
4. **Analytics Deep Drill-Downs & Shortcuts (`/stats`):** Enrich `AnalyticsDrilldownModal` with contextual per-book metrics (e.g., exact pages read per book on a selected Heatmap day, reading time, rating, estimated badge) and add direct click-through shortcuts to Book Detail and Saga Detail across all `/stats` widgets and drill-down rows.

---

## Atomic Task Breakdown

- [x] **[Task 24A.1: Dashboard Annual Pages Hybrid Fix & Tablet Theme Toggle Overflow Fix](task-24a.1-dashboard-annual-pages-and-tablet-theme-toggle-fix.md)** — Unify Dashboard (`/`) and `/stats` annual hybrid pages & completed books under one SSOT helper, and fix Light/Dark theme toggle overflow at `768px–1024px` across all 4 dock edges.
- [ ] **[Task 24A.2: eBook ↔ Physical Book Page Synchronization & Dual-Progress HUD](task-24a.2-ebook-physical-page-sync-and-dual-hud.md)** — Preserve physical `Book.totalPages`, guarantee proportional clamped projection from `ebook.progressFraction` to `Book.currentPage` and session logs, and show dual progress (`%` + projected physical page) in Reader HUD & Book Detail.
- [ ] **[Task 24A.3: Multi-Format Book Ownership (`formats[]`), UI, Analytics & Portability](task-24a.3-multi-format-book-ownership-model-ui-and-portability.md)** — Extend `Book` & Zod schemas with `formats[]`, add multi-select format pills, auto-add `ebook` on file attachment, update `/books` filters & `/stats` Format Distribution, and guarantee JSON/CSV/`.ZIP` round-trip parity.
- [ ] **[Task 24A.4: Analytics Accuracy Audit, Hall of Fame Scope Toggle & Tie Handling (`/stats`)](task-24a.4-analytics-accuracy-audit-records-scope-and-ties.md)** — Scope Hall of Fame to `completed` by default (+ `Completed / All library` toggle), add clickable `+N tied` badges, fix `topRatedBooks` omissions, and audit all `/stats` calculation utilities.
- [ ] **[Task 24A.5: Enriched `/stats` Drill-Down Metrics & Direct Book/Saga Shortcuts](task-24a.5-analytics-deep-drilldowns-and-book-saga-shortcuts.md)** — Add per-book contextual metrics (pages read per book on a Heatmap day, time, estimated pill) to `AnalyticsDrilldownModal` and wire direct Book Detail & Saga Detail links across all `/stats` widgets and rows.
- [ ] **[Task 24A.6: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync](task-24a.6-e2e-regressions-verification-and-tier2-release-sync.md)** — Add Playwright E2E regression tests (tablet theme toggle, annual parity, multi-format, Hall of Fame ties/scope, enriched Heatmap drill-down & shortcuts), pass `verify:quiet` + `test:e2e`, bump semantic version, sync Tier-2 docs, and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Evaluate whether any new visual indicator needs `/settings` governance; every new pill, segmented toggle, badge, and modal transition MUST honor `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 24A.6 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Neon (Medium):** Tasks 24A.1, 24A.2, 24A.4
  - **Gemini 4 Hydrogen (Medium):** Tasks 24A.3, 24A.5
  - **Gemini 4 Neon (High):** Task 24A.6 (E2E suite + Tier-2 sync)
