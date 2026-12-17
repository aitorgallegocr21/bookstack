# Task 27C.2: `BookDetailModal` Spatial Editorial Redesign (Mobile Cover-Side Hero + Wide 2-Column Desktop)

## Objective

Eliminate wasted horizontal whitespace next to the book cover on mobile and transform `BookDetailModal` on desktop into a spacious, editorial 2-column layout (`max-w-5xl`) that surfaces cover, progress, lending, eBook, and quick actions alongside synopsis, notes, reread history, and annotations with dramatically less vertical scrolling.

---

## Target Files & Line Pointers

- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.html` _(L1–L763: modal container width, cover-tinted hero, 2-column desktop grid, mobile horizontal hero)_
- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.ts` _(verify any layout helpers / signals)_
- `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts` _(preserve all existing assertions & add spatial layout checks)_

---

## Implementation Plan

1. **Mobile Hero Fix (`320px–639px`):**
   - Replace the stacked `flex-col` hero where the `w-28` cover sat alone with empty space to its right.
   - Use a balanced horizontal identity header on mobile (`flex flex-row items-start gap-4`) placing a crisp `w-24` (`2:3`) cover on the left and the title, author, rating badge, saga pill, and compact status/format chips on the right (`min-w-0 flex-1`).
   - Place full-width action buttons (`Read eBook`, `Log Reading`, `Start Reread`, `Discard`) and compact metadata pills cleanly beneath the horizontal header with `>= 44px` touch targets and zero horizontal overflow down to `320px`.
2. **Wide Editorial 2-Column Desktop Layout (`lg:` / `xl:`):**
   - Expand the modal panel from `max-w-2xl` (`672px`) to `max-w-5xl` (`1024px`, `lg:max-h-[88dvh]`).
   - Implement an asymmetric 2-column grid (`lg:grid lg:grid-cols-[310px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]`):
     - **Left Editorial Rail (`border-b lg:border-b-0 lg:border-r border-subtle`, tinted hero backdrop):**
       - Prominent book cover (`w-40` centered or framed cleanly) + primary CTA stack (`Read eBook`, `Log Reading`, `Start Reread`, `Edit`, `Discard`/`Reconsider`).
       - Compact Reading Progress card (progress bar, pages/percentage, quick page/status context).
       - Compact Physical Loan banner / _"Lend book"_ control (`detail-loan-banner`, `detail-lend-form`, `detail-lend-book-btn`).
       - Compact eBook attachment card (`detail-ebook-section`).
     - **Right Editorial Content Column (independent smooth scroll on desktop `lg:overflow-y-auto`):**
       - Title, author, rating stars/pill, saga link, genres & custom shelves (`detail-shelves-list`), and concise metadata strip (ISBN, publisher, year, start/end dates, read count pill).
       - Discarded banner (when applicable).
       - Synopsis (`detail-synopsis-section`), Personal Notes (`detail-notes-section`), Reread History (`<app-book-read-history-section>`), Reading Sessions history, and `@defer (on viewport)` Annotations & Quotes (`<app-book-annotations-section>`).
3. **Preserve All Existing `data-testid`, A11y & Performance Invariants:**
   - Keep `ChangeDetectionStrategy.OnPush`, `@defer (on viewport)` on annotations, zero `backdrop-blur` on full-screen backdrop, `data-book-tint-active` honoring `adaptiveCoverTint`, and `reducedMotion` compliance.
   - Keep every existing `data-testid` (`detail-start-reread-btn`, `detail-shelves-list`, `detail-loan-banner`, `detail-ebook-card`, `detail-synopsis-section`, etc.) intact.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`
- Run `npm run verify:quiet`
- Run `npx playwright test tests/e2e/books-flow.spec.ts tests/e2e/phase-27b-power-library.spec.ts tests/e2e/annotations-and-quote-cards.spec.ts`
- Mark Task 27C.2 `[x]` in `docs/tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md` and commit (`feat(books): redesign BookDetailModal with mobile horizontal hero and wide 2-column desktop layout`).
