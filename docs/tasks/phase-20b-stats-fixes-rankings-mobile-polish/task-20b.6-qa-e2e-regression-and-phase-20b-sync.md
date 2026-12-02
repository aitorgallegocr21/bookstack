# Task 20B.6: Full QA Gate, Mobile & Analytics E2E Regression Suite, `v2.6.1` Bump & Tier 2 Docs Sync

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P1 (Release & Regression Gate)
- **Status:** Completed

---

## 1. Objective

Verify all Phase 20B fixes and features end-to-end across desktop and mobile viewports, bump the semantic version to `2.6.1`, and execute the Tier 2 Per-Phase documentation sync (`AGENTS.md` Rules 3, 4, 5, 6, and 10).

---

## 2. Target Files & Line Pointers

- `tests/e2e/overflow.spec.ts` (mobile zero-overflow across all 6 routes + dock + `/books` card action bars)
- `tests/e2e/analytics-flow.spec.ts` (heatmap colors + inferred "Estimated" badge, backlog ETA rounding, Reading Card preview modal with style switcher & PNG export, Top 10 expand/collapse rankings + Completed/All toggle, direct book detail modal from drilldown & records)
- `package.json` & `package-lock.json` (`2.6.0` → `2.6.1`)
- `docs/tasks/phase-20b-stats-fixes-rankings-mobile-polish/index.md` (`Status: Completed`, all checkboxes `[x]`)
- `docs/TASKS.md` (move Phase 20B to `Completed Phases`)
- `CONTEXT.md` (register new `hybrid-distribution.utils.ts`, `reading-card-preview-modal`, and `top-books-ranking-widget`)
- `docs/DESIGN_SYSTEM.md` (document mobile overflow containment & reading card contrast tokens if updated)
- `README.md` & `README.es.md` (sync `v2.6.1` highlights)

---

## 3. Verification Checklist

1. Run `npm run verify:quiet` — zero TypeScript, ESLint, Prettier, Vitest, or production build errors.
2. Run `npm run test:e2e` — 100% Playwright E2E pass across desktop and mobile viewports.
3. Bump semantic version via `npm version patch --no-git-tag-version` (`2.6.1`).
4. Complete Tier 2 documentation sync and verify clean `git status` & branch hygiene (`AGENTS.md` Rule 5).
5. Commit with Conventional Commits (`chore(analytics): complete Phase 20B fixes, rankings, mobile hardening, v2.6.1 bump & Tier 2 docs sync`).
