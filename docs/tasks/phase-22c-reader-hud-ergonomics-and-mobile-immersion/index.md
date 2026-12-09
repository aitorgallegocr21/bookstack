# Phase 22C: Reader HUD Ergonomics, Tap-Zone Coordinate Fix & Mobile Immersion (`v2.9.1`)

- **Status:** Completed (2026-12, Patch on top of [Phase 22B](../phase-22b-integrated-ebook-reader/index.md))
- **Target Version:** `2.9.1` (Patch release on top of `v2.9.0`)
- **Planned Branch:** `fix/phase-22c-reader-hud-ergonomics`
- **Primary Objective:** Fix broken center-tap HUD toggling on paginated `foliate-js` viewports (especially on mobile), eliminate HUD overlap/clipping over book text via safe vertical margins and configurable HUD auto-hide, add explicit visual HUD hide/show controls (including a discreet floating corner button when hidden), restore mobile Bookmarks parity, and introduce a subtle bottom hairline progress indicator plus a one-time tap-zone onboarding hint.

---

## Root-Cause Analysis Summary

1. **Broken Center-Tap Zone in Paginated `foliate-js` (`ebook-reader-viewport.ts#L539-L548`):**
   - `onClick` inside `bindIframeDocumentEvents()` computes `const ratio = event.clientX / width` using `win.innerWidth` inside the chapter `<iframe>`.
   - In `foliate-paginator` paginated mode, the chapter `<iframe>` spans the accumulated width of all multi-column pages in the section. As the reader advances past page 1, `event.clientX` grows far beyond the visible viewport width (or `win.innerWidth` is the full multi-page width), so `ratio` almost never falls inside `[0.3, 0.7]`. Tapping the visual center of the screen triggers `prev()` or `next()` instead of `centerTapped`.
   - Furthermore, taps on the outer margin area of `viewportHost` outside the iframe do not reach the iframe document listener, and horizontal touch swipes on mobile can emit a follow-up `click` event.
2. **HUD Covering / Clipping Book Text (`reader-page.ts#L133`, `reader-hud.html#L8,L210`):**
   - `hudVisible` initializes to `true` and never auto-hides when turning pages or scrolling. Because the top and bottom HUD bars use `absolute` overlays (`top-0` / `bottom-0`), inability to hide the HUD on mobile causes the bars to permanently obscure the top and bottom lines of the book.
   - Safe vertical margins inside `foliate-view` need a guaranteed minimum floor so text never touches screen edges or notched safe areas.
3. **Missing Visual HUD Toggle & Mobile Toolbar Gaps (`reader-hud.html#L142-L156`):**
   - Toggling the HUD currently relies solely on keyboard shortcuts (`M` / `Escape`) or the broken center-tap—there is no explicit button to collapse the HUD and no discreet floating affordance to reopen it when hidden.
   - The Bookmarks button (`data-testid="reader-bookmarks-btn"`) is hidden below `640px` (`hidden sm:inline-flex`), leaving mobile readers without direct access to bookmarks.

---

## Key Architectural Decisions (User-Aligned via `/grill-me`)

1. **Explicit Visual HUD Controls:**
   - Add a 1-tap **"Hide menu"** button inside the top HUD bar (`ReaderHudComponent`) alongside a dedicated **Focus / Fullscreen** control.
   - When the HUD is hidden (`!hudVisible()`), render a **discreet, semi-transparent floating corner button** (`top-right`, respecting `env(safe-area-inset-*)`, `>= 44x44px` touch target) positioned in the margin zone so it never covers book text and lets users reopen the HUD in 1 tap.
2. **Viewport-Normalized Tap Zones (`30% / 40% / 30%`):**
   - Project iframe `click` coordinates into top-level host viewport space via `frameElement.getBoundingClientRect().left + event.clientX` relative to `viewportHost.getBoundingClientRect()`.
   - In paginated and fixed-layout modes: left `30%` $\to$ `prev()`, center `40%` (`[0.30, 0.70]`) $\to$ `centerTapped` (toggles HUD, never turns page), right `30%` $\to$ `next()`.
   - In continuous `scrolled` mode: tapping anywhere (outside links/buttons/text selections) toggles the HUD without accidental chapter jumps.
3. **Auto-Hide HUD + Safe Vertical Margins + Preference Sync (`AGENTS.md` Rule 11):**
   - Auto-hide the HUD when the user turns a page or scrolls (while no drawer is open), governed by a new `autoHideHud: boolean` (default `true`) preference in `EbookReaderPreferences` (persisted via `AppPreferencesService` + Zod schema, exposed in both `/settings?tab=catalog` and `ReaderAppearancePanelComponent`, indexed in `SETTINGS_SEARCH_ENTRIES`, and translated in `es`/`en`).
   - Enforce safe minimum vertical padding/margins so book lines never clip or hug viewport edges.
4. **Mobile Ergonomics & Immersion Polish:**
   - Make **Bookmarks** accessible on mobile (`320px–639px`) with zero horizontal overflow (`scrollWidth <= innerWidth`) and `>= 44x44px` touch targets.
   - Display an **ultra-discreet progress indicator** (`2px` bottom hairline bar + subtle corner percentage chip, `pointer-events-none`) while the HUD is hidden.
   - Show a **one-time subtle tap-zone onboarding hint** on first reader open (auto-dismissing after ~3.5s or on first interaction, persisted in `localStorage`).

---

## Atomic Task Breakdown

- [x] **[Task 22C.1: Viewport-Normalized Tap Zones, Safe Vertical Margins & HUD Auto-Hide Engine](task-22c.1-tap-zones-margins-and-auto-hide.md)** — Extract pure `resolveReaderTapZone()` helper, fix `foliate-js` iframe coordinate projection + outer host tap fallback + swipe-click debounce, enforce safe vertical reading margins, add `autoHideHud` preference (model, Zod schema, `/settings`, Appearance panel, `SETTINGS_SEARCH_ENTRIES`, `es`/`en` i18n), and wire auto-hide on page turn/scroll in `ReaderPageComponent` with unit tests.
- [x] **[Task 22C.2: Visual HUD Toggle Pill, Mobile Bookmarks Parity, Hairline Progress & One-Time Tap Hint](task-22c.2-visual-hud-toggle-mobile-parity-and-hints.md)** — Add explicit Hide HUD + Focus/Fullscreen controls in `ReaderHudComponent`, discreet floating Show HUD corner pill when hidden, mobile (`< 640px`) Bookmarks button parity with zero overflow down to `320px`, `2px` hairline progress bar + subtle `%` chip when HUD is hidden, one-time tap-zone onboarding hint, strict `reducedMotion` compliance, and component unit tests.
- [x] **[Task 22C.3: Multi-Viewport Playwright E2E Regressions, `v2.9.1` Bump & Tier 2 Sync](task-22c.3-e2e-regression-and-release-sync.md)** — Add mobile (`375px`) and desktop (`1280px`) Playwright E2E tests covering center-tap HUD toggle across pages, floating corner pill, mobile Bookmarks visibility & zero overflow, `autoHideHud` behavior, and one-time tap hint persistence; pass `npm run verify:quiet` + `npm run test:e2e`; bump to `v2.9.1`; execute Tier 2 doc sync and merge into `develop`.

---

## Governance & Quality Gates

- **Settings & Reduced-Motion (`AGENTS.md` Rule 11):**
  - `autoHideHud` is persisted in `AppPreferencesService` + Zod schema, editable in `/settings?tab=catalog` and `ReaderAppearancePanelComponent`, searchable via `SETTINGS_SEARCH_ENTRIES`, and translated in `es`/`en`.
  - All new HUD transitions, floating pill fades, hairline bar width changes, and onboarding hint animations strictly honor `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)`.
- **Verification Gate:** Every atomic task must pass `npm run verify:quiet`; Tasks 22C.2 and 22C.3 must also pass `npm run test:e2e`.
