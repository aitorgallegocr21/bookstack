# Task 22B.4: Exact CFI Resume, Physical-Page Projection & Automatic Reading Session Timer

- **Phase:** [Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking](index.md)
- **Status:** Pending
- **Goal:** Connect the integrated reader directly to BookStack's core tracking and analytics engines: persist exact CFI + `progressFraction`, project progress cleanly onto `Book.currentPage` (preserving physical `totalPages`), and automatically record active reading sessions (`ReadingLog`) with accurate `pagesRead` and `timeSpentMinutes`.

---

## Target Files & Line Pointers

- `src/app/features/reader/utils/reader-progress.utils.ts` _(New)_ — Pure helpers: `projectFractionToPage(fraction, totalPages)`, `computeSessionPagesDelta(startPage, endPage)`, and `shouldFlushReadingSession(activeSeconds, pagesDelta)`.
- `src/app/features/reader/utils/reader-progress.utils.spec.ts` _(New)_ — Unit tests covering edge cases (`0%`, `100%`, physical `totalPages = 480` vs. eBook estimate, backward paging, sub-minute sessions).
- `src/app/features/reader/services/reader-session-tracker.service.ts` _(New)_ — Signal-backed active session tracker:
  - Tracks active reading seconds while `/reader/:id` is open.
  - Automatically pauses when `document.visibilityState === 'hidden'` or after 3 minutes of zero user interaction (pointer/key/page turn), and resumes immediately on next interaction.
  - Flushes/merges a `ReadingLog` entry for today via `ReadingLogService` when leaving `/reader/:id`, closing the tab (`pagehide`), or after periodic safe checkpoints—respecting `AppPreferences.ebookAutoLogSessions` and `AppPreferences.trackReadingTime`.
- `src/app/features/reader/services/reader-session-tracker.service.spec.ts` _(New)_ — Unit tests using fake timers (`vi.useFakeTimers()`) verifying visibility pause, inactivity pause, daily log merging, and preference toggles.
- `src/app/features/reader/pages/reader-page/` — Wire debounced CFI + `progressFraction` persistence (`BooksService.updateBook`), `Book.currentPage` projection, automatic status transitions (`pending` $\to$ `reading` on first page turn; optional completion prompt/transition at $\ge 99\%$ / end of book), and `ReaderSessionTrackerService` lifecycle.

---

## Functional & Architectural Requirements

1. **Exact Resume + Physical Page Integrity:**
   - On opening `/reader/:id`, resume directly at `book.ebook.lastCfi` (falling back to `book.ebook.progressFraction`, or projecting `book.currentPage / book.totalPages` if the user previously logged physical pages before opening the eBook for the first time!).
   - As the user reads, persist `lastCfi` and `progressFraction` (debounced ~800 ms + immediate flush on exit) and update `Book.currentPage = projectFractionToPage(fraction, book.totalPages)` without ever altering `Book.totalPages`.
2. **Smart Active Session Logging (`ReadingLog`):**
   - When `ebookAutoLogSessions` is `true` and the user has read at least `1` projected page OR spent $\ge 1$ active minute:
     - Compute `pagesRead = Math.max(0, endPage - startPage)` and `timeSpentMinutes = trackReadingTime ? Math.round(activeSeconds / 60) : 0`.
     - If a reader-generated `ReadingLog` already exists for the same `bookId` and today's date, cleanly merge (`pagesRead += delta`, `timeSpentMinutes += minutes`) rather than spamming duplicate log entries for every brief pause.
   - When `ebookAutoLogSessions` is `false`, still persist `lastCfi`, `progressFraction`, and `Book.currentPage`, without creating `ReadingLog` entries.
   - Show a subtle, non-intrusive toast/indicator on exit when a session is logged (e.g., `"Sesión guardada: +14 págs · 18 min"`).
3. **Analytics Integration (`/stats`):**
   - Because logged sessions are standard `ReadingLog` records with `timeSpentMinutes`, they automatically unlock and enrich `/stats` reading speed (`pp/h`), weekday habits, and the 365-day activity heatmap with zero extra plumbing.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/reader/utils/reader-progress.utils.spec.ts`.
- Run `npm run test:file -- src/app/features/reader/services/reader-session-tracker.service.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22B.4 checkbox in `docs/tasks/phase-22b-integrated-ebook-reader/index.md` (Tier 1 sync).
