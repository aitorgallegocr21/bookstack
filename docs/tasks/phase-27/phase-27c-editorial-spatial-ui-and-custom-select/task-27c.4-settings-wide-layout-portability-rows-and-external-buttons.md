# Task 27C.4: Settings Wide Container (`max-w-7xl`), 2-Row Portability Layout, Preferences Toggle Icon Symmetry & Modern External Platform Buttons

## Objective

Give `/settings` generous breathing room on desktop (`max-w-7xl`), replace the cramped 2-column Export/Import split with 2 spacious full-width rows, align the _"Include app preferences in backups"_ toggle with a symmetric leading icon matching the encryption lock row below it, and redesign the external platform migration buttons with modern, distinct tonal hover styling.

---

## Target Files & Line Pointers

- `src/app/features/settings/pages/settings-page/settings-page.html` _(L1: widen container from `max-w-5xl` to `max-w-7xl` while preserving sidebar + content visual rhythm)_
- `src/app/features/settings/components/data-portability-section/data-portability-section.html` _(switch Export/Import container from `lg:grid-cols-2` to clean 2-row stacked layout with spacious horizontal grids inside each row)_
- `src/app/features/settings/components/backup-export-panel/backup-export-panel.html` _(L24–L55: add symmetric leading icon to Include Preferences row; arrange primary `.ZIP` with/without eBooks cards side-by-side `md:grid-cols-2` on desktop)_
- `src/app/features/settings/components/backup-export-panel/backup-export-panel.ts` _(import `SlidersHorizontal` icon from `lucide-icons.ts`)_
- `src/app/features/settings/components/external-migration-panel/external-migration-panel.html` _(L20–L129: modern tonal button styles & distinct hover treatments for Goodreads, StoryGraph, Calibre, and Goodreads CSV Export)_
- `src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts`
- `src/app/features/settings/components/external-migration-panel/external-migration-panel.spec.ts`
- `tests/e2e/phase-27a-portability-studio.spec.ts` _(update desktop layout assertion from side-by-side columns to 2 spacious rows)_

---

## Implementation Plan

1. **Widen `/settings` Workspace (`max-w-7xl`):**
   - Update `settings-page.html` root wrapper from `max-w-5xl` (`1024px`) to `max-w-7xl` (`1280px`) so the left category rail + active settings panel have generous horizontal space across all 5 tabs without cramping cards or forms.
2. **Spacious 2-Row Portability Layout:**
   - Replace the cramped `lg:grid-cols-2` Export/Import split in `data-portability-section.html` with a crisp vertical 2-row flow (`flex flex-col gap-5`):
     - **Row 1 — Export Backups (`<app-backup-export-panel>`):** Compact options strip across the top (`md:grid-cols-2` or clean aligned rows), followed by the 2 primary `.ZIP` export cards (**Full `.ZIP` with eBooks** & **`.ZIP` without eBooks**) arranged side-by-side on desktop (`md:grid-cols-2`) and stacked on mobile, plus the collapsible _"More export formats"_ disclosure below.
     - **Row 2 — Import & Restore (`<app-backup-import-panel>`):** Wide, uncluttered drag-and-drop / file-picker dropzone spanning full width with clear supported-format chips (`.zip`, `.json`, `.csv`), followed by the full-width `<app-import-workspace>` when a file is staged.
3. **Preferences Toggle Icon Symmetry (`backup-export-panel.html`):**
   - Add a `14px` leading icon (`SlidersHorizontal` from `lucide-icons.ts`) inside the same `flex min-w-0 items-start gap-2` structure used by the `Lock` icon row directly below it, ensuring identical text indentation, vertical alignment, and visual symmetry on both mobile and desktop.
4. **Modern, Distinct External Platform Buttons (`external-migration-panel.html`):**
   - Replace plain `.btn-secondary` buttons with refined, platform-harmonized tonal action buttons that feel modern without duplicating the solid accent buttons above:
     - **Import buttons (Goodreads / The StoryGraph / Calibre):** Subtle accent-tinted or source-tinted surface (`bg-accent-soft/45` or soft platform-harmonized tonal tint with translucent border), crisp icon + label, and a lively hover state that deepens the tonal fill, sharpens the border, nudges the icon smoothly, and adds a subtle lift (`hover:-translate-y-0.5` neutralized under `html[data-reduced-motion='reduce']` / `motion-reduce:transform-none`).
     - **Goodreads CSV Export strip button:** Editorial tinted pill/button (`border-accent-border bg-accent-soft/60 text-accent-soft-text hover:bg-accent hover:text-white`) giving a clear, cohesive accent-family variation distinct from the primary ZIP buttons above.

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/settings/components/data-portability-section/data-portability-section.spec.ts`
- Run `npm run test:file -- src/app/features/settings/components/external-migration-panel/external-migration-panel.spec.ts`
- Run `npm run verify:quiet`
- Run `npx playwright test tests/e2e/phase-27a-portability-studio.spec.ts tests/e2e/settings-flow.spec.ts`
- Mark Task 27C.4 `[x]` in `docs/tasks/phase-27/phase-27c-editorial-spatial-ui-and-custom-select/index.md` and commit (`feat(settings): widen settings shell, switch portability to 2-row layout, align toggle icon and refresh external buttons`).
