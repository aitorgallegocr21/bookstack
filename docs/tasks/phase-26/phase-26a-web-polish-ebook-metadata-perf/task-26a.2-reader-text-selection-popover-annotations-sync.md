# Task 26A.2: In-Reader Text Selection Floating Popover for Quotes, Notes & Bookmarks

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — iframe selection geometry, `foliate-js` CFI resolution, and touch/tap-zone coordination

---

## Objective

Upgrade the in-reader selection workflow inside `/reader/:id` (`foliate-js`) so readers on both desktop and mobile touch devices can comfortably select text passages and save them via a clean floating action popover as a **Quote**, **Note**, or **Bookmark** (with optional quick comment), synced bidirectionally with `ReadingAnnotationsService` and `BookDetailModal`.

---

## Scope & Implementation Details

### 1. Selection Capture & Viewport Coordinate Mapping (`@features/reader/`)

- **Inspect & Edit:**
  - `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts`
  - `src/app/features/reader/utils/reader-iframe-gestures.utils.ts`
  - `src/app/features/reader/utils/reader-tap-zone.utils.ts`
  - `src/app/features/reader/models/reader.model.ts`
- **Requirements:**
  - Define a typed `ReaderTextSelection` payload (`text: string`, `cfi?: string`, `chapterLabel?: string`, `progressFraction?: number`, `anchorRect: { top: number; left: number; width: number; height: number }`).
  - Attach `selectionchange` / `mouseup` / `touchend` listeners inside the sanitized `foliate-js` iframe document (cleaned up via `DestroyRef` / iframe teardown to prevent leaks).
  - Translate iframe-relative `Range.getBoundingClientRect()` coordinates into host-viewport coordinates clamped safely inside the visible reader viewport (`100dvh`, safe-area insets on mobile).
  - Resolve the selection's exact CFI via `foliate-js` `view.getCFI(index, range)` when available, falling back gracefully to current reader CFI + `progressFraction`.
  - **Tap-Zone & Swipe Guard:** When a non-empty text selection is active, suppress `30%/40%/30%` tap-zone page turns and HUD toggle on the releasing tap/click so selecting text never accidentally flips pages. Dismissing or clearing the selection restores normal tap-zone behavior immediately.

### 2. Floating Selection Action Popover & Quick Note Input

- **Create / Edit:**
  - `src/app/features/reader/components/reader-selection-popover/reader-selection-popover.{ts,html}` (standalone `OnPush`)
  - `src/app/features/reader/pages/reader-page/reader-page.{ts,html}`
  - `src/app/features/reader/services/reader-persistence.service.ts`
  - `src/app/core/i18n/domains/reader.i18n.ts` (`es` & `en`)
- **Requirements:**
  - Render a compact, high-contrast floating popover anchored above (or below when near top edge) the selection rectangle with `>= 44px` touch targets on mobile:
    - **Save Quote** (`type: 'quote'`, stores selected text immediately with subtle confirmation toast).
    - **Add Note** (`type: 'note'`, expands an inline quick-comment `<textarea id="reader-selection-note" name="readerSelectionNote">` pre-linked to the selected passage + CFI, with **Save** / **Cancel**).
    - **Bookmark** (`type: 'bookmark'`, saves CFI location using the trimmed selection snippet as label).
  - Dismiss popover on `Escape`, page turn, scroll, or outside click, and clear the iframe selection after saving.
  - Honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` on popover appearance.
  - Persist through `ReadingAnnotationsService` so newly created items appear immediately in the Reader Bookmarks/Annotations drawer and in `BookDetailModal`.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/reader/utils/reader-tap-zone.utils.spec.ts` (or `reader-iframe-gestures.utils.spec.ts`): Verify non-empty text selection suppresses tap-zone navigation and viewport clamping keeps anchor coordinates inside bounds.
  - `src/app/features/reader/components/reader-selection-popover/reader-selection-popover.spec.ts`: Verify Quote, Note (with quick comment), and Bookmark emissions, `Escape` dismissal, and explicit `id`/`name` on the note `<textarea>`.
  - `src/app/features/reader/pages/reader-page/reader-page.spec.ts`: Verify saving from the selection popover persists into `ReadingAnnotationsService` with CFI and progress metadata.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/reader/components/reader-selection-popover/reader-selection-popover.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26A.2 `[x]` in `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` and commit with `feat(reader): add floating text selection popover for quotes, notes and bookmarks`.
