# Phase 26B: Discarded / Vetoed Books & Discontinued Sagas

- **Status:** Planned (Atomic Tasks Documented)
- **Planned Branch:** `feat/phase-26b-discarded-books-and-discontinued-sagas`
- **Target Version:** `v3.1.0` (combined release with Phase 26A)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Goal:** Introduce a clean 5th book status (`discarded` — _"Descartado"_) for unstarted books the user chooses not to read (vetoed or skipped), paired with a personal `userStatus` (`'active' | 'dropped'`) on sagas so users can discontinue a saga and cascade-move only its unstarted `pending` books to `discarded` without mislabeling them as `abandoned` (DNF), while keeping `/books`, `/series`, and `/stats` clutter-free and 100% reversible.

---

## Locked Design Decisions

1. **5th Book Status (`discarded` — _"Descartado"_ / _"Discarded"_) + Optional Reason:**
   - Distinct semantics from `abandoned`: `abandoned` = started and stopped (DNF); `discarded` = unstarted and intentionally excluded from reading plans.
   - Add optional `discardReason?: string` (`z.string().max(300).optional()`) to `Book` and `BookCreateDto`, with quick preset suggestions (_"Discontinued saga"_, _"No longer interested"_, _"Not for me"_) or short free text.
   - 100% reversible via a 1-click **"Reconsider / Move to Want to Read"** action that restores `status: 'pending'` and clears `discardReason`.
2. **Clutter-Free `/books` Isolation + Duplicate Veto Guard:**
   - `discarded` books are **hidden by default** in `/books` `"All"` view so they never pollute the active library or TBR.
   - Accessible anytime through their dedicated **`"Discarded"` / `"Descartados"`** status chip with live counter (and via direct search/deep-link if selected).
   - **Duplicate Detector Warning:** When adding a book via manual form, metadata search, or ISBN scanner, if a local match has `status === 'discarded'`, display a distinct warning banner showing the saved `discardReason` and a 1-click **"Reconsider & open"** action so users never accidentally re-buy or re-add a vetoed title.
3. **Discontinued Sagas (`SeriesMetadata.userStatus`: `'active' | 'dropped'`) with Opt-Out Cascade:**
   - Independent of `SeriesMetadata.publicationStatus` (`ongoing` | `completed` | `hiatus`), which tracks publishing state rather than reader intent.
   - In `SagaDetailModal`, **"Discontinue saga"** (`"No continuar saga"`) opens a confirmation prompt with a **checkbox checked by default** (when unstarted `pending` books exist): _"Move the X unstarted ('Want to Read') books in this saga to Discarded"_.
   - **Safety invariant:** Never alters `completed`, `reading`, or `abandoned` books in the saga. Bulk book status updates execute in a **single ACID batch** via `BooksService.updateMany()`.
   - Discontinued sagas suppress `nextBookToRead`, are excluded from `has-gaps` / active `reading` / `pending` filters, and get a dedicated **`"Discontinued"` / `"No continuadas"`** filter chip in `/series`.
   - Reversible via **"Resume saga"** (`"Retomar saga"`), which optionally restores the saga's `discarded` books back to `pending` via a default-checked checkbox.
4. **Clean Analytics (`/stats`) & Dashboard (`/`) Isolation:**
   - Exclude `discarded` books from TBR / Backlog ETA, DNF abandonment metrics, active completion ratios, and Hall of Fame / Top Books rankings so analytics strictly reflect real reading intentions and history.

---

## Atomic Task Breakdown

- [x] **[Task 26B.1: `discarded` Book Status, `discardReason`, `SeriesMetadata.userStatus` Domain, Zod & Portability](task-26b.1-discarded-status-and-series-user-status-domain-schema-portability.md)** — Extend `BookStatus`, `Book`, `SeriesMetadata`, Zod schemas, `BOOK_STATUS_CONFIG`, bilingual i18n, and lossless JSON/CSV/`.ZIP` backup portability.
- [x] **[Task 26B.2: `/books` Discarded Isolation, Reason/Reconsider UI & Duplicate Veto Guard](task-26b.2-catalog-discarded-isolation-reconsider-flow-and-duplicate-guard.md)** — Hide `discarded` books from default `"All"` view, add dedicated `"Discarded"` filter chip with counter, wire `discardReason` & 1-click **Reconsider** in `BookDetailModal`/forms, and surface discarded-book warnings in duplicate detection.
- [x] **[Task 26B.3: Discontinued Sagas (`/series`), ACID Cascade Prompt & Resume Saga Flow](task-26b.3-discontinued-sagas-ui-cascade-prompt-and-resume-flow.md)** — Update `series-aggregation.utils.ts`, add `"Discontinued"` filter chip in `/series`, and implement **Discontinue saga** (with default-checked unstarted-books cascade) & **Resume saga** in `SagaDetailModal`.
- [ ] **[Task 26B.4: Analytics/Dashboard Exclusion, E2E Regressions, Quality Gates & Tier-2 Release Sync](task-26b.4-analytics-exclusion-tbr-dnf-accuracy-and-e2e-tier2-sync.md)** — Exclude `discarded` books from TBR/ETA, DNF, and rankings in `/stats` & `/`, add multi-viewport Playwright E2E regressions, pass `verify:quiet` + `test:e2e`, bump `v3.1.0` (combined Phase 26A + 26B release), sync Tier-2 docs, and clean up the branch.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - Evaluate whether `/settings` needs any new toggle: no extra setting is required since the dedicated `"Discarded"` chip in `/books` and `"Discontinued"` chip in `/series` provide instant, discoverable control without Settings bloat. Ensure `defaultBookStatus` in `/settings?tab=catalog` keeps sensible defaults (`pending` | `reading` | `completed`, excluding `discarded`).
  - All status chips, badges, and confirmation modals MUST honor `html[data-reduced-motion='reduce']`, `@media (prefers-reduced-motion: reduce)`, and `adaptiveCoverTint`.
- **Anti-Regression Guardrails (`AGENTS.md` Section 6):**
  - Enforce explicit `.max(300)` on `discardReason` in `BookSchema` and strict `z.enum(['active', 'dropped'])` on `SeriesMetadataSchema.userStatus`.
  - Use single-transaction `BooksService.updateMany()` for saga cascade-discard and cascade-resume (never sequential `await storage.set()` loops).
  - Neutralize CSV Formula Injection (`=`, `+`, `-`, `@`) on `discardReason` in `csv-catalog.utils.ts`.
  - Every new `<input>`, `<select>`, checkbox, and `<textarea>` MUST declare `id` or `name`.
  - Preserve `@core` / `@shared` / `@domain` / `@features` layer boundaries.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Task 26B.4 must also pass `npm run test:e2e`.
- **Recommended Model Routing:**
  - **Gemini 4 Hydrogen (Medium):** Task 26B.1
  - **Gemini 4 Neon (Medium):** Tasks 26B.2, 26B.3
  - **Gemini 4 Neon (High):** Task 26B.4 (Analytics exclusion + E2E regressions + Tier-2 sync)
