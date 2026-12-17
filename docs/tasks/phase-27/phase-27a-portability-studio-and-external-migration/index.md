# Phase 27A: Data Portability Studio Redesign & External Platform Migration (Goodreads, StoryGraph & Calibre)

- **Status:** Completed (`v3.2.0` — ships together with Phase 27B in final release `v3.2.0`)
- **Planned Branch:** `feat/phase-27a-portability-studio-external-migration`
- **Primary Objective:** Redesign `/settings?tab=data` into a minimalist, modern, symmetrical **Data Portability Studio** where **Import** sits at equal visual prominence alongside **Export**, streamline Export to highlight the two primary `.ZIP` workflows (**Full `.ZIP` with eBooks** and **`.ZIP` without eBooks**) while tucking secondary formats behind a clean expandable disclosure, and add a clearly separated **External Platforms & Migration** zone supporting 1-click **Goodreads / The StoryGraph / Calibre** CSV imports plus **Goodreads-compatible CSV** export.

---

## Visual & Information Architecture (`/settings?tab=data`)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│  Import & Export                                    [Last backup: Dec 17]   │
│  Manage native Pawlum backups or migrate libraries from external platforms. │
│  [Optional Status / Post-Import Enrichment / Error Feedback Banner]         │
├──────────────────────────────────────┬──────────────────────────────────────┤
│  EXPORT BACKUP (Native)              │  IMPORT FILES (Native & CSV)         │
│  [o] Include preferences             │  ┌────────────────────────────────┐  │
│  [o] Encrypt with password           │  │           [Upload Icon]        │  │
│      (password fields when enabled)  │  │  Drop a backup or catalog file │  │
│                                      │  │   [.ZIP] [.JSON] [.ENC] [.CSV] │  │
│  ┌────────────────────────────────┐  │  │                                │  │
│  │ ★ Full .ZIP Backup (w/ eBooks) │  │  │       [ Select file ]          │  │
│  │   12 eBooks · 48.2 MB          │  │  └────────────────────────────────┘  │
│  └────────────────────────────────┘  │                                      │
│  ┌────────────────────────────────┐  │                                      │
│  │   .ZIP Backup (without eBooks) │  │                                      │
│  │   Books, covers, logs & sagas  │  │                                      │
│  └────────────────────────────────┘  │                                      │
│                                      │                                      │
│  ▸ More export options (JSON, CSV…)  │                                      │
│    (Collapsed by default; expands    │                                      │
│     Full JSON, Light JSON, Native    │                                      │
│     CSV, Structured eBooks .ZIP)     │                                      │
├──────────────────────────────────────┴──────────────────────────────────────┤
│  [Full-Width Active Import Workspace — appears on file select / drop:       │
│   Step 1.5 Encrypted Password Prompt  OR  Step 2 Validation Preview +       │
│   Detected Source Badge + Merge/Overwrite Mode + Confirm/Cancel]            │
├─────────────────────────────────────────────────────────────────────────────┤
│  EXTERNAL PLATFORMS & MIGRATION                                             │
│  Bring your reading history from other platforms or export a universal CSV. │
│                                                                             │
│  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐     │
│  │ Goodreads          │  │ The StoryGraph     │  │ Calibre            │     │
│  │ Ratings, shelves,  │  │ Half-star ratings, │  │ Series index, tags │     │
│  │ dates & ISBNs      │  │ moods & tags       │  │ publisher & ISBNs  │     │
│  │ [ Import CSV ]     │  │ [ Import CSV ]     │  │ [ Import CSV ]     │     │
│  └────────────────────┘  └────────────────────┘  └────────────────────┘     │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ Universal External Export                                           │    │
│  │ Goodreads-compatible CSV (also accepted by StoryGraph & others)     │    │
│  │                                       [ Export Goodreads CSV ]      │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Mobile (`320px–1023px`):** Stacks cleanly into a single vertical column (`Export` $\to$ `Import` $\to$ `Active Preview` $\to$ `External Platforms`) with zero horizontal overflow and `>= 44×44px` touch targets.
- **Desktop (`>= 1024px`, `lg:grid-cols-2`):** Renders Native **Export** and Native **Import** side-by-side at equal height, followed by full-width Active Import Preview (when active) and the clearly separated **External Platforms & Migration** section.

---

## Atomic Task Breakdown

- [x] **[Task 27A.1: External CSV Import Presets (Goodreads, StoryGraph, Calibre) & Goodreads-Compatible CSV Export](task-27a.1-external-csv-presets-and-goodreads-export.md)** — Implement pure auto-detection and lossless row mapping for Goodreads, The StoryGraph, and Calibre CSV exports (`csv-external-presets.utils.ts`), add Goodreads-compatible CSV export with CSV Formula Injection protection, extend `ImportPreviewSummary` with `detectedSourcePreset`, and add full Vitest fixture coverage.
- [x] **[Task 27A.2: Minimalist Symmetrical Data Portability Studio Redesign (`/settings?tab=data`)](task-27a.2-data-portability-studio-redesign.md)** — Redesign `DataPortabilitySectionComponent`, `BackupExportPanelComponent`, and `BackupImportPanelComponent` into a balanced 2-column Export/Import studio featuring two primary `.ZIP` export buttons (with/without eBooks), an expandable disclosure for secondary export formats, drag-and-drop file import, and a full-width Import Preview workspace displaying detected source preset badges.
- [x] **[Task 27A.3: External Platforms & Migration Panel, E2E Updates & Phase 27A Release Sync](task-27a.3-external-migration-section-e2e-and-sync.md)** — Create `<app-external-migration-panel>` separating Goodreads/StoryGraph/Calibre CSV import cards and Goodreads-compatible CSV export from native backups; update existing portability E2E specs for the new disclosure flow; add `tests/e2e/phase-27a-portability-studio.spec.ts` (`375px` & `1280px`); bump semantic version; and execute Tier-2 documentation sync.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Every disclosure chevron rotation, expandable panel transition, and dropzone highlight MUST honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
  - Never use `transition-all`; use discrete `transition-colors` / `transition-transform` only.
  - Every new UI icon MUST be registered in `src/app/core/icons/lucide-icons.ts` and rendered via `<svg [lucideIcon]>`.
  - Every `<input>` MUST declare explicit `id` and `name` attributes.
- **Security & Portability (`AGENTS.md` Section 6):**
  - Goodreads-compatible CSV export MUST neutralize CSV Formula Injection (`=`, `+`, `-`, `@`) on all user-supplied text fields.
  - External CSV imports MUST strip Goodreads Excel wrappers (`="978..."`) safely without evaluating formulas and enforce existing `BookSchema` / file-size bounds.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 27A.3 must also pass `npm run test:e2e`.
- **Recommended Model Routing:** Tasks 27A.1 & 27A.2 $\to$ Gemini 4 Hydrogen (Medium); Task 27A.3 $\to$ Gemini 4 Neon (Medium).
