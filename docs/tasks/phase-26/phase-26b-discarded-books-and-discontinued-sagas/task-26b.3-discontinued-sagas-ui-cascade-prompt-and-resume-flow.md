# Task 26B.3: Discontinued Sagas (`/series`), ACID Cascade Prompt & Resume Saga Flow

- **Phase:** 26B — Discarded / Vetoed Books & Discontinued Sagas
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — series aggregation state machine, ACID batch cascade, and modal UX

---

## Objective

Allow readers to mark a saga as **Discontinued** (`SeriesMetadata.userStatus = 'dropped'`) from `SagaDetailModal` with a default-checked opt-out prompt that moves only unstarted (`pending`) books in that saga to `discarded` via a single ACID batch, silence active next-book/gap prompts for discontinued sagas, and support a reversible **Resume saga** flow.

---

## Scope & Implementation Details

### 1. Saga Aggregation & Filter Semantics (`@domain/series/` & `@features/series/`)

- **Inspect & Edit:**
  - `src/app/domain/series/models/series.model.ts`
  - `src/app/domain/series/utils/series-aggregation.utils.ts`
  - `src/app/domain/series/services/series.service.ts`
  - `src/app/features/series/components/series-toolbar/series-toolbar.{ts,html}`
  - `src/app/features/series/components/saga-bento-card/saga-bento-card.{ts,html}`
  - `src/app/features/series/pages/series-page/series-page.{ts,html}`
- **Requirements:**
  - Add `discardedCount: number` and `isDropped: boolean` to `SagaAggregation`, extend `statusCategory` to `'reading' | 'completed' | 'pending' | 'dropped'`, extend `SagaFilterStatus` to include `'dropped'`, and add `dropped: number` to `SagaStatusCounts`.
  - When `metadata?.userStatus === 'dropped'`:
    - Set `statusCategory = 'dropped'` and `nextBookToRead = null`.
    - Exclude the saga from `has-gaps`, `reading`, and `pending` filter tabs so it never nags the user about missing volumes or next reads.
    - Keep `completedCount`, `abandonedCount`, `readPages`, and `averageRating` accurate based on the books the user actually read.
  - Exclude `discarded` books from `nextBookToRead` calculation even on active sagas (so a single skipped spin-off volume does not block the real next volume).
  - Add a **`"Discontinued"` / `"No continuadas"`** filter chip with live counter in `SeriesToolbarComponent` and render a subtle muted **"Discontinued"** badge on `SagaBentoCardComponent` when `saga.isDropped` is `true`.

### 2. Discontinue Saga & Resume Saga Flows (`SagaDetailModalComponent`)

- **Inspect & Edit:**
  - `src/app/features/series/components/saga-detail-modal/saga-detail-modal.{ts,html}`
- **Requirements:**
  - **Discontinue Saga Action (when `!saga.isDropped`):**
    - Add a clean **"Discontinue saga"** button (`>= 44px` touch target) in `SagaDetailModalComponent`.
    - Opening it displays a focused inline confirmation panel or lightweight modal dialog showing:
      - Clear explanation that the saga will move to **Discontinued** (and can be resumed anytime).
      - When `saga.pendingCount > 0`, a checkbox (`id="saga-cascade-discard-pending" name="cascadeDiscardPending"`, **checked by default**): _"Move the X unstarted ('Want to Read') books in this saga to Discarded"_ — explicitly noting that completed, reading, and abandoned books will remain untouched.
    - On confirm:
      1. Persist `SeriesMetadata.userStatus = 'dropped'` via `SeriesService.saveSeriesMetadata(...)`.
      2. If the checkbox is checked and `pending` books exist, update all `book.status === 'pending'` books in the saga to `{ status: 'discarded', discardReason: <localized 'Discontinued saga' reason> }` in **one ACID batch** via `BooksService.updateMany()`.
      3. Show a clear confirmation toast.
  - **Resume Saga Action (when `saga.isDropped`):**
    - Render a muted **"Discontinued saga"** banner in `SagaDetailModalComponent` with a prominent **"Resume saga"** button.
    - When the saga contains `discarded` books (`saga.discardedCount > 0`), prompt with a checkbox (`id="saga-cascade-restore-discarded" name="cascadeRestoreDiscarded"`, **checked by default**): _"Restore the X discarded books in this saga to 'Want to Read'"_.
    - On confirm: persist `userStatus = 'active'` and, if checked, batch-restore those `discarded` books to `{ status: 'pending', discardReason: undefined }` via `BooksService.updateMany()`.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/domain/series/utils/series-aggregation.utils.spec.ts`: Verify `isDropped` sets `statusCategory = 'dropped'`, suppresses `nextBookToRead`, excludes from `has-gaps`, counts `discardedCount`, and skips individual `discarded` volumes when computing `nextBookToRead` on active sagas.
  - `src/app/features/series/components/saga-detail-modal/saga-detail-modal.spec.ts`: Verify **Discontinue saga** with checkbox ON moves only `pending` books to `discarded` via `BooksService.updateMany()` (never touching `completed`, `reading`, or `abandoned`), verify checkbox OFF leaves books untouched, and verify **Resume saga** restores `userStatus = 'active'` and optionally restores `discarded` books to `pending`.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/domain/series/utils/series-aggregation.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26B.3 `[x]` in `docs/tasks/phase-26/phase-26b-discarded-books-and-discontinued-sagas/index.md` and commit with `feat(series): add discontinued sagas with ACID unstarted-books cascade and resume flow`.
