# Task 27.1: Goodreads, StoryGraph & Calibre CSV Import Presets

## Objective

Let readers migrate their existing libraries from **Goodreads**, **The StoryGraph**, or **Calibre** into BookStack in seconds by auto-detecting their CSV header signatures and mapping ratings, ISBNs, read dates, statuses, shelves/tags, and page counts cleanly into `Book` records.

---

## Target Files

- `src/app/features/settings/utils/csv-external-presets.utils.ts` _(new pure preset detectors & row mappers for Goodreads, StoryGraph, and Calibre)_
- `src/app/features/settings/utils/csv-external-presets.utils.spec.ts`
- `src/app/features/settings/utils/csv-catalog.utils.ts` _(delegate to detected preset before generic fallback)_
- `src/app/features/settings/components/data-portability-section/` _(show detected preset badge in Import Preview)_
- `src/app/core/i18n/domains/settings/`

---

## Implementation Plan

1. **Preset Auto-Detection:**
   - **Goodreads:** Detect `Book Id`, `Exclusive Shelf`, `My Rating`, `Date Read`, `Number of Pages`, `ISBN13` (stripping Goodreads' `="978..."` Excel formula wrappers!).
   - **The StoryGraph:** Detect `Read Status`, `Star Rating`, `Last Date Read`, `Moods`, `Tags`, `ISBN/UID`.
   - **Calibre:** Detect `title`, `authors`, `isbn`, `series`, `series_index`, `tags`, `rating`, `publisher`.
2. **Lossless Field Mapping:**
   - Map statuses (`read` $\to$ `completed`, `currently-reading` $\to$ `reading`, `to-read` $\to$ `pending`, `did-not-finish` $\to$ `abandoned`), half-star ratings (StoryGraph) clamped to BookStack bounds, bookshelves/tags into normalized `genre`/`shelves`, and dates into `YYYY-MM-DD`.
3. **Import Preview Feedback & Tests:**
   - Display a subtle pill (`Detected format: Goodreads CSV`) in the Import Preview modal.
   - Add unit tests with realistic anonymized CSV fixtures for Goodreads, StoryGraph, and Calibre.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/utils/csv-external-presets.utils.spec.ts` and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-27-power-library-import-rereads-shelves-lending/index.md` (Tier-1 sync) and commit.
