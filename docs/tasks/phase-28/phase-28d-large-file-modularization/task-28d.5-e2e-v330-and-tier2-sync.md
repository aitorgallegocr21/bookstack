# Task 28D.5: Phase 28D Playwright E2E, `v3.3.0` Version Bump & Tier-2 Doc Sync

- **Phase:** Phase 28D
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Completed

---

## Objective

Verify the `/stats` Layout Presets Modal and Reading Card polish in Playwright across desktop (`1280px`) and mobile (`375px`), confirm zero logic `.ts` files remain `> 600` lines, pass `npm run verify:quiet` and `npm run test:e2e`, bump the package version to **`3.3.0`**, and complete the Tier-2 documentation sync ready for the `v3.3.0` release.

---

## Target Files

- `tests/e2e/analytics-flow.spec.ts` (update Edit Layout presets assertions to use the new Presets Modal + `375px` zero-overflow check)
- `package.json`, `package-lock.json` (`npm version 3.3.0 --no-git-tag-version`)
- `docs/tasks/phase-28/phase-28d-large-file-modularization/index.md`
- `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `README.md`, `README.es.md`

---

## Requirements

1. **Line-Count Audit:** Confirm `find src/app -name '*.ts' ! -name '*.spec.ts' -exec wc -l {} +` reports zero non-static logic files `> 600` lines (only static `lucide-icons.ts` and i18n dictionaries exempt).
2. **Playwright E2E:** Verify `/stats` Edit Layout opens the Presets Modal, displays all 3 template cards with descriptions & widget counts, applies presets cleanly, updates custom badge, and maintains zero horizontal overflow at `320px` / `375px` / `1280px`.
3. **Full Verification Gate:**
   - `npm run verify:quiet` (5/5 green, initial bundle `< 950 kB`)
   - `npm run test:e2e` (100% green, zero console/CSP errors)
4. **Version Bump & Tier-2 Doc Sync:**
   - Run `npm version 3.3.0 --no-git-tag-version`.
   - Archive Phase 28D in `docs/TASKS.md`, prune from `docs/ROADMAP.md`, sync `CONTEXT.md` with newly extracted modules, and verify `README.md` / `README.es.md`.
   - Ready to trigger `.agents/skills/release-lifecycle/SKILL.md` (`develop` → `main` → `v3.3.0` tag & GitHub Release) when user approves.
