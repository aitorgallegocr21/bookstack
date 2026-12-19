---
name: release-lifecycle
description: Autonomous end-to-end PR/release lifecycle (develop -> main, CI monitoring, semantic git tag, GitHub Release, GitHub Pages deploy check) and completed-branch cleanup procedure. Activate when releasing a version, merging develop into main, or cleaning up completed phase branches.
---

# Release Lifecycle & Branch Hygiene (On-Demand Reference)

> Core branching policy (`main` = production, `develop` = integration) is defined in `AGENTS.md`. Follow this checklist verbatim for releases and branch cleanup.

## 1. Autonomous End-to-End Release (`develop` -> `main`)

The AI agent owns and executes the entire release and Pull Request lifecycle end-to-end:

1. Ensure `package.json` and `package-lock.json` carry the target semantic version (`npm version <patch|minor|major> --no-git-tag-version`) and push `develop` to `origin/develop`.
2. Open the Pull Request (`develop` -> `main`) with a clear English title and structured summary of changes.
3. Monitor all CI/PR checks, autonomously diagnose and resolve any build, lint, test, workflow, or merge conflicts, and re-verify until all checks pass.
4. Merge the verified PR into `main`, monitor post-merge `main` CI / GitHub Pages deployment (`deploy.yml`), and resolve any deployment errors if they occur.
5. Create and push the matching semantic git tag (`vX.Y.Z`) on `main` and publish the GitHub Release (`gh release create`) with curated release notes highlighting key features, fixes, and improvements.
6. Synchronize `develop` with `main` after the merge if needed.

## 2. Autonomous Completed-Branch Cleanup

Execute whenever a phase finishes development **or** before starting/defining a new phase:

1. Run `git fetch --all --prune`.
2. For every auxiliary branch (`feature/*`, `fix/*`, `refactor/*`, `feat/*`, `docs/*`), strictly verify:
   - (a) Its phase tasks in `docs/tasks/phase-XX-*/index.md` are 100% `[x]` (`Status: Completed`).
   - (b) Its commits are fully merged/fast-forwarded into `develop` AND pushed to `origin/develop`.
3. Once verified, autonomously delete the branch locally (`git branch -d <branch>`) and on GitHub (`git push origin --delete <branch>`) without prompting the user.

### Deletion Safety Guard

- NEVER force-delete (`git branch -D`).
- NEVER delete any branch with unmerged commits or incomplete tasks without explicit user confirmation.
- NEVER delete `main` or `develop`.
