# Task 24B.3: GitHub YAML Issue Forms, Governance Docs & Declarative Labels Taxonomy

- **Phase:** 24B — Visual README Showcase & Open-Source Contributions / Issues System
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — GitHub YAML Issue Forms + Open-Source governance documentation

---

## Objective

Establish a welcoming, structured Open-Source contribution and issue-triage system on GitHub: validated YAML Issue Forms, updated `config.yml`, community health documents (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`), refined PR template, and a declarative `.github/labels.yml` taxonomy.

---

## Scope & Implementation Details

### 1. Validated GitHub YAML Issue Forms (`.github/ISSUE_TEMPLATE/`)

- **Delete legacy Markdown templates:**
  - Remove `.github/ISSUE_TEMPLATE/bug_report.md`
  - Remove `.github/ISSUE_TEMPLATE/feature_request.md`
- **Create 3 YAML Issue Forms:**
  1. `.github/ISSUE_TEMPLATE/bug_report.yml`:
     - `labels: ["bug", "triage"]`
     - Fields: Affected Route/Area dropdown (`Dashboard (/)`, `Catalog (/books)`, `Sagas (/series)`, `Analytics (/stats)`, `eBook Reader (/reader)`, `Settings & Backups (/settings)`, `ISBN Scanner & Metadata`, `PWA / Mobile Shell`, `Other`), Device/Viewport dropdown (`Desktop`, `Tablet`, `Mobile`), Browser & OS input, App Version input (from `/about`), Reproduction Steps textarea (required), Expected vs. Actual Behavior textarea (required), Optional Screenshots / Console Logs textarea.
  2. `.github/ISSUE_TEMPLATE/feature_request.yml`:
     - `labels: ["enhancement", "triage"]`
     - Fields: Feature Area dropdown, Problem / Use Case textarea (required), Proposed Solution textarea (required), Local-First & Privacy Alignment checkbox (confirming zero cloud/account requirement), Optional Mockups / Alternatives textarea.
  3. `.github/ISSUE_TEMPLATE/metadata_provider.yml`:
     - `labels: ["metadata", "triage"]`
     - Fields: Report Type dropdown (`Broken lookup / wrong metadata`, `Missing book / ISBN not found`, `Propose new Local-First public metadata provider`), Provider dropdown (`Open Library`, `Google Books`, `Wikidata`, `Apple Books ES`, `Internet Archive / Crossref`, `New Provider Proposal`), Sample ISBN / Title & Author input (required), Details / API Documentation URL textarea (required).
- **Update `.github/ISSUE_TEMPLATE/config.yml`:**
  - Keep `blank_issues_enabled: false`.
  - Include `contact_links`:
    1. **Try BookStack Live Demo** (`https://aitorgallegocr21.github.io/bookstack/`)
    2. **GitHub Discussions & Q&A** (`https://github.com/aitorgallegocr21/bookstack/discussions`)
    3. **Contributing Guide & Documentation** (`https://github.com/aitorgallegocr21/bookstack/blob/develop/CONTRIBUTING.md`)

### 2. Root Community Health & Governance Files (English-Only)

1. **`CONTRIBUTING.md`:**
   - Welcome message & how to find `good first issue` / `help wanted` tasks.
   - Local environment setup (`Node.js 22+`, `npm install`, `npm run dev`).
   - Branching strategy (`develop` for PRs, `main` reserved for verified releases).
   - Engineering standards summary: Angular 22+ Standalone + `OnPush` + Signals, strict TypeScript (no `any`), English code/docs + bilingual UI i18n (`es` + `en` parity), Rule 11 (`reducedMotion` & `/settings` governance).
   - Commit convention (Conventional Commits) and mandatory verification gate (`npm run verify:quiet` + `npm run test:e2e` for UI changes).
   - Short **Repository Labels Sync** section referencing `.github/labels.yml` with a copy-pasteable `gh label` command snippet for maintainers.
2. **`CODE_OF_CONDUCT.md`:**
   - Standard **Contributor Covenant v2.1** with clear enforcement contact (GitHub repository maintainer).
3. **`SECURITY.md`:**
   - Supported versions table (latest `main` release).
   - Responsible disclosure instructions (GitHub Private Vulnerability Reporting / Security Advisories).
   - Explicit scope tailored to BookStack's **100% client-side Local-First threat model**: strict CSP (`script-src 'self' 'wasm-unsafe-eval'`), eBook XHTML/HTML sanitization (`foliate-sanitizer.utils.ts`), ZIP decompression/path-traversal bounds, CSV formula injection protection, and Web Crypto PBKDF2/AES-GCM backup encryption.
4. **Refine `.github/pull_request_template.md`:**
   - Align checklist items with `CONTRIBUTING.md`, `npm run verify:quiet`, `es` + `en` i18n parity, and `reducedMotion` / `offlineMode` governance (`AGENTS.md` Rule 11).

### 3. Declarative Labels Taxonomy (`.github/labels.yml`)

- Create `.github/labels.yml` with clean names, hex colors (without `#` or standard `gh` format clearly noted), and concise descriptions:
  - `bug`, `enhancement`, `good first issue`, `help wanted`, `triage`, `ux/ui`, `analytics`, `reader`, `metadata`, `i18n`, `docs`, `security`, `performance`.

---

## Verification & Tests

- Validate all YAML files (`.github/ISSUE_TEMPLATE/*.yml` and `.github/labels.yml`) parse without syntax errors using a quick Node/Python check (or YAML parser).
- Confirm legacy `.github/ISSUE_TEMPLATE/bug_report.md` and `feature_request.md` are deleted.
- Run `npm run verify:quiet` to ensure Prettier formatting passes on all new Markdown and YAML files.
- **Tier-1 Sync:** Mark Task 24B.3 `[x]` in `docs/tasks/phase-24/phase-24b-readme-showcase-and-oss-governance/index.md` and commit with `docs(github): add YAML issue forms, governance guides, and labels taxonomy`.
