# Task 28B.3: Universal Reading Goals Editing (`/`, `/stats`, `/settings?tab=catalog` & `SETTINGS_SEARCH_ENTRIES`)

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas`
- **Estimated Scope:** Small–medium, atomic (6–7 files)

---

## 1. Objective

Enable users to inspect and edit their Annual Reading Goals (`targetBooks` and `targetPages`) seamlessly across all three key surfaces — **Dashboard (`/`)**, **Analytics (`/stats`)**, and **Settings (`/settings?tab=catalog`)** — backed by a single source of truth (`ReadingStatsService`) and unified input validation.

---

## 2. Target Files & Line Pointers

- `src/app/domain/books/services/reading-stats.service.ts` (`goals`, `updateGoals()`)
- `src/app/shared/components/annual-goal-editor-modal/` *(new shared standalone `OnPush` modal component reusing `parseGoalInteger` & bounds `1..1000` books / `10..1_000_000` pages)*
- `src/app/features/dashboard/components/annual-goal-card/annual-goal-card.{ts,html,spec.ts}` (`L19-120`: delegate edit modal to `<app-annual-goal-editor-modal>` inside `@defer` or direct trigger while preserving existing inputs/outputs)
- `src/app/features/analytics/components/widgets/goal-projection-card/goal-projection-card.{ts,html,spec.ts}` (add an "Edit goals" button in the card header + empty-goal CTA opening `<app-annual-goal-editor-modal>` via `@defer` and saving via `ReadingStatsService.updateGoals()`)
- `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.{ts,html,spec.ts}` (add an inline **Annual Reading Goals** card with `targetBooks` and `targetPages` numeric inputs, live validation, and Save button)
- `src/app/features/settings/models/settings-navigation.model.ts` (register Annual Reading Goals keywords in `SETTINGS_SEARCH_ENTRIES` pointing to `tab: 'catalog'`, `sectionId: 'settings-section-annual-goals'`)
- `src/app/core/i18n/domains/analytics/analytics-widgets.i18n.ts` & `src/app/core/i18n/domains/settings/settings-core.i18n.ts` (`es`/`en` labels)

---

## 3. Implementation Requirements

1. **Shared `AnnualGoalEditorModalComponent` (`@shared/components/annual-goal-editor-modal/`):**
   - Remember Clean Architecture boundaries (`AGENTS.md` Section 6): `@shared/*` MUST NOT import from `@domain/*` or `@features/*`!
   - Therefore, define a lightweight `AnnualGoalValues { targetBooks: number; targetPages: number; year?: number }` interface (structurally compatible with `ReadingGoals`) and export `parseGoalInteger`, `GOAL_BOOKS_BOUNDS = { min: 1, max: 1000 }`, and `GOAL_PAGES_BOUNDS = { min: 10, max: 1_000_000 }` from `annual-goal-editor-modal.ts` (or `@shared/utils/reading-goals-form.utils.ts`).
   - Re-export `parseGoalInteger` from `annual-goal-card.ts` if existing specs import it from there, so zero existing imports break.
   - Modal follows full accessibility discipline: explicit `id` + `name` on both `<input>` fields, `Escape` close, scroll-lock via `UiStateService`, initial focus via `viewChild()`, and `>= 44x44px` touch targets.
2. **Dashboard (`/`) Integration (`AnnualGoalCardComponent`):**
   - Replace the inline duplicated modal markup in `annual-goal-card.html` with `@defer (when isEditModalOpen()) { <app-annual-goal-editor-modal ... /> }`.
   - Keep `goals`, `annualProgress`, and `goalsUpdated` outputs 100% backward-compatible with `DashboardPage`.
3. **Analytics (`/stats`) Integration (`GoalProjectionCardComponent`):**
   - Add a clean secondary button ("Editar metas" / "Edit goals") in the header of `<app-goal-projection-card>` (and in its empty-state if no goals are configured) that opens `@defer (when isEditModalOpen()) { <app-annual-goal-editor-modal ... /> }`.
   - On save, call `readingStatsService.updateGoals({ year: currentYear, targetBooks, targetPages })` so `AnalyticsService.goalProjection` updates reactively on the spot, and emit a brief confirmation toast via `UiStateService`.
4. **Settings (`/settings?tab=catalog`) Inline Control:**
   - Add a dedicated `<section id="settings-section-annual-goals">` card in `SettingsCatalogReadingSectionComponent` with:
     - Inline `id="settings-goal-books"` (`name="targetBooks"`) and `id="settings-goal-pages"` (`name="targetPages"`) inputs initialized from `readingStatsService.goals()` (synced via `effect()` when goals change externally).
     - Validation hints using the shared `parseGoalInteger` + bounds helpers.
     - Save button (disabled when invalid or unchanged) calling `readingStatsService.updateGoals(...)` + feedback toast.
   - Register the new section in `SETTINGS_SEARCH_ENTRIES` (`tab: 'catalog'`, `sectionId: 'settings-section-annual-goals'`, bilingual keywords: `objetivos`, `metas`, `anual`, `goals`, `annual`, `books`, `pages`).
5. **Settings & Reduced-Motion Governance (`AGENTS.md` Rule 11):**
   - Directly fulfills the Settings Relevance Gate by exposing Annual Goals inside `/settings?tab=catalog` and indexing it in `SETTINGS_SEARCH_ENTRIES`.
   - Honor `reducedMotion` on all modal/button transitions.

---

## 4. Verification & Tests

- Unit tests:
  - `annual-goal-editor-modal.spec.ts`: validates bounds, grouping separators (`12.000` / `12,000`), Save/Cancel, and `Escape` close.
  - `goal-projection-card.spec.ts`: clicking Edit Goals opens modal and persists updated targets to `ReadingStatsService`.
  - `settings-catalog-reading-section.spec.ts`: inline goals inputs load current goals, validate bounds, and persist changes to `ReadingStatsService`.
  - `settings-navigation.model.spec.ts` (if present) or `settings-page.spec.ts`: searching `"metas"` / `"goals"` resolves `settings-section-annual-goals`.
- Run:
  - `npm --prefix pawlum-web run test:file -- src/app/shared/components/annual-goal-editor-modal/annual-goal-editor-modal.spec.ts`
  - `npm --prefix pawlum-web run test:file -- src/app/features/analytics/components/widgets/goal-projection-card/goal-projection-card.spec.ts`
  - `npm --prefix pawlum-web run test:file -- src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.spec.ts`
  - `npm --prefix pawlum-web run verify:quiet`
- Tier-1 Doc Sync: Check `[x]` for Task `28B.3` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md` and commit with `feat(goals): unify annual reading goals editing across dashboard, stats, and settings`.
