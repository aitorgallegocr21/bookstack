# Phase 25A: Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut

- **Status:** Planned (Atomic Tasks Documented)
- **Planned Branch:** `feat/phase-25a-metadata-synopsis-and-dashboard-shortcut`
- **Target Version:** `v2.15.0`
- **Primary Goal:** Separate editorial book synopsis from personal reading notes across the domain, UI, eBook extractor, and backups; upgrade book metadata matching intelligence and introduce Local-First external Saga/Series metadata lookup; and add a direct one-click "Currently Reading" shortcut on the Dashboard (`/`) to open `BookDetailModal` inline.

---

## Locked Design Decisions

1. **Dedicated `Book.synopsis` Field:** Add an optional `synopsis?: string` field to `Book` / `BookCreateDto` / `BookSchema` cleanly separated from personal `notes`. Existing user `notes` are never modified or overwritten; external metadata lookup and eBook metadata extraction (`description`) populate `synopsis` instead of `notes`.
2. **Smarter Book Metadata & Saga Lookup:** Improve candidate scoring (title/subtitle normalization, author token matching, language preference alignment with `I18nService`, synopsis/description extraction) and add an on-demand Saga/Series metadata lookup in `/series` (`SagaDetailModal`) backed by existing public Local-First providers (Wikidata SPARQL & Open Library), strictly gated by `appPreferences.offlineMode()`.
3. **Direct "Currently Reading" Dashboard Shortcut (`/`):** Clicking the active book's cover or title (plus an accessible detail action) in `CurrentlyReadingHeroComponent` opens `<app-book-detail-modal>` directly on `/` without navigating away from the Dashboard, and without interfering with inline page updates, parallel read switching, or launching `/reader/:id`. Supporting edit/delete/log flows from that inline modal stays reactive on `/`.

---

## Atomic Task Breakdown

- [ ] **[Task 25A.1: Dedicated `Book.synopsis` Domain Model, Zod Schema, Forms, Detail View & Portability](task-25a.1-book-synopsis-domain-schema-and-portability.md)** — Add `Book.synopsis` across `@domain/books/`, `BookSchema`, `<app-book-form-fields>`, `<app-book-detail-modal>`, `ebook-metadata-merge.utils.ts`, and JSON/CSV/`.ZIP` backups with full backward compatibility.
- [ ] **[Task 25A.2: Smarter Book Metadata Matching, Language Scoring & Synopsis Extraction](task-25a.2-smarter-book-metadata-matching-and-synopsis-autofill.md)** — Upgrade `metadata-providers.utils.ts`, `metadata-fusion.utils.ts`, and `BookMetadataService` with improved title/subtitle/author scoring, locale-aware language ranking, and `synopsis` extraction + smart form patching.
- [ ] **[Task 25A.3: External Saga/Series Metadata Lookup & `/series` Integration](task-25a.3-saga-metadata-lookup-and-series-modal-integration.md)** — Extend `SeriesMetadata` with optional `description`, build an offline-aware Local-First saga lookup engine (Wikidata + Open Library), and integrate a non-destructive autofill lookup panel into `SagaDetailModalComponent`.
- [ ] **[Task 25A.4: Direct Dashboard "Currently Reading" Shortcut to Inline Book Detail](task-25a.4-dashboard-currently-reading-book-detail-shortcut.md)** — Wire cover/title click and keyboard-accessible detail trigger in `CurrentlyReadingHeroComponent` to open `BookDetailModalComponent` inline on `/`, including edit/delete/reader parity.
- [ ] **[Task 25A.5: Multi-Viewport E2E Regressions, Quality Gates & Tier-2 Release Sync](task-25a.5-e2e-regressions-verification-and-tier2-release-sync.md)** — Add Playwright E2E coverage for `synopsis` persistence, saga metadata lookup, and the Dashboard "Currently Reading" shortcut; pass `verify:quiet` + `test:e2e`; bump `v2.15.0`; execute Tier-2 doc sync; and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - External saga lookup MUST honor `appPreferences.offlineMode()` and provider preferences; no extra settings toggle is required for `synopsis` or the Dashboard shortcut.
  - Every new interactive hover/focus cue on the Dashboard hero cover/title and modal sections MUST honor `html[data-reduced-motion='reduce']`, `@media (prefers-reduced-motion: reduce)`, and `adaptiveCoverTint`.
- **Anti-Regression Guardrails (`AGENTS.md` Section 6):**
  - Every new `<textarea>` / `<input>` MUST declare `id` or `name`.
  - Enforce explicit `.max()` bounds on every new Zod string field (`synopsis`, `SeriesMetadata.description`).
  - Keep `@domain/*` free of `@features/*` imports and use `<svg [lucideIcon]>` for all icons.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 25A.5 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Hydrogen (Medium):** Tasks 25A.1, 25A.4
  - **Gemini 4 Neon (Medium):** Tasks 25A.2, 25A.3
  - **Gemini 4 Neon (High):** Task 25A.5 (E2E regressions + Tier-2 sync)
