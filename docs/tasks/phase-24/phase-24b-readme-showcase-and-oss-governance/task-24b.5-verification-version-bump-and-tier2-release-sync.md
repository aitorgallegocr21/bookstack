# Task 24B.5: Verification Gate, Semantic Version Bump (`v2.14.1`) & Tier-2 Release Sync

- **Phase:** 24B — Visual README Showcase & Open-Source Contributions / Issues System
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (High) — full release verification, Tier-2 documentation sync, and branch hygiene

---

## Objective

Verify all Phase 24B deliverables end-to-end, bump the semantic version to `v2.14.1`, execute the full Tier-2 documentation sync, integrate the branch into `develop` (`origin/develop`), and perform Autonomous Branch Hygiene cleanup (`AGENTS.md` Rule 5).

---

## Scope & Implementation Details

### 1. End-to-End Artifact & Quality Verification

- Confirm all 6 screenshots exist in `docs/assets/screenshots/` and are referenced accurately in both `README.md` and `README.es.md`.
- Confirm all `.github/ISSUE_TEMPLATE/*.yml` and `.github/labels.yml` files are valid YAML and legacy `.md` issue templates are removed.
- Confirm `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, and `.github/pull_request_template.md` have zero broken internal links.
- Run full quality gates:
  - `npm run verify:quiet`
  - `npm run test:e2e`

### 2. Semantic Version Bump (`AGENTS.md` Rule 10)

- Bump patch version in `package.json` and `package-lock.json` (`2.14.0` -> `2.14.1`):
  - `npm version patch --no-git-tag-version`
- Re-run `npm run verify:quiet` after version bump so the production build and `/about` spec verify `v2.14.1`.

### 3. Tier-2 Documentation Sync (`AGENTS.md` Rule 3)

- Mark `docs/tasks/phase-24/phase-24b-readme-showcase-and-oss-governance/index.md` as `Completed (v2.14.1)` with all 5 tasks `[x]`.
- Move **Phase 24B** to `Completed Phases (Archive & Changelog)` in `docs/TASKS.md`.
- Prune **Phase 24B** from `docs/ROADMAP.md` (updating the strategic sequencing diagram so `Phase 25` is first).
- Update `CONTEXT.md` if any new top-level files/scripts (`scripts/capture-readme-screenshots.mjs`, `CONTRIBUTING.md`, `SECURITY.md`, `.github/labels.yml`) should be indexed.

### 4. Integration & Autonomous Branch Hygiene (`AGENTS.md` Rule 5)

- Commit final sync on `docs/phase-24b-readme-showcase-and-oss-governance`.
- Merge/fast-forward into `develop` and push `origin/develop`.
- Run `git fetch --all --prune`, verify 100% `[x]` tasks and full merge into `origin/develop`, then autonomously delete `docs/phase-24b-readme-showcase-and-oss-governance` locally (`git branch -d`) and remotely (`git push origin --delete`).

---

## Verification & Tests

- `npm run verify:quiet` passes with 0 errors.
- `npm run test:e2e` passes 100%.
- `git status` is clean on `develop` and synchronized with `origin/develop`.
