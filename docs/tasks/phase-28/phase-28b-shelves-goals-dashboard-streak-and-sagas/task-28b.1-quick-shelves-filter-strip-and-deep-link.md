# Task 28B.1: Quick Custom Shelves Filter Strip & Bidirectional `?shelf=` Deep-Link (`/books`)

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas` (create from `develop` if not already on it)
- **Estimated Scope:** Small, atomic (4–6 files)

---

## 1. Objective

Surface custom `shelves[]` directly in the `/books` workspace (outside the advanced filters modal) via a clean, mobile-friendly quick shelf filter strip with 1-click toggle, book counts, a "Manage shelves" trigger hook (wired in Task 28B.2), and bidirectional `?shelf=<name>` URL query-parameter synchronization.

---

## 2. Target Files & Line Pointers

- `src/app/features/books/services/catalog-filter.service.ts` (`L244-270`: `shelfFrequencyList`, `L326-343`: `setShelves`, `toggleShelf`)
- `src/app/features/books/pages/books-page/books-page.ts` (`L99-116`: `?shelf=` query-param effect)
- `src/app/features/books/pages/books-page/books-page.html` (right below `<app-catalog-toolbar>`)
- `src/app/features/books/components/catalog/catalog-shelves-strip/` _(new standalone `OnPush` component)_
- `src/app/core/i18n/domains/books/books-filters.i18n.ts` (localized `es`/`en` labels for shelf strip, "All shelves", "Manage shelves", aria labels)
- `src/app/core/icons/lucide-icons.ts` (verify/register `LucideBookmark` or `LucideLibrary` / `LucideFolder` / `LucideSlidersHorizontal` if needed)

---

## 3. Implementation Requirements

1. **Create `CatalogShelvesStripComponent`** (`src/app/features/books/components/catalog/catalog-shelves-strip/catalog-shelves-strip.{ts,html,spec.ts}`):
   - Standalone, `ChangeDetectionStrategy.OnPush`, zero `CommonModule`, zero `transition-all`.
   - Inputs:
     - `shelves = input.required<readonly { tag: string; count: number }[]>()`
     - `selectedShelves = input.required<readonly string[]>()`
     - `showManageButton = input<boolean>(false)` (will be enabled in Task 28B.2 when the manager modal is wired)
   - Outputs:
     - `shelfToggled = output<string>()`
     - `clearShelves = output<void>()`
     - `manageRequested = output<void>()`
   - Render only when `shelves().length > 0` (handled either in parent `@if` or inside component).
   - Layout & Ergonomics:
     - Single horizontal scrollable strip (`flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1`) with zero page-level horizontal overflow down to `320px`.
     - Leading icon/label ("Estanterías" / "Shelves") hidden or compact on narrow mobile, followed by an "All" / clear pill when any shelf is active, then each shelf chip (`min-h-[44px]` or `min-h-[38px]` matching catalog toolbar pills, with `aria-pressed`, book count badge, and clear active accent styling).
     - Trailing compact button to open the Shelves Manager modal when `showManageButton()` is `true`.
2. **Bidirectional `?shelf=` Deep-Link in `BooksPage`:**
   - Existing `effect()` in `BooksPage` (`L108-115`) already reads `?shelf=` from `ActivatedRoute.queryParamMap` and calls `catalogFilterService.setShelves([shelfParam])`.
   - When the user clicks a shelf chip or clears shelves from the strip:
     - Update `CatalogFilterService` via `toggleShelf(tag)` / `setShelves([])`.
     - Synchronize the URL query parameter cleanly via `router.navigate([], { relativeTo: this.route, queryParams: { shelf: nextSingleShelf ?? null }, queryParamsHandling: 'merge', replaceUrl: true })`:
       - If exactly 1 shelf is selected, set `?shelf=<tag>`.
       - If 0 or multiple shelves are selected, clear `?shelf` (`null`) without clobbering `criteria().shelves` in the `queryParams` effect!
     - **Important guard:** Ensure the `queryParams` `effect()` does NOT wipe out multi-shelf selections (when `criteria().shelves.length > 1` and `shelfParam === undefined`) when clearing `?shelf=`. Only sync from URL to `CatalogFilterService` when the `shelf` param actually changed or is present.
3. **Settings & Reduced-Motion Governance (`AGENTS.md` Rule 11):**
   - No new `/settings` toggle needed (the strip auto-hides cleanly when the user has 0 custom shelves, keeping the UI minimalist by default).
   - Use only discrete transitions (`transition-colors`) with no transform/motion animations so `reducedMotion` is inherently respected.

---

## 4. Verification & Tests

- Unit tests in `catalog-shelves-strip.spec.ts`:
  - Renders shelf chips with counts and active `aria-pressed` states.
  - Emits `shelfToggled`, `clearShelves`, and `manageRequested` on click.
  - Honors case-insensitive shelf matching via `normalizeShelfKey`.
- Unit tests in `books-page.spec.ts`:
  - Clicking a shelf chip filters the catalog and updates `?shelf=` in the URL.
  - Navigating directly to `/books?shelf=Favoritos` activates the chip and filters books.
  - Multi-shelf selection is not clobbered by URL sync.
- Run:
  - `npm --prefix pawlum-web run test:file -- src/app/features/books/components/catalog/catalog-shelves-strip/catalog-shelves-strip.spec.ts`
  - `npm --prefix pawlum-web run test:file -- src/app/features/books/pages/books-page/books-page.spec.ts`
  - `npm --prefix pawlum-web run verify:quiet`
- Tier-1 Doc Sync: Check `[x]` for Task `28B.1` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md` and commit with `feat(books): add quick custom shelves filter strip and ?shelf deep-link`.
