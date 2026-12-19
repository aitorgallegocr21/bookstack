# Task 28C.5: Full Reading Sessions History Modal (`5,000+` Windowed Logs)

- **Phase:** Phase 28C
- **Recommended Model:** Gemini Helium (High)
- **Status:** Pending

---

## Objective

Create a lazy-loaded `@defer` **All Reading Sessions** modal accessible from Dashboard Recent Activity (`/`) and `/stats`, supporting instant book search, year/date-range filtering, progressive `IntersectionObserver` windowing for `5,000+` sessions, and direct Edit/Delete actions with 5-second Undo toast parity.

---

## Target Files & Line Pointers

- `src/app/shared/components/reading-sessions-history-modal/` _(new, standalone `OnPush`, `@defer`)_ — modal with search input (`120ms` debounced), year `<app-ui-select>`, optional From/To date filters, summary strip (total sessions, pages, minutes in active filter), `IntersectionObserver` progressive windowing (`50` items/batch), and per-row Edit & Delete actions
- `src/app/features/dashboard/components/recent-activity-feed/recent-activity-feed.ts` (add **"View all sessions"** / **"Ver todo el historial"** button opening `@defer` modal)
- `src/app/features/dashboard/pages/dashboard-page/` (host `@defer` modal trigger or delegate from `RecentActivityFeedComponent`)
- `src/app/features/analytics/pages/stats-page/` & `src/app/features/analytics/components/layout/analytics-header/` (add **"Session history"** / **"Historial de sesiones"** trigger opening `@defer` modal, optionally pre-filtered to the active `/stats` year)
- `src/app/features/books/components/modals/reading-log-editor-modal/` (reuse existing editor modal for inline session edits)
- `src/app/domain/books/services/reading-log.service.ts` (verify delete + `UndoHistoryService` 5-second Undo parity)
- `src/app/core/i18n/domains/` (`dashboard`, `stats`, `books`, `common` in `es` & `en`)

---

## Requirements

1. **Performance at Scale (`5,000+` Sessions):**
   - Pre-index book lookup `Map<string, Book>` in a `computed()` signal so rendering rows is $O(1)$ per row.
   - Sort logs once by ISO `date` descending (lexicographic string comparison — never `new Intl.*` or `Date` allocation inside `.sort()`).
   - Render progressively in batches of `50` rows using `IntersectionObserver` sentinel (plus a fallback "Load more" button for accessibility/reduced-motion), applying `content-visibility: auto` on list items.
   - Debounce book title/author search by `120ms` and short-circuit when no filters are active.
2. **Filtering & Summary:**
   - Filters: Book title/author search (`id` + `name` required), Year selector (`All years` + available log years via `<app-ui-select>`), optional Start Date / End Date inputs (`id` + `name` required), and 1-click **Clear filters** button.
   - Display a compact summary bar showing filtered session count, total pages read, and total duration (formatted via memoized `date-formatter.ts`).
3. **Edit & Delete with Undo Parity:**
   - Each session row resolves cover via `ResolveCoverPipe` (`loading="lazy" decoding="async"`), displays book title, formatted date, pages read, and duration (if present).
   - **Edit** opens the existing `ReadingLogEditorModal` pre-populated with the log.
   - **Delete** removes the log via `ReadingLogService` and registers the 5-second `UndoHistoryService` toast so accidental deletions can be restored immediately (syncing `Book.currentPage` bidirectionally).
4. **A11y & Responsive Safety:**
   - Zero horizontal overflow at `320px–375px`; `>= 44x44px` touch targets; `UiStateService` ref-counted scroll lock; Escape key dismissal; `100dvh` safe max-height with `.modal-scroll-area`.

---

## Verification

- Unit/component tests in `reading-sessions-history-modal.spec.ts`: filtering by search/year/date range, progressive batching (`> 50` logs), Edit emit/open, Delete + Undo restoration, and empty-state rendering.
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` for new modal.
