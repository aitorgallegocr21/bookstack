# Task 21.6: Dashboard Annual Page Goal Input Fix & `+10` Button Removal (`/`, `/settings`)

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Fix the root cause of the Dashboard annual page goal resetting to a much lower number (`10` / truncated value) when editing target pages, remove the `+10 páginas` quick-increment button from the Currently Reading Hero on `/`, and retire the now-unused `quickPageStep` selector from `/settings?tab=catalog` while keeping backup schema backwards-compatibility.

---

## Target Files & Line Pointers

- `src/app/features/dashboard/components/annual-goal-card/annual-goal-card.ts` (`L34-L121`) & `annual-goal-card.html` (`L170-L219`) — Fix numeric input clobbering and thousands-separator truncation.
- `src/app/features/dashboard/components/annual-goal-card/annual-goal-card.spec.ts` — Add dedicated regression tests reproducing clearing the input and entering formatted values (`5.000`, `10,000`, `12000`).
- `src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.ts` (`L28-L32`, `L130-L146`) & `currently-reading-hero.html` (`L292-L300`) — Remove `quickPageStep`, `quickIncrementPage()`, and the `+10 páginas` button (`data-testid="quick-page-increment-btn"`).
- `src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.spec.ts` — Update/add assertions verifying the quick-increment button is absent while manual page input & full log button remain intact.
- `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.html` (`L203-L239`) & `.ts` & `.spec.ts` — Remove the unused `quickPageStep` segmented control from `/settings?tab=catalog`.
- `src/app/features/settings/models/settings-navigation.model.ts` — Check/clean any search entry referencing `quickPageStep` (keep `AppPreferencesSchema.quickPageStep` in `src/app/core/schemas/app-preferences.schema.ts` untouched for old backup compatibility).

---

## Root-Cause Analysis & Fixes

1. **Annual Page Goal Reset Bug (`AnnualGoalCardComponent`):**
   - **Observed defects:**
     - `onPagesInput()` previously ran `const val = parseInt(target.value, 10); this.pagesGoalInput.set(Number.isNaN(val) ? 10 : val);`. Clearing the input (`""`) immediately mutated the bound signal to `10` mid-typing, overwriting the input field with `"10"`.
     - Typing locale thousands separators (`"5.000"` or `"10.000"`, very common for page goals unlike 2-digit book goals) caused `parseInt("5.000", 10)` to return `5`, which `saveGoals()` clamped to `10` (`Math.max(10, 5)`).
     - `annual-goal-card.html` used `<input type="number" min="10" max="1000000" step="50">`, where `min="10"` + `step="50"` only treats `10, 60, 110...` as valid step multiples (snapping `3000` to `2960`/`3010`).
   - **Fix:**
     - Store editable raw strings (`booksGoalRaw = signal<string>('')`, `pagesGoalRaw = signal<string>('')`) initialized on `openEditModal()`.
     - Create a pure helper `parseGoalInteger(raw: string): number | null` that trims whitespace, strips grouping separators (`.`, `,`, spaces), and parses strictly non-negative integers without clobbering the input while typing.
     - Use `type="text" inputmode="numeric"` (or `type="number" step="1"` without mid-typing fallback clobbering) — `type="text" inputmode="numeric"` handles `"5.000"` cleanly across all browsers!
     - Validate bounds (`targetBooks: 1..1000`, `targetPages: 10..1_000_000`) via computed validity signals, disabling Save or displaying a concise inline hint when empty/out-of-range, and clamping safely on save.
2. **Remove `+10` Quick-Increment Button (`CurrentlyReadingHeroComponent`):**
   - Remove the `<button data-testid="quick-page-increment-btn">` from `currently-reading-hero.html` (`L292-L300`), remove `quickIncrementPage()` and `quickPageStep` from `currently-reading-hero.ts`, and remove unused `AppPreferencesService` injection if no longer referenced there.
   - Keep the manual page number `<input>` + `"Actualizar"` button + `"Registrar sesión"` button clean and well-spaced.
3. **Retire Unused `/settings` Control (`SettingsCatalogReadingSectionComponent`):**
   - Remove the `data-setting-id="pref-quick-page-step"` block (`L203-L239`) and its handler from `SettingsCatalogReadingSectionComponent` so `/settings` has zero dead controls.
   - Keep `quickPageStep` inside `AppPreferences` / `AppPreferencesSchema` so older backups remain 100% valid on import.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/dashboard/components/annual-goal-card/annual-goal-card.spec.ts`.
- Run `npm run test:file -- src/app/features/dashboard/components/currently-reading-hero/currently-reading-hero.spec.ts`.
- Run `npm run test:file -- src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.6 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
