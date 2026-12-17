# Task 26A.4: Settings Missing-Fields Audit Panel & Interactive Legacy Notes → Synopsis Helper

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — pure diagnostic selectors, Settings UI, and interactive migration helper

---

## Objective

Give users full visibility into incomplete library metadata in `/settings?tab=data` with a 1-click missing-fields audit panel, and provide an interactive, non-destructive **Legacy Notes → Synopsis Helper** to move or copy old blurbs stored in `book.notes` into the dedicated `book.synopsis` field.

---

## Scope & Implementation Details

### 1. Missing-Fields Library Audit Summary (`/settings?tab=data`)

- **Inspect & Edit:**
  - `src/app/features/settings/utils/cover-enrichment-merge.utils.ts` (or dedicated pure helper `src/app/features/settings/utils/metadata-audit.utils.ts`)
  - `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.{ts,html}`
  - `src/app/features/settings/models/settings-navigation.model.ts` (`SETTINGS_SEARCH_ENTRIES`)
  - `src/app/core/i18n/domains/settings/data.i18n.ts` (`es` & `en`)
- **Requirements:**
  - Compute a single-pass $O(N)$ summary of missing fields across the library: `synopsis`, `cover`, `genre`, `isbn`, `publisher`, `publicationYear`, and `totalPages` (with exact book count per field).
  - Render compact, mobile-safe interactive chips/cards in `<app-cover-enrichment-section>` allowing the user to trigger a targeted enrichment run for any specific missing field (e.g., _"Enrich 14 books missing synopsis"_) or run a full metadata enrichment sweep.
  - Disable online enrichment actions cleanly with a clear notice when `appPreferences.offlineMode()` is active.
  - Register the missing-fields audit and legacy notes helper keywords in `SETTINGS_SEARCH_ENTRIES` so `/settings` search finds them immediately.

### 2. Interactive Legacy `notes` → `synopsis` Migration Helper

- **Create / Edit:**
  - `src/app/features/settings/components/legacy-notes-migration-modal/legacy-notes-migration-modal.{ts,html}` (standalone `OnPush`, loaded via `@defer`)
  - `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.{ts,html}`
- **Requirements:**
  - Detect candidate books where `book.notes?.trim()` is non-empty AND `!book.synopsis?.trim()`.
  - Only show the helper banner/CTA in `/settings?tab=data` when at least 1 candidate book exists (displaying the count).
  - Inside the `@defer` modal:
    - Show each candidate book with cover thumbnail (`ResolveCoverPipe`), title, author, and a preview of its current `notes`.
    - Provide per-book checkboxes (with explicit `id`/`name`, Select All / Clear All) and a clear mode toggle:
      - **Copy to synopsis (Keep notes)** — safest option, copies `notes` into `synopsis` and preserves `notes`.
      - **Move to synopsis (Clear notes)** — copies `notes` into `synopsis` and clears `notes`.
    - Apply changes in a **single ACID batch** via `BooksService.updateMany()` (1 signal emission, zero sequential `await` loops) and show a concise success toast.
    - Implement standard modal accessibility (`Escape` close, `UiStateService.acquireScrollLock()`/`releaseScrollLock()`, initial focus, `reducedMotion` compliance, zero horizontal overflow down to `320px`).

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/settings/utils/metadata-audit.utils.spec.ts` (or existing spec): Verify single-pass missing-field counts and legacy `notes`-without-`synopsis` candidate detection.
  - `src/app/features/settings/components/legacy-notes-migration-modal/legacy-notes-migration-modal.spec.ts`: Verify both **Copy** and **Move** modes persist via `BooksService.updateMany()`, preserve untouched books, and honor `Escape`/a11y rules.
  - `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.spec.ts`: Verify missing-fields chips render counts and trigger targeted enrichment.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/settings/components/legacy-notes-migration-modal/legacy-notes-migration-modal.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26A.4 `[x]` in `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` and commit with `feat(settings): add missing-fields audit panel and interactive legacy notes-to-synopsis helper`.
