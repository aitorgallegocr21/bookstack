# Task 28A.4: Discarded Books Parity in `/books` `"All"` & Mobile `BookDetailModal` Loan Relocation

## Objective

1. Include `discarded` books in the `/books` `"All"` status filter and `"All"` counter (preserving their distinct `discarded` badge and dedicated `"Discarded"` filter chip) while keeping `discarded` books strictly excluded from `/stats` analytics, TBR/ETA forecasts, rankings, and active Dashboard (`/`) KPIs.
2. Relocate the physical **Lend** action button in `BookDetailModalComponent` on mobile (`< 640px`) inline into the secondary CTA row alongside `Edit` (and `Reread` / `Discard` when applicable) so it no longer consumes a standalone vertical line.

---

## Target Files & Line Pointers

- `src/app/features/books/utils/catalog-filter.utils.ts` _(L345–L360 status filtering, L430–L460 `computeStatusCounts()`)_
- `src/app/features/books/services/catalog-filter.service.ts` _(L95–L115 `filteredBooks` / `status === 'all'` handling)_
- `src/app/features/books/utils/catalog-filter.utils.spec.ts` & `src/app/features/books/services/catalog-filter.service.spec.ts`
- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.html` _(L165–L300 CTA stack & Loan trigger button)_
- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`

---

## Implementation Plan

1. **Include `discarded` in `/books` `"All"` Filter & Counter:**
   - In `catalog-filter.utils.ts`:
     - Update `filterCatalogBooks()` (around L351) so when `criteria.status === 'all'`, `discarded` books are **not** filtered out.
     - Update `computeStatusCounts()` (around L447) so `counts.all` includes `discarded` books (matching the total count of books shown under `"All"`), while `counts.discarded` still tracks discarded books individually for the `"Discarded"` chip.
   - In `catalog-filter.service.ts`:
     - Update `filteredBooks` (around L103) so `status === 'all'` returns all books matching secondary filters without stripping `book.status === 'discarded'`.
   - **Strict Analytics & Dashboard Exclusion Guard:** Verify `AnalyticsService`, `ReadingStatsService`, and Dashboard active KPIs continue to exclude `discarded` books (do NOT alter analytics exclusion rules; run existing analytics specs to prove parity).
2. **Relocate Mobile `BookDetailModal` Lend Button:**
   - In `book-detail-modal.html` (lines 190–225 & the standalone Lend button block below line 275):
     - Move the `"Lend"` / `"Prestar"` trigger button (shown when `!currentBook.loan && !isLendFormOpen()`) into the secondary CTA row alongside `Edit` (and `Reread` / `Discard` when applicable) on mobile (`< lg`), or keep it seamlessly integrated in that flex-wrap secondary action group with `min-h-[44px]` so mobile viewports save a full vertical row.
     - Preserve the active `detail-loan-banner` and the expandable `detail-lend-form` section immediately below the CTA stack, and keep `data-testid="detail-lend-btn"` intact for unit & E2E tests.
     - Ensure desktop (`lg+`) vertical rail ergonomics remain clean and symmetric, with zero horizontal overflow at `320px–375px`.
3. **Unit & Regression Tests:**
   - Update/add assertions in `catalog-filter.utils.spec.ts` and `catalog-filter.service.spec.ts` proving `"All"` includes `discarded` books and `counts.all` includes them, while `"Discarded"` filters exclusively to `discarded`.
   - Add/update a test in `book-detail-modal.spec.ts` confirming `detail-lend-btn` renders inside the secondary CTA container when unlent, opens `detail-lend-form`, and hides when `book.loan` is active.
   - Run analytics specs (`analytics.service.spec.ts` / `reading-stats.service.spec.ts`) to confirm `discarded` remains excluded from `/stats`.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/utils/catalog-filter.utils.spec.ts`
- Run `npm run test:file -- src/app/features/books/services/catalog-filter.service.spec.ts`
- Run `npm run test:file -- src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`
- Run `npm run verify:quiet`
- Mark Task 28A.4 `[x]` in `docs/tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md` and commit (`feat(books): include discarded books in catalog All filter and compact mobile lend button`).
