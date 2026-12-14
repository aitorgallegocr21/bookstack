# Task 23E.4: Monolith Splitting — `book-metadata.schema.ts` & `data-portability-section`

## Objective

Break down the two largest remaining monoliths in the codebase — `book-metadata.schema.ts` (933 lines) and `data-portability-section` (640 lines TS / 871 lines HTML) — into focused, single-responsibility modules under `< 350 lines` each, reducing cognitive load and token overhead on future edits while keeping 100% behavioral and test parity.

---

## Target Files & Line Pointers

### 1. Metadata Provider Schemas Split

- `src/app/features/books/schemas/book-metadata.schema.ts` (L1–933):
  - L1–130: Common URL sanitization, publication year extraction & shared Zod helpers -> `src/app/features/books/schemas/metadata/metadata-common.schema.ts`
  - L131–446: Open Library Bibkey, Search & Work Editions parsers -> `src/app/features/books/schemas/metadata/open-library.schema.ts`
  - L447–572: Google Books Volumes parser -> `src/app/features/books/schemas/metadata/google-books.schema.ts`
  - L573–671: Wikidata SPARQL parser -> `src/app/features/books/schemas/metadata/wikidata.schema.ts`
  - L672–744: Apple Books Search parser -> `src/app/features/books/schemas/metadata/apple-books.schema.ts`
  - L745–933: Internet Archive & Crossref parsers -> `src/app/features/books/schemas/metadata/archive-crossref.schema.ts`
  - Keep `src/app/features/books/schemas/book-metadata.schema.ts` as a thin (~25-line) re-export facade so all existing callers and specs remain compatible without churn.
- `src/app/features/books/schemas/book-metadata.schema.spec.ts` _(verify all existing provider parser tests pass; add targeted assertions if any helper boundary changes)_

### 2. Data Portability Section Split

- `src/app/features/settings/components/data-portability-section/data-portability-section.ts` (L1–640)
- `src/app/features/settings/components/data-portability-section/data-portability-section.html` (L1–871):
  - L23–476: Include Preferences toggle, AES-GCM Password Encryption controls + passphrase strength meter, and the 5 Export Cards (`.ZIP`, Full JSON, Light JSON, CSV, Structured eBook Library `.ZIP`) -> `src/app/features/settings/components/backup-export-panel/` (`backup-export-panel.ts`, `.html`, `.spec.ts`)
  - L477–871: Two-Step Import Workflow (File Picker, Inline Encrypted Backup Password Prompt, Validation Preview, Conflict Mode Radiogroup, Restore Preferences & Post-Import Auto-Enrichment toggles) -> `src/app/features/settings/components/backup-import-panel/` (`backup-import-panel.ts`, `.html`, `.spec.ts`)
  - Keep `data-portability-section.ts` (< 200 lines) & `.html` (< 120 lines) as the section header + shared feedback banner coordinator orchestrating `<app-backup-export-panel>` and `<app-backup-import-panel>`.
- `src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts` _(keep full integration assertions passing)_

---

## Implementation Plan

1. **Split `book-metadata.schema.ts` by Provider:**
   - Extract the 6 provider/common modules under `src/app/features/books/schemas/metadata/`.
   - Preserve exact Zod `.min()`/`.max()` bounds and selective Zod primitive imports (`AGENTS.md` Section 6 — never import all Zod locales).
   - Keep `book-metadata.schema.ts` re-exporting all public parser functions and types.
2. **Split `data-portability-section` into Export & Import Panels:**
   - Create standalone `OnPush` `<app-backup-export-panel>` and `<app-backup-import-panel>` components using Signal `input()` / `output()` contracts for feedback banners (`feedbackMessage`, `errorMessage`, `importCompleted`, etc.) so state remains unidirectional and clean.
   - Preserve every `id`, `name`, `aria-*`, `data-testid`, form label, and `reducedMotion` class identically so DevTools form a11y (`AGENTS.md` Section 6) and all Playwright `settings-flow` / `phase-23c-regressions` E2E tests pass without modification.
   - Add focused unit specs for `backup-export-panel.spec.ts` and `backup-import-panel.spec.ts` covering encryption toggle/strength feedback and encrypted import password prompt + conflict mode selection.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/schemas/book-metadata.schema.spec.ts` and `npm run test:file -- src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts`.
- Run `npm run verify:quiet` and confirm every split file is `< 400 lines` (TS) and passes all gates.
- Update checkbox for Task 23E.4 in `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md` (Tier-1 sync) and commit with `refactor(monoliths): split metadata provider schemas and data portability panels`.
