# Phase 24B: Visual README Showcase & Open-Source Contributions / Issues System

- **Status:** Planned (Atomic Tasks Documented — Ready for Execution)
- **Planned Branch:** `docs/phase-24b-readme-showcase-and-oss-governance`
- **Primary Goal:** Redesign `README.md` and `README.es.md` into a concise, visual-first showcase with prominent Live Demo access and reproducible screenshots, establish a complete Open-Source contribution and GitHub Issues workflow, and add a 1-click feedback shortcut in `/about`.

---

## Locked Design Decisions

1. **Screenshot Showcase Set (`docs/assets/screenshots/`):** Capture **4 key desktop views + 1 mobile view** (`dashboard-light.png` & `dashboard-dark.png` paired with GitHub `<picture>` `prefers-color-scheme`, `catalog-desktop.png`, `analytics-desktop.png`, `reader-desktop.png`, and `mobile-showcase.png`), generated via a reproducible, opt-in Playwright script (`scripts/capture-readme-screenshots.mjs`) seeded with deterministic local demo data.
2. **Screenshot Language:** Render all README screenshots in **English (`en`)** for both `README.md` and `README.es.md` (Open-Source standard on GitHub while keeping repository image weight minimal).
3. **GitHub Issue Chooser (`.github/ISSUE_TEMPLATE/config.yml`):** Replace legacy Markdown templates with validated **YAML Issue Forms** (`bug_report.yml`, `feature_request.yml`, `metadata_provider.yml`), link to **GitHub Discussions & Q&A** (plus Live Demo and Docs), and enforce `blank_issues_enabled: false`.
4. **GitHub Labels Taxonomy:** Maintain a declarative `.github/labels.yml` file documenting all recommended repository labels (colors + descriptions) paired with a concise `gh` CLI sync guide inside `CONTRIBUTING.md`.
5. **In-App Feedback Shortcut (`/about`):** Add an accessible, bilingual (`es`/`en`) **"Report a bug / Suggest a feature"** button/link in `/about` pointing directly to `https://github.com/aitorgallegocr21/bookstack/issues/new/choose`.

---

## Atomic Task Breakdown

- [x] **[Task 24B.1: Reproducible Playwright Screenshot Generator & Curated README Assets](task-24b.1-playwright-screenshot-generator-and-assets.md)** — Build an opt-in Playwright screenshot script (`scripts/capture-readme-screenshots.mjs` + `npm run screenshots:readme`) seeded with local English (`en`) demo data and generate the 6 lightweight screenshots in `docs/assets/screenshots/`.
- [x] **[Task 24B.2: Visual-First `README.md` & `README.es.md` Showcase Redesign](task-24b.2-visual-readme-redesign-en-and-es.md)** — Redesign `README.md` and `README.es.md` in full parity with editorial header, brand logo, badges, prominent Live Demo CTA, adaptive Light/Dark `<picture>` hero, showcase gallery, scannable highlights, and collapsible `<details>` technical sections.
- [x] **[Task 24B.3: GitHub YAML Issue Forms, Governance Docs & Declarative Labels Taxonomy](task-24b.3-github-yaml-issue-forms-governance-and-labels.md)** — Migrate `.github/ISSUE_TEMPLATE/` to validated YAML forms + updated `config.yml`, add `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, refine `.github/pull_request_template.md`, and add `.github/labels.yml` with `gh` CLI sync instructions.
- [ ] **[Task 24B.4: In-App Feedback Shortcut in `/about` (`es`/`en` i18n + Unit & E2E Tests)](task-24b.4-about-page-feedback-shortcut-and-tests.md)** — Add a WCAG AA accessible feedback CTA in `/about` linking to GitHub's issue chooser, translate in `about.i18n.ts` (`es` + `en`), and add unit + Playwright E2E coverage.
- [ ] **[Task 24B.5: Verification Gate, Semantic Version Bump (`v2.14.1`) & Tier-2 Release Sync](task-24b.5-verification-version-bump-and-tier2-release-sync.md)** — Validate YAML/Markdown links, pass `npm run verify:quiet` + `npm run test:e2e`, bump semantic version to `v2.14.1`, sync Tier-2 docs, merge into `develop`, and execute Autonomous Branch Hygiene cleanup.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - No new `/settings` preference is warranted for the static `/about` feedback link. Any hover/transition classes on the new `/about` CTA MUST honor `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce` (use `transition-colors`, never `transition-all`).
- **Opt-In Screenshot Script (`AGENTS.md` Section 6):**
  - `npm run screenshots:readme` MUST remain strictly opt-in and NEVER run inside `npm run verify:quiet` or `npm run test:e2e`.
- **Verification Gate:** Every atomic task affecting source/tests must pass `npm run verify:quiet`; Task 24B.4 & 24B.5 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Neon (Medium):** Task 24B.1 (Playwright seeding + screenshot automation)
  - **Gemini 4 Hydrogen (Medium):** Tasks 24B.2, 24B.3, 24B.4 (README redesign, GitHub YAML/governance docs, `/about` CTA + tests)
  - **Gemini 4 Neon (High):** Task 24B.5 (Final validation + Tier-2 sync + branch hygiene)
