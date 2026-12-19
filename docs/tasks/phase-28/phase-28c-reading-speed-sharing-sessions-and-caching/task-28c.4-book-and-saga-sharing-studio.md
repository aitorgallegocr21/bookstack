# Task 28C.4: Book & Saga Sharing Studio (Visual Cards, Summaries, `.json` Snapshots & Legal eBook Share)

- **Phase:** Phase 28C
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Pending

---

## Objective

Add a unified `@defer` **Share** modal to `BookDetailModal` and `SagaDetailModal` supporting: (1) Canvas Visual Share Cards (PNG + Web Share/Copy/Download), (2) Spoiler-safe Formatted Text Summaries, (3) Zod-validated Portable Metadata Snapshots (`.json`) auto-detected by `/settings?tab=data`, and (4) Optional Local eBook File Share accompanied by a clear DRM-free/personal-use legal notice.

---

## Target Files & Line Pointers

- `src/app/shared/schemas/entity-share-snapshot.schema.ts` _(new)_ — Zod v4 schemas for `PawlumBookShareSnapshot` (`type: 'pawlum-book-share'`, `version: 1`) and `PawlumSagaShareSnapshot` (`type: 'pawlum-saga-share'`, `version: 1`) with strict `.min()`/`.max()` bounds and zero personal reading logs/private notes
- `src/app/shared/utils/entity-share-card.utils.ts` _(new)_ — local Canvas PNG generator for Book & Saga editorial share cards (resolving `idb-cover://` via `CoverBlobService` or neutral typographic cover fallback, `offlineMode` safe) + spoiler-safe text summary builders
- `src/app/shared/components/entity-share-modal/` _(new, standalone `OnPush`, `@defer`)_ — unified share modal with tabs/sections for Visual Card, Text Summary (with spoiler-safe synopsis/quote opt-in toggles), Portable `.json` Snapshot, and optional Local eBook Share (only when `hasLocalEbook`, with inline legal notice)
- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.ts` (add **Share** trigger button opening `@defer` `<app-entity-share-modal>`)
- `src/app/features/series/components/saga-detail-modal/saga-detail-modal.ts` (add **Share** trigger button opening `@defer` `<app-entity-share-modal>`)
- `src/app/features/settings/services/data-portability.service.ts` (L1–L737 — auto-detect `pawlum-book-share` and `pawlum-saga-share` JSON files during import analysis, mapping into safe Merge preview without overwriting existing personal logs/notes)
- `src/app/features/settings/components/import-workspace/import-workspace.ts` (display detected source badge for Book/Saga Snapshot imports)
- `src/app/core/i18n/domains/` (`books`, `series`, `settings`, `common` in `es` & `en`)

---

## Requirements

1. **Privacy & Spoiler Safety:**
   - Text summaries include title, author, rating, status/volumes by default; synopsis and selected quote are **opt-in** toggles (`checked = false` by default) to prevent accidental spoilers.
   - Portable `.json` snapshots MUST strip private fields (`notes`, `readingLogs`, `loan`, `readingAnnotations`, `ebook.lastCfi`, `ebook.bookmarks`, `ebook.pageAnchors`) and include only shareable bibliographic metadata (plus series metadata & volume list for sagas).
2. **Visual Share Card (PNG):**
   - Renders locally via HTML5 Canvas (`1080×1350` editorial card) using cover blob if available locally (`CoverBlobService`), falling back cleanly to a typographic cover placeholder if no local cover exists or `offlineMode()` blocks remote URLs.
   - Reuses `@shared/utils/web-share.utils.ts` for native Web Share (`navigator.share({ files })`), Copy Image, and Download PNG.
3. **Portable `.json` Snapshot Round-Trip:**
   - Export via Web Share or `.json` download (`pawlum-book-<slug>.json` / `pawlum-saga-<slug>.json`).
   - `DataPortabilityService` auto-detects both snapshot schemas in `/settings?tab=data` and previews them as non-destructive Merge imports (deduplicating by ISBN/title+author and never overwriting existing personal progress/logs).
4. **Optional Legal Local eBook Share:**
   - Visible on `BookDetailModal` share sheet **only** when the book has an attached local eBook binary in `EbookStorageService`.
   - Displays a clear, non-dismissible inline legal notice (in `es`/`en`) reminding users to share only DRM-free, public-domain, or authorized personal files.
   - Shares the local file via `navigator.share({ files: [ebookFile] })` when supported, or downloads/exports the file directly as fallback.

---

## Verification

- Unit tests: `entity-share-snapshot.schema.spec.ts` (strips private fields, rejects malformed payloads), `entity-share-card.utils.spec.ts` (text summary spoiler toggles + canvas export), `entity-share-modal.spec.ts` (legal notice visibility gated on `hasLocalEbook`), and `data-portability.service.spec.ts` (snapshot auto-detection & safe merge).
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` for new shared share utilities/modal.
