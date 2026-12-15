# Task 25A.4: Direct Dashboard "Currently Reading" Shortcut to Inline Book Detail

- **Phase:** 25A — Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — focused component interaction, modal coordination, and unit tests

---

## Objective

Add a fast, intuitive, keyboard-accessible one-click shortcut from the Dashboard (`/`) **"Currently Reading"** hero card directly to the active book's `<app-book-detail-modal>` inline on `/`, without leaving the Dashboard or interfering with quick page progress updates, parallel read switching, or launching `/reader/:id`.

---

## Scope & Implementation Details

### 1. `CurrentlyReadingHeroComponent` Interactive Shortcut

- **Inspect & Edit:**
  - `src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.{ts,html}`
  - `src/app/core/i18n/domains/dashboard.i18n.ts`
- **Requirements:**
  - Add a `readonly openBookDetail = output<Book>();` event on `CurrentlyReadingHeroComponent`.
  - Make both the active book's **cover** and **title** semantic `<button type="button">` interactive triggers (with clear `aria-label` e.g. `"Ver detalles de <título>"` / `"View details for <title>"`, `focus-visible` ring, subtle cursor/underline hover cue under `@media (hover: hover)`, and strict `reducedMotion` compliance).
  - Add a compact, clear secondary action button/pill (e.g., `"Ver detalle"` / `"Details"` with `<svg [lucideIcon]>`) alongside existing hero actions so touch users on mobile (`320px–375px`) have an unmistakable $\ge 44\times44\text{px}$ tap target without crowding the quick page input or `"Leer ahora"` eBook button.
  - Ensure clicking parallel active read pills still switches the active hero book (`bookSelected.emit(book)`) as before, and clicking the page input / Save / Log / Read eBook buttons never accidentally triggers `openBookDetail`.

### 2. `DashboardPage` Inline Modal Coordination

- **Inspect & Edit:**
  - `src/app/features/dashboard/pages/dashboard-page/dashboard-page.{ts,html}`
- **Requirements:**
  - Wire `(openBookDetail)="handleSelectBook($event)"` on `<app-currently-reading-hero>` so `selectedBookForDetail` opens `<app-book-detail-modal>` inline on `/`.
  - Verify full parity inside `DashboardPage` when `<app-book-detail-modal>` is open:
    - Editing the book opens `<app-book-edit-modal>` (via `@defer`) and updates the hero reactively.
    - Logging a reading session, attaching/opening an eBook (`/reader/:id`), or deleting the book (with confirmation + Undo toast) keeps `primaryActiveBook()` and `selectedBookForDetail()` consistent without stale modal state.
  - Keep `DashboardPage` modal imports clean (`@defer` for secondary edit/attach modals if added) so initial bundle size does not grow.

---

## Verification & Tests

- **Component Tests:**
  - `src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.spec.ts`: Verify clicking cover, title, and details button each emit `openBookDetail` with the active book, while clicking page update, log session, parallel book switcher, or read eBook does NOT emit `openBookDetail`.
  - `src/app/features/dashboard/pages/dashboard-page/dashboard-page.spec.ts`: Verify `openBookDetail` opens `<app-book-detail-modal>` inline on `/` and reflects live book updates cleanly.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25A.4 `[x]` in `docs/tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md` and commit with `feat(dashboard): add direct currently-reading shortcut to inline book detail modal`.
