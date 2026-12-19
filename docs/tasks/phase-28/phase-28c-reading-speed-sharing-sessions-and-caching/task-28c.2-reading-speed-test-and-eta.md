# Task 28C.2: Interactive Reading Speed Test (WPM) & Comprehension Mini-Quiz

- **Phase:** Phase 28C
- **Recommended Model:** Gemini Helium (High)
- **Status:** Pending

---

## Objective

Build a local, bilingual (`es`/`en`) interactive Reading Speed Test (WPM) with a 3-question informative comprehension mini-quiz, persist calibrated `readingSpeedWpm` in `AppPreferencesService`, expose controls in `/settings?tab=catalog`, and wire `readingSpeedWpm` into `/reader/:id` ETAs and `/stats` TBR/backlog time projections.

---

## Target Files & Line Pointers

- `src/app/core/models/app-preferences.model.ts` (L1–L121 — add `readingSpeedWpm: number`, default `250`, bounds `80..1000`)
- `src/app/core/schemas/app-preferences.schema.ts` (L1–L227 — add Zod validation `z.number().int().min(80).max(1000).default(250)`)
- `src/app/core/services/app-preferences.service.ts` (L1–L282 — expose `readingSpeedWpm` computed signal + `setReadingSpeedWpm(wpm)` / `resetReadingSpeedWpm()`)
- `src/app/shared/data/reading-speed-passages.ts` _(new)_ — curated original/public-domain bilingual (`es`/`en`) passages (`~220–280` words each, exact word count, 3 comprehension MCQs each)
- `src/app/shared/components/reading-speed-test-modal/` _(new, standalone `OnPush`, `@defer`)_ — 3-step modal: Intro/Start → Timed Reading Passage → 3-Question Comprehension Quiz & Result (with informative warning if `< 2/3` correct without blocking save)
- `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.ts` (add WPM display, manual numeric input/stepper, Reset to 250 WPM, and "Take Speed Test" button opening `@defer` modal)
- `src/app/features/settings/models/settings-navigation.model.ts` (L39+ — register WPM / speed test keywords in `SETTINGS_SEARCH_ENTRIES`)
- `src/app/features/reader/pages/reader-page/reader-page.ts` & `src/app/features/reader/components/reader-hud/reader-hud.ts` (use `readingSpeedWpm` to compute chapter/book ETA assuming `260` words/page when exact word count is unavailable; add subtle trigger to open Speed Test from Reader Appearance/HUD)
- `src/app/features/analytics/services/analytics.service.ts` (L1–L430 — feed `readingSpeedWpm` into TBR/backlog estimated reading hours when logged reading velocity lacks duration)
- `src/app/core/i18n/domains/` (`settings`, `reader`, `stats`, `common` in `es` & `en`)

---

## Requirements

1. **Preferences & Governance (Rule 11):**
   - `readingSpeedWpm` defaults to `250` (`min: 80`, `max: 1000`), persisted via `AppPreferencesService` + Zod, included in settings reset & `factoryResetAllData()`, and indexed in `SETTINGS_SEARCH_ENTRIES` (`es` & `en`).
   - All modal inputs MUST declare `id` or `name`. Honor `reducedMotion` for timer/step transitions and `UiStateService` ref-counted scroll lock + Escape close.
2. **Interactive Test Flow:**
   - **Step 1 (Ready):** Brief explanation + choice of passage (or auto-selected by active language `es`/`en`) + **Start reading** button (`>= 44x44px`).
   - **Step 2 (Reading):** Displays clean editorial passage with elapsed timer (high-contrast, `tabular-nums`, respects `reducedMotion`), pauses cleanly if tab becomes hidden (`visibilitychange`), and finishes on **Finished reading** button (clamp unrealistic `< 5s` bursts gracefully).
   - **Step 3 (Comprehension Mini-Quiz & Result):** 3 quick single-choice questions about the passage. Computes `wpm = clamp(Math.round((wordCount / elapsedSeconds) * 60), 80, 1000)` and `score` (`0..3`).
   - **Informative Comprehension Feedback:** Shows score badge (`3/3`, `2/3`, etc.). If `score < 2`, displays a friendly warning suggesting the user retry at a comfortable pace, while still allowing **Save WPM** or **Retry** (never hard-locks the user).
3. **ETA Integration:**
   - Export a pure helper `estimateReadingMinutesFromPages(pages: number, wpm: number, wordsPerPage = 260): number` in `src/app/shared/utils/reading-speed.utils.ts`.
   - Use it in `/reader/:id` for remaining book/chapter ETA and in `AnalyticsService` for TBR/backlog estimated hours (with clear fallback/label when derived from calibrated WPM).

---

## Verification

- Unit tests for `reading-speed.utils.spec.ts`, `app-preferences.service.spec.ts` (Zod clamping/defaults), `reading-speed-test-modal.spec.ts` (timer calculation, `<2/3` informative warning still allowing save, `>=2/3` save), and `analytics.service.spec.ts` (WPM-powered TBR ETA).
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` for new shared utility/modal.
