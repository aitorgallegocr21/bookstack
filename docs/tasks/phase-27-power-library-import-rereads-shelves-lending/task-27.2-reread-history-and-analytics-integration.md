# Task 27.2: Multi-Read / Reread History & Analytics Integration

## Objective

Allow readers to reread favorite books without losing their original completion dates or distorting historical stats by introducing `Book.readHistory?: BookReadSession[]`, a 1-click _"Start Reread"_ action in `BookDetailModal`, and seamless integration with `ReadingStatsService` and `/stats`.

---

## Target Files

- `src/app/features/books/models/book.model.ts` _(add `BookReadSession` interface & optional `readHistory?: BookReadSession[]`)_
- `src/app/features/books/schemas/book.schema.ts` _(Zod validation with bounded array length)_
- `src/app/features/books/services/books.service.ts` _(add `startReread(bookId)` archiving current `startDate`/`finishDate`/`rating` into `readHistory` and resetting `status: 'reading'`, `currentPage: 0`)_
- `src/app/features/books/components/book-detail-modal/` _(display read count badge, collapsible timeline of past reads, and *"Start Reread"* button for completed books)_
- `src/app/features/books/services/reading-stats.service.ts` & `src/app/features/analytics/services/analytics.service.ts` _(count completed reread sessions in annual/period completion KPIs)_
- `src/app/core/i18n/domains/books/` & `analytics/`

---

## Implementation Plan

1. **Domain Model & Schema:**
   - Define `BookReadSession { id: string; startDate?: string; finishDate: string; rating?: number; notes?: string }` and optional `readHistory?: BookReadSession[]` on `Book`.
   - Preserve 100% backward compatibility when `readHistory` is `undefined`.
2. **Reread Workflow:**
   - On completed books, offer _"Start Reread"_ in `BookDetailModal`: pushes the previous read into `readHistory`, sets `status = 'reading'`, `currentPage = 0`, `startDate = today`, clears `finishDate`, and persists atomically.
   - Allow editing or removing individual past read entries in `BookDetailModal`.
3. **Analytics & Unit Tests:**
   - Update annual goals & `/stats` period aggregations so a book finished in 2024 and reread in 2026 counts in both 2024 and 2026 without double-counting unique library titles.
   - Add unit tests covering `startReread()`, schema bounds, and multi-year analytics counting.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27-power-library-import-rereads-shelves-lending/index.md` (Tier-1 sync) and commit.
