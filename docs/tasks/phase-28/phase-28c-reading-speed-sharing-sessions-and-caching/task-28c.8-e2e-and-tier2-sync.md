# Task 28C.8: Phase 28C Playwright E2E Suite, Verification Gate & Tier-2 Doc Sync

- **Phase:** Phase 28C
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Completed

---

## Objective

Validate every Phase 28C feature end-to-end across desktop (`1280px`) and mobile (`375px`) viewports in Playwright, pass the full `npm run verify:quiet` and `npm run test:e2e` gates, and complete the Tier-2 documentation sync (noting that `v3.3.0` ships after the lightweight Phase 28D file-splitting pass).

---

## Target Files & Line Pointers

- `tests/e2e/phase-28c-speed-sharing-sessions-cache-shortcuts.spec.ts` _(new)_
- `docs/tasks/phase-28/phase-28c-reading-speed-sharing-sessions-and-caching/index.md` (mark Completed)
- `docs/TASKS.md` (move Phase 28C to `Completed Phases`, set Phase 28D as `Active Phase`)
- `docs/ROADMAP.md` (prune Phase 28C)
- `CONTEXT.md` (verify all new files/services/IDB v8 are reflected accurately)
- `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md` (sync user-facing Phase 28C highlights)

---

## Requirements

1. **Playwright E2E Coverage (`phase-28c-speed-sharing-sessions-cache-shortcuts.spec.ts`):**
   - **Piecewise eBook Calibration:** Open `/reader/:id` with `tests/e2e/fixtures/sample-book.epub`, adjust position against a physical page, exit immediately without further reading, and verify `Book.currentPage` is preserved verbatim (zero overwrite) and calibration anchor pill/reset work.
   - **Reading Speed Test (WPM):** Open Speed Test from `/settings?tab=catalog`, complete passage + 3-question quiz, save calibrated WPM, verify persistence across reload and Settings Search discovery.
   - **Stats Reading Cards & Book/Saga Share:** Open `/stats` Reading Card modal and `BookDetailModal` / `SagaDetailModal` Share modal; verify Visual Card preview, spoiler-safe text summary toggles, `.json` snapshot export & safe re-import detection in `/settings?tab=data`, and legal eBook share notice visibility.
   - **Full Reading Sessions History:** Open All Reading Sessions modal from `/` and `/stats`, filter by book/year, delete a session and restore via 5-second Undo toast, and verify zero horizontal overflow at `375px`.
   - **Smart Metadata Cache:** Verify `/settings?tab=advanced` displays metadata cache status and **Clear metadata cache** resets count cleanly.
   - **Customizable Keyboard Shortcuts:** Remap a global shortcut in `/settings?tab=general`, verify conflict warning on duplicate key, confirm custom shortcut triggers in `/books`, and verify Reset to Defaults restores original binding.
2. **Verification Gates:**
   - Run `npm run verify:quiet` (must pass `check` + `lint` + `format` + `test` + `build`).
   - Run `npm run test:e2e` (all Playwright specs including `phase-28c-*` must pass with zero console/CSP errors).
3. **Tier-2 Doc Sync:**
   - Do **not** bump to `v3.3.0` yet if Phase 28D runs immediately after (or bump patch/keep release policy note consistent with `docs/ROADMAP.md` — `v3.3.0` ships after Phase 28D).
   - Mark Phase 28C `Completed` in `index.md`, archive in `docs/TASKS.md`, prune from `docs/ROADMAP.md`, and sync `CONTEXT.md`, `README.md`, and `README.es.md`.
