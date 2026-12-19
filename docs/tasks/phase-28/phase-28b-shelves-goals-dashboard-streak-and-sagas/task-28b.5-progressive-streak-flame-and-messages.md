# Task 28B.5: Progressive 8-Tier Streak Flame (Spark → Bonfire → Eternal), Motivational Messages & Reduced-Motion Guard

- **Phase:** Phase 28B — Custom Shelves Experience, Universal Goals Editing, Dashboard Cleanup, Streak Flame & Saga Sorting
- **Status:** Pending
- **Branch:** `feat/phase-28b-shelves-goals-dashboard-streak-and-sagas`
- **Estimated Scope:** Small–medium, atomic (4–5 files)

---

## 1. Objective

Transform `<app-reading-streak-widget>` into a rewarding, minimalist evolving streak indicator featuring **8 distinct visual flame tiers** (progressing from a dormant ember and a small spark in days `1–3`, through growing flames up to `14` and `29` days, to multi-flame bonfires and eternal celestial flames at `30+`, `60+`, and `100+` days), paired with concise localized encouraging messages (`es`/`en`) and strict `reducedMotion` compliance.

---

## 2. Target Files & Line Pointers

- `src/app/features/dashboard/utils/streak-tier.utils.ts` _(new pure helper defining the 8 tiers, thresholds, visual tokens, next-milestone calculation, and message keys)_
- `src/app/features/dashboard/components/reading-streak-widget/reading-streak-widget.{ts,html,css,spec.ts}` (`L1-113`: flame icon container, counter, weekly pills)
- `src/app/core/i18n/domains/dashboard.i18n.ts` (localized `es`/`en` tier labels, motivational messages per tier, and gentle "keep your streak alive today" prompt)
- `src/styles.css` (optional subtle `@keyframes pawlum-flame-flicker` / `@keyframes pawlum-flame-aura` strictly guarded by `@media (prefers-reduced-motion: reduce)` and `html[data-reduced-motion='reduce']`)

---

## 3. Implementation Requirements

1. **Pure 8-Tier Resolver (`src/app/features/dashboard/utils/streak-tier.utils.ts`):**
   - Export `StreakTierId`:
     - `'dormant'` (`0` days): Muted ember / gentle restart state
     - `'spark'` (`1–3` days): Crisp small spark (`chispa`)
     - `'small-flame'` (`4–7` days): First-week small flame (`llama pequeña`)
     - `'growing-flame'` (`8–14` days): Second-week fuller flame (`llama viva`)
     - `'intense-flame'` (`15–29` days): Tall bright flame with warm inner core (`llama intensa`)
     - `'bonfire'` (`30–59` days): Multi-flame bonfire — 3 layered flames (`hoguera`)
     - `'radiant-blaze'` (`60–99` days): Radiant crimson-gold multi-flame blaze with warm halo (`hoguera radiante`)
     - `'eternal-flame'` (`100+` days): Eternal celestial multi-flame with golden-indigo/violet luminous core & aura (`llama eterna`)
   - Export `resolveStreakTier(currentStreak: number): StreakTierDescriptor` returning:
     - `id: StreakTierId`, `level: number` (`0..7`), `minDays: number`, `nextMilestone: number | null` (`1, 4, 8, 15, 30, 60, 100, null`), `containerClass: string`, `flameClass: string`, `auraClass: string`, `svgVariant: 'ember' | 'spark' | 'small' | 'medium' | 'tall' | 'bonfire' | 'blaze' | 'eternal'`.
2. **Custom Minimalist Inline SVG Flame Stages (`reading-streak-widget.html`):**
   - Replace the static single `<svg>` (`L7-16`) with a `@switch (streakTier().svgVariant)` rendering clean, crisp, scalable inline SVGs that visually grow in complexity, warmth, and layered flames from `ember` → `spark` → `small` → `medium` → `tall` → `bonfire` (multi-flame) → `blaze` (multi-flame + sparks) → `eternal` (celestial multi-flame + crown aura).
   - Expose `data-streak-tier="{{ streakTier().id }}"` on the flame container for deterministic unit & E2E verification.
   - Keep the badge cleanly sized within the card header (`h-11 w-11` to `h-12 w-12` or proportional badge) so it never causes layout shift or overflow on `320px` viewports.
3. **Motivational Messages & Gentle Nudges:**
   - Display a concise localized tier pill/subtitle and encouraging 1-line message beneath the counter (e.g., for `0` days: gentle restart message; for `1–3`: "Every great habit begins with a spark"; ...; for `30–59`: "One month burning bright!"; for `100+`: "Unstoppable eternal flame!").
   - When `currentStreak > 0 && !hasReadToday`, show a subtle encouraging reminder without guilt or dark patterns (e.g., "Read a few pages today to keep your flame alive").
   - When `nextMilestone` is non-null and `currentStreak > 0`, optionally show a crisp micro-hint (e.g., `3d → 4d` or `"Next stage: 4 days"`).
4. **Strict Reduced-Motion Governance (`AGENTS.md` Rule 11):**
   - Replace `animate-pulse` with a subtle, tasteful custom CSS class (e.g., `.streak-flame-animated` / `.streak-aura-animated`) active only when `currentStreak > 0 && !appPreferences.reducedMotion()`.
   - In `reading-streak-widget.css` (or `src/styles.css`), explicitly neutralize all flame/aura animations and transforms under BOTH `@media (prefers-reduced-motion: reduce)` AND `:host-context(html[data-reduced-motion='reduce'])` / `html[data-reduced-motion='reduce']`, while keeping every tier's static SVG artwork, colors, and size cues 100% distinct and readable.
   - No separate `/settings` toggle needed since existing `reducedMotion` in `/settings?tab=general` governs motion cleanly.

---

## 4. Verification & Tests

- Unit tests in `streak-tier.utils.spec.ts`:
  - Boundary tests for every tier threshold: `0`, `1`, `3`, `4`, `7`, `8`, `14`, `15`, `29`, `30`, `59`, `60`, `99`, `100`, `365`, plus negative/NaN guards.
- Unit tests in `reading-streak-widget.spec.ts`:
  - Renders correct `data-streak-tier` and localized encouraging message for each tier (`0`, `2`, `5`, `10`, `20`, `35`, `75`, `120`).
  - Disables animation classes when `AppPreferencesService.reducedMotion()` is `'reduce'`.
  - Shows gentle pending-today nudge when `currentStreak > 0 && !hasReadToday`.
- Run:
  - `npm --prefix pawlum-web run test:file -- src/app/features/dashboard/utils/streak-tier.utils.spec.ts`
  - `npm --prefix pawlum-web run test:file -- src/app/features/dashboard/components/reading-streak-widget/reading-streak-widget.spec.ts`
  - `npm --prefix pawlum-web run verify:quiet`
- Tier-1 Doc Sync: Check `[x]` for Task `28B.5` in `docs/tasks/phase-28/phase-28b-shelves-goals-dashboard-streak-and-sagas/index.md` and commit with `feat(dashboard): add 8-tier progressive streak flame and motivational messages`.
