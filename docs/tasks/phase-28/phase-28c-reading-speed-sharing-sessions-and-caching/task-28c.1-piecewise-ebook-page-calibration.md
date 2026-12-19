# Task 28C.1: Smart Piecewise Multi-Anchor eBook-to-Physical Page Calibration & Physical-Prevails Fix

- **Phase:** Phase 28C
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Pending

---

## Objective

Fix the physical-page overwrite bug when adjusting an eBook position and exiting `/reader/:id`, and replace naive global linear fraction-to-page projection with a Zod-validated, multi-anchor piecewise linear calibration engine (`Book.ebook.pageAnchors`).

---

## Target Files & Line Pointers

- `src/app/domain/books/models/ebook.model.ts` (L16–L35 — add `EbookPageAnchor` interface and optional `pageAnchors?: EbookPageAnchor[]` on `EbookSummary`)
- `src/app/domain/books/schemas/ebook.schema.ts` (L1–L24 — add `EbookPageAnchorSchema` and bounded `.max(20)` `pageAnchors` array on `EbookSummarySchema`)
- `src/app/features/reader/utils/reader-progress.utils.ts` (L1–L92 — add `upsertPageAnchor`, `projectFractionWithAnchors`, and update `projectFractionToPage` callers)
- `src/app/features/reader/services/reader-persistence.service.ts` (L110–L260, L320–L400 — preserve physical `currentPage` when exiting without post-anchor reading; project via `projectFractionWithAnchors`)
- `src/app/features/reader/pages/reader-page/reader-page.ts` (L260–L400, L665–L710 — update `confirmAdjustedPosition()`, anchor creation, calibration reset handler, and session delta projection)
- `src/app/features/reader/components/reader-hud/reader-hud.ts` (HUD calibration anchor count badge & reset button in adjust-position banner)
- `src/app/features/books/components/modals/ebook-attach-modal/` (clear `pageAnchors` when replacing an attached eBook binary with a different file)
- `src/app/core/i18n/domains/` (`reader` domain in `es` & `en` for anchor count pill and reset calibration button)

---

## Requirements

1. **Physical-Prevails Bugfix:**
   - When the user confirms an adjusted eBook position (`confirmAdjustedPosition()`), record an anchor `{ fraction: currentLoc.fraction, physicalPage: currentBook.currentPage, updatedAt: new Date().toISOString() }` and mark the session baseline at `currentBook.currentPage` without altering `currentBook.currentPage`.
   - If the user exits `/reader/:id` (`finalizeSession()` / `flushProgress()`) without advancing further in the eBook (same fraction/CFI or zero post-anchor movement), `Book.currentPage` MUST remain untouched (never overwritten by `Math.round(fraction * totalPages)`).
2. **Multi-Anchor Schema & Portability:**
   - Define `EbookPageAnchor { fraction: number; physicalPage: number; updatedAt: string }` with Zod bounds (`fraction` `0..1`, `physicalPage` `>= 0` integer, `updatedAt` ISO string, max `20` anchors per book).
   - Because `pageAnchors` lives on `Book.ebook`, ensure JSON and `.ZIP` backup export/import preserve it losslessly without schema stripping.
   - `upsertPageAnchor(anchors, newAnchor, totalPages)`: replaces any existing anchor within `±0.005` fraction or matching `physicalPage`, sorts ascending by `fraction`, enforces monotonic non-decreasing `physicalPage`, and caps length at `20` (evicting oldest interior anchor if exceeded).
3. **Piecewise Linear Projection (`projectFractionWithAnchors`):**
   - Given `fraction`, `totalPages`, and optional `anchors[]`:
     - If `!anchors?.length`, fall back to `projectFractionToPage(fraction, totalPages)`.
     - Build sorted control points including virtual endpoints `(0, 0)` and `(1, totalPages)` (clamping `fraction >= 0.99` to `totalPages`).
     - Locate bracketing points `(f0, p0)` and `(f1, p1)` and interpolate `Math.round(p0 + ((fraction - f0) / (f1 - f0)) * (p1 - p0))`, clamped monotonically to `[p0, p1]` and `[0, totalPages]`.
     - If `fraction` exactly matches an anchor (within `1e-4`), return `anchor.physicalPage` verbatim.
4. **Reader HUD Feedback & Reset:**
   - Display a discreet calibration pill (e.g., `2 anclas` / `2 anchors`) when `pageAnchors.length > 0` inside the adjust-position controls, plus a 1-click **Reset calibration** action that clears `pageAnchors` and persists via `BooksService.update()`.
   - When attaching/replacing an eBook file in `ebook-attach-modal`, clear `pageAnchors` so stale edition offsets never corrupt the new file.

---

## Verification

- Unit tests in `reader-progress.utils.spec.ts`: exact anchor hit, multi-anchor frontmatter/backmatter piecewise interpolation, monotonic clamping, near-duplicate replacement, max-20 cap, and empty-anchor fallback.
- Regression tests in `reader-persistence.service.spec.ts` & `reader-page.spec.ts`: `confirmAdjustedPosition()` followed immediately by `finalizeSession()` preserves `Book.currentPage` verbatim; reading forward after anchoring projects smoothly using anchors.
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `docs/tasks/phase-28/phase-28c-reading-speed-sharing-sessions-and-caching/index.md`.
