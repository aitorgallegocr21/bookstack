# Task 22A.6: Multi-Viewport Playwright E2E Suite, `v2.8.0` Bump & Tier 2 Sync

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Verify every Phase 22A user flow end-to-end across mobile (`375px`) and desktop (`1280px`) viewports using a lightweight valid `.epub` test fixture, pass all quality gates, bump BookStack to `v2.8.0`, execute Tier 2 documentation synchronization, and merge into `develop`.

---

## Target Files & Line Pointers

- `tests/e2e/fixtures/sample-book.epub` _(New)_ — Minimal valid DRM-free EPUB 3 fixture (~10–20 kB) with embedded OPF metadata, cover image, and 2 short chapters for deterministic offline E2E testing.
- `tests/e2e/ebook-management-flow.spec.ts` _(New)_ — Playwright E2E regression suite covering:
  1. Creating a new book from `sample-book.epub`, verifying metadata extraction, choosing manual physical pages vs. eBook estimated pages, and confirming catalog badge visibility.
  2. Attaching `sample-book.epub` to an existing book with physical `totalPages = 450`, verifying the diff modal preserves `450` pages by default when `ebookPreservePhysicalPages` is enabled.
  3. Updating eBook preferences in `/settings?tab=catalog` and verifying persistence across reload.
  4. Inspecting eBook storage usage in `/settings?tab=data` (`StorageQuotaInspector`) and executing **"Delete eBook file only"** while confirming the book record and metadata remain intact.
  5. Full `.ZIP` backup export (with eBooks checked) $\to$ clear $\to$ `.ZIP` import round-trip verifying eBook binary restoration.
  6. Structured eBook Library `.ZIP` export verifying exact `<Author>/<Saga>/01 - <Title>.epub` and `<Author>/<Standalone Title>.epub` entries inside the downloaded `.ZIP`.
  7. Mobile (`375px`) zero-horizontal-overflow check on all new modals and settings sections.
- `package.json` & `package-lock.json` — Bump version to `2.8.0` (`npm version 2.8.0 --no-git-tag-version`).
- Tier 2 Sync files: `docs/TASKS.md`, `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`.

---

## Verification & Release Checklist

1. Run `npm run verify:quiet` (must pass with 0 errors).
2. Run `npm run test:e2e` (all existing + new Phase 22A specs passing).
3. Bump semantic version to `2.8.0` in `package.json` and `package-lock.json`.
4. Execute Tier 2 documentation sync across `docs/TASKS.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
5. Merge `feature/phase-22a-ebook-storage-metadata-and-portability` into `develop`, push `origin/develop`, and execute Autonomous Branch Hygiene cleanup (`AGENTS.md` Rule 5).
