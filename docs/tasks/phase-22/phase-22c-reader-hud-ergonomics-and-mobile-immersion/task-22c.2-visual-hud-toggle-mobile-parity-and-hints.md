# Task 22C.2: Visual HUD Toggle Pill, Mobile Bookmarks Parity, Hairline Progress & One-Time Tap Hint

- **Phase:** [Phase 22C: Reader HUD Ergonomics, Tap-Zone Coordinate Fix & Mobile Immersion](index.md)
- **Status:** Pending (Depends on [Task 22C.1](task-22c.1-tap-zones-margins-and-auto-hide.md))
- **Estimated Scope:** `ReaderHudComponent`, `ReaderPageComponent` template/logic, one-time tap-zone hint, reduced-motion styling, `es`/`en` i18n, and Vitest component tests.

---

## 1. Objective

Provide unmistakable visual controls to hide and reopen the reader HUD (without ever obscuring book text), restore Bookmarks access on mobile viewports (`320px–639px`), display an ultra-discreet reading progress indicator while immersed, and guide first-time readers with a one-time tap-zone onboarding hint.

---

## 2. Targeted Files & Line Pointers

- `src/app/features/reader/components/reader-hud/reader-hud.ts`
- `src/app/features/reader/components/reader-hud/reader-hud.html`
- `src/app/features/reader/components/reader-hud/reader-hud.spec.ts`
- `src/app/features/reader/pages/reader-page/reader-page.ts`
- `src/app/features/reader/pages/reader-page/reader-page.html`
- `src/app/features/reader/pages/reader-page/reader-page.spec.ts`
- `src/app/core/i18n/domains/reader.i18n.ts`

---

## 3. Implementation Specification

### 3.1 Explicit Hide HUD & Focus/Fullscreen Controls (`reader-hud.html` / `.ts`)

1. **Hide HUD Button (Top Bar):**
   - Add a dedicated button (`data-testid="reader-hide-hud-btn"`, e.g. `LucideEyeOff` or `LucidePanelTopClose`, `min-h-[44px] min-w-[44px]`) emitting `hudToggleRequested.emit()`.
   - Include localized `aria-label` and `title` (with `(M)` shortcut hint on desktop).
2. **Distraction-Free / Fullscreen Parity:**
   - Keep `reader-fullscreen-btn` when `supportsFullscreen()` is true (entering fullscreen also collapses the HUD automatically when `autoHideHud` is enabled, giving true 1-tap distraction-free immersion).
   - On browsers without Fullscreen API (e.g., iOS Safari), the explicit Hide HUD button still provides 1-tap distraction-free reading.

### 3.2 Discreet Floating "Show Menu" Corner Button (When `!visible()`)

- Render a floating button (`data-testid="reader-show-hud-btn"`) anchored in the **top-right corner** (respecting `max(0.5rem, env(safe-area-inset-top))` and `max(0.5rem, env(safe-area-inset-right))`), visible **only when `!visible()`** (with smooth fade/scale transition, disabled under `reducedMotion`):
  - Touch target: `min-h-[44px] min-w-[44px]` (WCAG 2.1 AA), visually styled as a compact, low-contrast semi-transparent pill/circle (`bg-surface/65 backdrop-blur-sm border border-subtle/70 text-ink-secondary opacity-65 hover:opacity-100 focus-visible:opacity-100`) so it blends gently into the top margin without distracting or blocking text.
  - Icon: `LucideMenu` or `LucideSlidersHorizontal` / `LucidePanelTopOpen` (`size="16"`).
  - Clicking emits `hudToggleRequested.emit()`, reopening the HUD immediately.

### 3.3 Mobile Bookmarks Button Parity (`320px–639px`)

- Remove `hidden sm:inline-flex` from `data-testid="reader-bookmarks-btn"` so mobile users have 1-tap access to CFI bookmarks directly from the top HUD bar.
- Audit top HUD bar spacing at `320px` and `375px` (`gap-1`, `px-2.5` on `< sm`):
  - On `< sm`, keep the essential action set compact and overflow-free (`Back`, `TOC`, `Search`, `Bookmarks`, `Appearance`, `Hide HUD`) by moving `Layout (Paginated/Scroll)` to `hidden sm:inline-flex` (it is already live-accessible inside `ReaderAppearancePanelComponent`!).
  - Verify `scrollWidth <= innerWidth` at `320px` and `375px` with every button maintaining `>= 44x44px` hit target.

### 3.4 Ultra-Discreet Progress Indicator (When `!visible()`)

- When `!visible()` and `isReady()`:
  - Render a `pointer-events-none` **`2px` hairline progress bar** fixed along the bottom edge (`bottom: env(safe-area-inset-bottom)`), filled to `progressPercent()%` using `bg-accent/70` over `bg-subtle/30` (`data-testid="reader-minimal-progress-bar"`).
  - Optionally render a tiny `10px` `tabular-nums` percentage micro-label (`data-testid="reader-minimal-progress-label"`, `text-ink-secondary/70`) tucked neatly in the bottom-right corner above the hairline so the reader can glance at progress without opening the HUD.

### 3.5 One-Time Tap-Zone Onboarding Hint

- Persist dismissal in `localStorage` under a dedicated key (e.g., `bookstack:reader-tap-hint-seen`).
- When the reader becomes ready (`isViewportReady()`) and the hint has never been seen:
  - Display a non-blocking, centered editorial pill (`data-testid="reader-tap-hint"`, `role="status"`, `aria-live="polite"`) concisely explaining:
    - Paginated mode: `"Toca los bordes para pasar página · Toca el centro para el menú"` (EN: `"Tap edges to turn pages · Tap center for menu"`).
    - Scrolled mode: `"Toca la pantalla para mostrar u ocultar el menú"` (EN: `"Tap screen to show or hide menu"`).
  - Auto-dismiss after `3500ms` (cleaned up via `DestroyRef`) OR immediately on first tap, page turn, HUD toggle, or key press, marking `localStorage` so it never reappears.

### 3.6 Reduced-Motion & i18n Governance (`AGENTS.md` Rule 11)

- Ensure `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` neutralize all transitions/animations on the floating Show HUD button, hairline progress bar, and one-time tap hint.
- Add all new UI strings in both `es` and `en` inside `src/app/core/i18n/domains/reader.i18n.ts`.

---

## 4. Verification & Acceptance Criteria

- [ ] Component tests in `reader-hud.spec.ts` verify:
  - `reader-hide-hud-btn` emits `hudToggleRequested` when HUD is visible.
  - `reader-show-hud-btn` renders when `visible()` is `false` and emits `hudToggleRequested` on click.
  - `reader-bookmarks-btn` is not hidden with `hidden sm:inline-flex`.
  - `reader-minimal-progress-bar` and `reader-minimal-progress-label` render only when `!visible() && isReady()`.
- [ ] Component tests in `reader-page.spec.ts` verify one-time tap hint appears once, dismisses on interaction/timeout, and persists dismissal in `localStorage`.
- [ ] `npm run verify:quiet` and `npm run test:e2e` pass cleanly.
