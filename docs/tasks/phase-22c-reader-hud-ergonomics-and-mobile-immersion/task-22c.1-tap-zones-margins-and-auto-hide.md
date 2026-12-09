# Task 22C.1: Viewport-Normalized Tap Zones, Safe Vertical Margins & HUD Auto-Hide Engine

- **Phase:** [Phase 22C: Reader HUD Ergonomics, Tap-Zone Coordinate Fix & Mobile Immersion](index.md)
- **Status:** Pending
- **Estimated Scope:** Pure tap-zone utility, `EbookReaderViewportComponent` coordinate projection & swipe guard, safe vertical margins, `autoHideHud` preference (model, Zod schema, `/settings`, Appearance panel, i18n), `ReaderPageComponent` auto-hide logic, and Vitest unit tests.

---

## 1. Objective

Fix the root cause preventing mobile and desktop readers from toggling the HUD via center-tap inside `foliate-js`, guarantee safe vertical text margins so lines never clip or hug viewport edges, and implement configurable HUD auto-hiding when turning pages or scrolling.

---

## 2. Targeted Files & Line Pointers

- **New pure utility:**
  - `src/app/features/reader/utils/reader-tap-zone.utils.ts`
  - `src/app/features/reader/utils/reader-tap-zone.utils.spec.ts`
- **Viewport & Stylesheet:**
  - `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts` (`#L440-L565`)
  - `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.spec.ts`
  - `src/app/features/reader/utils/reader-stylesheet.utils.ts` (`#L126-L185`)
- **Preferences, Schema & Settings (`AGENTS.md` Rule 11):**
  - `src/app/core/models/app-preferences.model.ts` (`#L14-L32`)
  - `src/app/core/schemas/app-preferences.schema.ts` (`#L61-L100`)
  - `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.html` (`#L530-L700`)
  - `src/app/features/settings/components/settings-catalog-reading-section/settings-catalog-reading-section.ts`
  - `src/app/features/settings/models/settings-navigation.model.ts` (`SETTINGS_SEARCH_ENTRIES`)
  - `src/app/features/reader/components/reader-appearance-panel/reader-appearance-panel.html` & `.ts`
  - `src/app/core/i18n/domains/reader.i18n.ts` & `src/app/core/i18n/domains/settings.i18n.ts`
- **Reader Page Auto-Hide Orchestration:**
  - `src/app/features/reader/pages/reader-page/reader-page.ts` (`#L133-L140`, `#L276-L290`, `#L396-L465`)
  - `src/app/features/reader/pages/reader-page/reader-page.spec.ts`

---

## 3. Implementation Specification

### 3.1 Pure Tap-Zone Resolver (`reader-tap-zone.utils.ts`)

Create a pure, framework-free helper:

```ts
export type ReaderTapAction = 'prev' | 'toggle-hud' | 'next';

export interface ResolveReaderTapZoneInput {
  readonly clientX: number;
  readonly hostLeft: number;
  readonly hostWidth: number;
  readonly layoutMode: ReaderLayoutMode;
  readonly isFixedLayout: boolean;
  readonly iframeLeft?: number;
}
```

- Compute the visible viewport X coordinate:
  - When `iframeLeft` is provided (click originated inside a `foliate-js` iframe), `absoluteX = iframeLeft + clientX`.
  - Otherwise (click originated on `viewportHost`), `absoluteX = clientX`.
- Compute normalized ratio: `ratio = (absoluteX - hostLeft) / hostWidth`, clamped/validated against `hostWidth > 0`.
- **Mode rules:**
  - If `layoutMode === 'scrolled' && !isFixedLayout`: always return `'toggle-hud'` (tapping anywhere in continuous scroll toggles the HUD without unexpected chapter jumps).
  - Otherwise (paginated or fixed-layout comic):
    - `ratio < 0.30` $\to$ `'prev'`
    - `ratio > 0.70` $\to$ `'next'`
    - `0.30 <= ratio <= 0.70` (wide 40% center band) $\to$ `'toggle-hud'`

### 3.2 Viewport Coordinate Projection, Host Fallback & Swipe Guard (`ebook-reader-viewport.ts`)

1. **Iframe `onClick`:**
   - Ignore clicks when text is selected (`doc.getSelection()?.toString().trim().length > 0`) or target is interactive (`a, button, input, textarea, select, [role="button"]`).
   - Guard against post-swipe synthetic `click` events on mobile: record `lastSwipeAt = Date.now()` inside `onTouchEnd` whenever a horizontal swipe turns a page, and ignore `onClick` if `Date.now() - lastSwipeAt < 350`.
   - Compute `iframeRect = doc.defaultView?.frameElement?.getBoundingClientRect()` and `hostRect = this.viewportHost()?.nativeElement.getBoundingClientRect()`.
   - Delegate to `resolveReaderTapZone(...)` and dispatch `prev()`, `next()`, or `centerTapped.emit()`.
2. **Outer Host Margin Tap Fallback:**
   - Attach a click listener on `#viewportHost` (or `host: { '(click)': 'onHostClick($event)' }`) that ignores events originating from interactive elements or synthetic post-swipe clicks and routes clicks in the outer margins around `foliate-view` through `resolveReaderTapZone(...)` so tapping in empty margins works identically.
3. **Scrolled-Mode User Scroll Notification:**
   - Emit a lightweight `userScrolled = output<void>()` (throttled/debounced) when the user actively scrolls inside `scrolled` mode so `ReaderPageComponent` can auto-hide the HUD during continuous reading.

### 3.3 Safe Vertical Margins (`ebook-reader-viewport.ts` & `reader-stylesheet.utils.ts`)

- In `EbookReaderViewportComponent.applyReaderTypography()`, ensure `foliate-view` renderer receives a safe minimum vertical margin/gap (e.g., `Math.max(prefs.marginPx, 24)` vertical breathing room via `margin` attribute or `body` block padding in `buildReaderDocumentCss()`), while respecting the user's horizontal `marginPx` preset (`compact`/`balanced`/`wide`).
- Ensure the viewport container in `reader-page.html` respects `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` so book lines never render under mobile notches or home indicators.

### 3.4 `autoHideHud` Preference & Settings Parity (`AGENTS.md` Rule 11)

- Add `autoHideHud: boolean` to `EbookReaderPreferences` with default `true` in `DEFAULT_EBOOK_READER_PREFERENCES`.
- Add `autoHideHud: z.boolean().catch(DEFAULT_EBOOK_READER_PREFERENCES.autoHideHud)` to `EbookReaderPreferencesSchema`.
- Expose the toggle in:
  1. `/settings?tab=catalog` (`SettingsCatalogReadingSectionComponent`, eBook reader defaults card).
  2. `ReaderAppearancePanelComponent` (live toggle inside `/reader/:id`).
- Register the new setting in `SETTINGS_SEARCH_ENTRIES` (`settings-navigation.model.ts`).
- Add `es` and `en` i18n labels/descriptions in `reader.i18n.ts` and `settings.i18n.ts`.

### 3.5 HUD Auto-Hide Behavior (`reader-page.ts`)

- When `appPreferences.readerPreferences().autoHideHud` is `true` and `activeDrawer() === null`:
  - Auto-hide `hudVisible.set(false)` when the user navigates pages (`goNext()`, `goPrev()`, or `onViewportLocationChanged()` after `hasSeenInitialRelocate` has fired due to swipe/tap/wheel/keyboard navigation) or when `userScrolled` fires in scrolled mode.
  - Do **not** auto-hide when the user is actively scrubbing the bottom range slider (`scrubCommitted` may keep HUD open or auto-hide cleanly only on subsequent page turns) or when any drawer (`toc`, `search`, `bookmarks`, `appearance`) is open.
- When `autoHideHud` is `false`: `hudVisible` only changes on explicit user toggle (center tap, visual Hide/Show button, `M`, or `Escape`).

---

## 4. Verification & Acceptance Criteria

- [ ] Unit tests in `reader-tap-zone.utils.spec.ts` verify `30% / 40% / 30%` boundaries, multi-page shifted `iframeLeft` offsets (simulating page 5 of a chapter), scrolled-mode always-toggle behavior, and zero-width guards.
- [ ] Unit tests in `ebook-reader-viewport.spec.ts` verify center-tap emits `centerTapped` even when `iframeRect.left` is negatively offset, and horizontal swipe suppresses immediate synthetic click.
- [ ] Unit tests in `app-preferences.schema.spec.ts` / `reader-page.spec.ts` verify `autoHideHud` defaults to `true`, persists through Zod, and auto-hides the HUD on page turn only when enabled and no drawer is open.
- [ ] `npm run test:file` passes for all touched specs and `npm run verify:quiet` passes cleanly.
