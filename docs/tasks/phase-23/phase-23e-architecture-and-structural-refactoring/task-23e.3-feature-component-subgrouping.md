# Task 23E.3: Feature Component Sub-Grouping (`books/components/` & `analytics/components/`)

## Objective

Improve vertical navigability and visual clarity in BookStack's two largest feature component folders by grouping flat sibling directories into cohesive semantic sub-folders (`cards/`, `modals/`, `form/`, `catalog/` for `books`; `layout/`, `modals/`, `widgets/` for `analytics`), preserving git history and Angular `@defer` chunking behavior.

---

## Target Files & Line Pointers

### 1. `src/app/features/books/components/` (15 components -> 4 semantic groups)

- **`cards/`:**
  - `book-grid-card/`
  - `book-detailed-card/`
  - `book-compact-row/`
- **`modals/`:**
  - `book-create-modal/`
  - `book-edit-modal/`
  - `book-detail-modal/`
  - `catalog-advanced-filters-modal/`
  - `ebook-attach-modal/`
  - `reading-log-editor/` _(`<dialog>` modal used by `books-page`, `book-detail-modal`, `dashboard-page`, `series-page`)_
- **`form/`:**
  - `book-form-fields/`
  - `cover-picker/`
  - `tag-chips-input/`
  - `isbn-scanner/`
  - `book-metadata-lookup/`
- **`catalog/`:**
  - `catalog-toolbar/`

### 2. `src/app/features/analytics/components/` (19 components -> 3 semantic groups)

- **`layout/`:**
  - `analytics-header/`
  - `analytics-widget-shell/`
- **`modals/`:**
  - `analytics-drilldown-modal/`
  - `reading-card-preview-modal/`
- **`widgets/`:**
  - `activity-heatmap-widget/`
  - `analytics-kpi-grid/`
  - `backlog-publishers-widget/`
  - `genre-distribution-widget/`
  - `goal-projection-card/`
  - `length-longevity-widget/`
  - `library-composition-section/`
  - `personal-records-widget/`
  - `publication-eras-widget/`
  - `rating-profile-widget/`
  - `reading-habits-section/`
  - `reading-velocity-chart/`
  - `saga-analytics-widget/`
  - `top-authors-widget/`
  - `top-books-ranking-widget/`

### Primary Callers to Update

- `src/app/app.ts` (`book-create-modal`)
- `src/app/features/books/pages/books-page/books-page.ts` (+ `.spec.ts`)
- `src/app/features/analytics/pages/stats-page/stats-page.ts` (+ `.spec.ts`)
- `src/app/features/dashboard/pages/dashboard-page/dashboard-page.ts` (`book-detail-modal`, `book-edit-modal`, `reading-log-editor`)
- `src/app/features/series/pages/series-page/series-page.ts` (`book-detail-modal`, `book-edit-modal`, `reading-log-editor`)
- `src/app/features/reader/pages/reader-page/reader-page.ts` (`ebook-attach-modal`)
- Internal cross-references between moved components (e.g., `book-create-modal` -> `../form/book-form-fields/...` or `@features/books/components/form/...`).

---

## Implementation Plan

1. **Sub-Group `features/books/components/` via `git mv`:**
   - Create `cards/`, `modals/`, `form/`, and `catalog/` under `src/app/features/books/components/`.
   - Move each component directory intact (`.ts`, `.html`, `.css`, `.spec.ts`) with `git mv`.
   - Update relative imports inside moved components and specs; use `@features/books/components/...` for cross-feature imports (from `dashboard`, `series`, `reader`, `app.ts`) and `@core/*` / `@domain/*` where touched.
2. **Sub-Group `features/analytics/components/` via `git mv`:**
   - Create `layout/`, `modals/`, and `widgets/` under `src/app/features/analytics/components/`.
   - Move each component directory intact with `git mv`.
   - Update imports in `stats-page.ts`, `stats-page.spec.ts`, and any internal component/spec references.
3. **Preserve Component Selectors & `@defer` Boundaries:**
   - Do **not** rename any Angular selector (`app-*`), class name, or `@defer` block in templates so all templates and Playwright E2E selectors remain 100% intact.

---

## Verification & Sync

- Run `npm run verify:quiet` and confirm `tsc`, `eslint`, `prettier`, `vitest`, and production `ng build` (including bundle budgets) pass cleanly.
- Update checkbox for Task 23E.3 in `docs/tasks/phase-23/phase-23e-architecture-and-structural-refactoring/index.md` (Tier-1 sync) and commit with `refactor(components): subgroup books and analytics components by role`.
