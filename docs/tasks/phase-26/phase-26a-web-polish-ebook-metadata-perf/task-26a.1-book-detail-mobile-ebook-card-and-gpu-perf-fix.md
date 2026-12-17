# Task 26A.1: Book Detail Mobile eBook Card Redesign & GPU/CPU Performance Fix

- **Phase:** 26A — Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — well-specified layout, `@defer`, and render-path optimization

---

## Objective

Fix the mobile layout of the attached eBook card inside `BookDetailModalComponent` (`320px–639px`) and resolve the hardware GPU/CPU spike observed while `BookDetailModalComponent` is open.

---

## Scope & Implementation Details

### 1. Mobile-First Attached eBook Card Layout (`320px–639px`)

- **Inspect & Edit:**
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.html`
- **Requirements:**
  - Stack the attached eBook metadata row (`format` badge, truncated/readable filename, file size, sync progress) cleanly above the action buttons on mobile viewports (`< sm`), transitioning to a balanced horizontal layout on `sm:` and above.
  - Render **Replace** and **Remove** actions in a balanced `grid-cols-2 gap-2` row on mobile with `min-h-[44px]` touch targets (WCAG 2.1 AA), ensuring zero text clipping, zero awkward wrapping, and zero horizontal overflow down to `320px`.
  - Ensure all icons use `<svg [lucideIcon]>` with `aria-hidden="true"` and clear accessible labels.

### 2. Book Detail Modal GPU/CPU Performance & Hygiene Fix

- **Inspect & Edit:**
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.ts`
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.html`
  - `src/styles.css` (only if shared modal scrim utility needs refinement)
- **Requirements:**
  - **Compositor Scrim Optimization:** Replace the full-viewport `backdrop-blur-sm` (`backdrop-filter: blur(...)`) backdrop on `BookDetailModalComponent` with a GPU-light translucent scrim (e.g., `bg-slate-950/60 dark:bg-slate-950/75`) so scrolling modal content over dense catalog cards does not force continuous full-screen GPU backdrop re-compositing. Ensure `reducedMotion` disables any entrance transition cleanly.
  - **Defer Below-the-Fold Annotations Section:** Wrap `<app-book-annotations-section>` in `@defer (on viewport)` (or `@defer (on idle)`) with a lightweight `@placeholder` skeleton so opening `BookDetailModalComponent` avoids an eager mount/layout spike for books with many annotations.
  - **Remove `CommonModule`:** Remove the leftover `CommonModule` import from `book-detail-modal.ts` (enforcing `AGENTS.md` Section 6 anti-regression guardrail).
  - **Lightweight Log Sorting:** Replace repeated `new Date(a.date).getTime()` / `new Date(b.date).getTime()` allocations inside `bookLogs` `.sort()` with fast ISO date string comparison (`b.date.localeCompare(a.date)` or direct string relational comparison `a.date < b.date ? 1 : a.date > b.date ? -1 : 0`) plus deterministic `createdAt` tie-breaker.
  - **Guardrail Check:** Verify no `transition-all` classes or uncached `new Intl.*` calls exist in `book-detail-modal.{ts,html}`.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`:
    - Verify `bookLogs` renders logs in descending chronological order with deterministic tie-breaking.
    - Verify the attached eBook card renders filename, format badge, size, and accessible **Replace** / **Remove** buttons cleanly.
    - Add a regression assertion confirming the modal backdrop does not apply `backdrop-blur-sm` and `<app-book-annotations-section>` mounts via deferred block.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/books/components/modals/book-detail-modal/book-detail-modal.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 26A.1 `[x]` in `docs/tasks/phase-26/phase-26a-web-polish-ebook-metadata-perf/index.md` and commit with `perf(books): optimize BookDetailModal GPU scrim, defer annotations and fix mobile eBook card`.
