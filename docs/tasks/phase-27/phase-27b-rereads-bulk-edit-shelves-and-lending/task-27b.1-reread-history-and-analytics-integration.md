# Task 27B.1: Multi-Read / Reread History & Analytics Integration

## Objective

Allow readers to reread favorite books without losing their original completion dates or distorting historical stats by introducing `Book.readHistory?: BookReadSession[]`, a 1-click _"Start Reread"_ action + collapsible past-reads timeline in `BookDetailModal`, and seamless integration with `ReadingStatsService` and `/stats`.

---

## Target Files & Line Pointers

- `src/app/domain/books/models/book.model.ts` _(L1–L170: add `BookReadSession` interface & optional `readHistory?: BookReadSession[]` on `Book`)_
- `src/app/domain/books/schemas/book.schema.ts` _(L1–L151: add `BookReadSessionSchema` & bounded `readHistory` array validation on `BookSchema`)_
- `src/app/domain/books/services/books.service.ts` _(L1–L333: add `startReread(bookId)`, `updateReadHistoryEntry(bookId, session)`, and `removeReadHistoryEntry(bookId, sessionId)`)_
- `src/app/domain/books/services/reading-stats.service.ts` _(count completed reread sessions in annual/period completion KPIs without double-counting unique library titles)_
- `src/app/features/analytics/services/analytics.service.ts` _(L1–L430: include `readHistory` completions in period-filtered completed counts & yearly comparisons)_
- `src/app/features/books/components/modals/book-detail-modal/` _(display read count badge, collapsible timeline of past reads with edit/delete, and *"Start Reread"* button for completed books)_
- `src/app/core/i18n/domains/books/` & `src/app/core/i18n/domains/analytics/`

---

## Implementation Plan

1. **Domain Model & Bounded Zod Schema (`@domain/books`):**
   - Define `BookReadSession { id: string; startDate?: string; finishDate: string; rating?: number; notes?: string }` and optional `readHistory?: BookReadSession[]` on `Book`.
   - Validate with `BookReadSessionSchema` (bounded `.max()` lengths on `notes`, `.max(50)` entries on `readHistory`, valid ISO date strings, rating bounds).
   - Preserve 100% backward compatibility when `readHistory` is `undefined`.
2. **Reread Workflow (`BooksService` & `BookDetailModal`):**
   - On completed books, offer _"Start Reread"_ in `BookDetailModal`: archives the current read (`startDate`, `finishDate`, `rating`) into `readHistory`, resets `status = 'reading'`, `currentPage = 0`, `startDate = today`, clears `finishDate`, and persists atomically.
   - Display a subtle read-count pill (e.g., `2×`) and a collapsible past-reads timeline inside `BookDetailModal` allowing users to edit or remove individual past read entries.
3. **Analytics & Unit Tests:**
   - Update annual goals & `/stats` period aggregations so a book finished in 2024 and reread in 2026 counts in both 2024 and 2026 completion KPIs without double-counting unique library titles in library composition totals.
   - Add unit tests covering `startReread()`, schema bounds, and multi-year analytics counting.

---

## Verification & Sync

- Run `npm run test:file` on modified specs (`books.service.spec.ts`, `reading-stats.service.spec.ts`, `analytics.service.spec.ts`, `book-detail-modal.spec.ts`).
- Run `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27/phase-27b-rereads-bulk-edit-shelves-and-lending/index.md` (Tier-1 sync) and commit (`feat(books): add multi-read history and reread analytics integration`).
