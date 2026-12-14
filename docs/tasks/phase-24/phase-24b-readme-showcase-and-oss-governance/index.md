# Phase 24B: Visual README Showcase & Open-Source Contributions / Issues System

- **Status:** Planned (Ready for focused execution or quick `/grill-me` pass; best executed right after Phase 24A so screenshots reflect the polished UI)
- **Planned Branch:** `docs/phase-24b-readme-showcase-and-oss-governance`
- **Primary Goal:** Redesign `README.md` and `README.es.md` into a concise, visual, scannable showcase with live demo prominence and curated screenshots, and establish a complete, welcoming Open-Source contribution and issue-triage workflow on GitHub.

---

## Captured Scope

### 1. Visual README Overhaul (`README.md` & `README.es.md`)

- Replace dense text blocks with a clean, visual-first layout:
  - Centered/editorial header with brand logo, concise value proposition, shields/badges (Angular 22+, Local-First, License, CI), and a **prominent Live Demo CTA link**.
  - Curated, lightweight WebP/PNG screenshots or side-by-side light/dark showcase grid (Dashboard, Catalog, eBook Reader, Analytics Studio, Mobile view) stored in `docs/assets/screenshots/`.
  - Add an optional, reproducible **Playwright screenshot generator script** (seeded with curated demo library data) so light, dark, and mobile README screenshots can be regenerated cleanly in seconds whenever the UI evolves.
  - Compact scannable feature highlights table/bullets (avoiding walls of text) with collapsible `<details>` sections for deep technical architecture or command lists.
  - Keep `README.es.md` in full visual and structural parity with `README.md`.

### 2. Open-Source Contributions & GitHub Issues System

- **Structured GitHub YAML Issue Forms (`.github/ISSUE_TEMPLATE/`):**
  - Replace legacy Markdown templates with validated YAML forms:
    - `bug_report.yml`: Route/feature dropdown, viewport/device (`Desktop` / `Tablet` / `Mobile`), browser, reproduction steps, expected vs. actual behavior, optional screenshot/console log.
    - `feature_request.yml`: Problem statement, proposed solution, Local-First/privacy alignment check, optional mockups.
    - `metadata_provider.yml`: Report broken ISBN/metadata lookups or propose new public Local-First metadata sources.
  - Update `.github/ISSUE_TEMPLATE/config.yml` with links to Live Demo, Documentation, and Discussions/Q&A (and `blank_issues_enabled: false` or guided blank option).
- **Community Health & Governance Files:**
  - `CONTRIBUTING.md`: Clear onboarding guide covering local setup (`npm install`, `npm run dev`), `develop` vs. `main` branching, Conventional Commits, quality gate (`npm run verify:quiet`), i18n rules (`es` + `en`), and how to pick up `good first issue` tasks.
  - `CODE_OF_CONDUCT.md`: Standard Contributor Covenant for a welcoming community.
  - `SECURITY.md`: Responsible vulnerability disclosure policy tailored to BookStack's 100% client-side Local-First threat model (CSP, eBook sanitization, Web Crypto backups).
  - Refine `.github/pull_request_template.md` to align with `CONTRIBUTING.md` and `AGENTS.md` verification gates.
- **Recommended GitHub Labels Taxonomy:**
  - Document (and optionally provide a syncable label config) clean labels: `bug`, `enhancement`, `good first issue`, `help wanted`, `ux/ui`, `analytics`, `reader`, `metadata`, `i18n`, `docs`, `triage`.

---

- **In-App Feedback Shortcut (`/about`):**
  - Add a discreet **"Report a bug / Suggest a feature"** button/link inside `/about` pointing directly to the GitHub Issue chooser (`issues/new/choose`) so users can submit structured feedback in 1 click (respecting `es` and `en` i18n dictionaries).

---

## Open Design Questions (For `/grill-me`)

- Which 3–5 screenshots (and light/dark/mobile pairings) best showcase BookStack without bloating the repository.
- Whether to enable GitHub Discussions for ideas/Q&A alongside structured Issue Forms.
