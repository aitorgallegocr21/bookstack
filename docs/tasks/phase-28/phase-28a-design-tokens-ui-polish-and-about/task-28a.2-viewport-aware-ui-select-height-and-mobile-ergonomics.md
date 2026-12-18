# Task 28A.2: Viewport-Aware `<app-ui-select>` Listbox Height & Mobile Ergonomics

## Objective

Eliminate cramped `<app-ui-select>` dropdown scrolling on spacious viewports and prevent bottom-edge clipping on mobile screens by dynamically computing available viewport space above/below the trigger (accounting for the mobile floating dock and safe-area insets) and binding a responsive listbox `max-height`.

---

## Target Files & Line Pointers

- `src/app/shared/components/ui-select/ui-select.ts` _(L68–L71 placement signals, L112–L144 classes, L293–L303 `computePlacement()`)_
- `src/app/shared/components/ui-select/ui-select.html` _(L44–L56 listbox container)_
- `src/app/shared/components/ui-select/ui-select.spec.ts` _(new unit & viewport-placement regression tests)_

---

## Implementation Plan

1. **Dynamic Viewport-Aware Placement & `maxHeight` Calculation (`ui-select.ts`):**
   - Add a `listboxMaxHeightPx = signal<number>(360)` signal (defaulting to a generous ceiling such as `384px`).
   - Upgrade `computePlacement()` to:
     - Measure `rect = trigger.getBoundingClientRect()` and viewport height (`window.visualViewport?.height ?? window.innerHeight`).
     - Detect mobile bottom dock clearance: when `window.innerWidth < 768`, reserve bottom clearance for the floating navigation dock + margin (e.g., `88px` + safe margin, or reading computed `--mobile-dock-clearance` when available), and `16px` top/bottom viewport padding on desktop.
     - Compute `availableBelow = Math.max(0, viewportHeight - bottomClearance - rect.bottom - 10)` and `availableAbove = Math.max(0, rect.top - 16 - 10)`.
     - Decide `shouldOpenUpward`: flip upward when `availableBelow < Math.min(desiredHeight, 260) && availableAbove > availableBelow` (where `desiredHeight` estimates option count $\times 40\text{px} + 16\text{px}$, capped at `384px`).
     - Set `listboxMaxHeightPx` to `Math.max(140, Math.min(384, Math.floor(chosenSpace)))` so short/medium lists expand without unnecessary scrollbars when space permits, while long lists stay strictly inside the visible viewport without clipping behind the mobile dock.
   - Recompute placement on `open()` and cleanly on `window:resize` while open (cleaned up automatically via `host` listener or `DestroyRef`).
2. **Template & Token Adoption (`ui-select.html` & `ui-select.ts`):**
   - Replace hardcoded `max-h-60` on `#listboxEl` with `[style.max-height.px]="listboxMaxHeightPx()"` while keeping `overflow-y-auto` and `overscroll-contain`.
   - Adopt Phase 28A design tokens (`rounded-[var(--radius-control)]`, `min-h-[var(--control-height-md)]` / `min-h-[var(--control-height-sm)]`) cleanly without breaking existing visual parity or `reducedMotion` rules.
3. **Unit & Regression Tests (`ui-select.spec.ts`):**
   - Verify spacious desktop viewport grants a taller ceiling (`> 240px`, up to `384px`).
   - Verify near-bottom trigger on a `375x667` mobile viewport accounts for bottom dock clearance and either flips upward (`openUpward() === true`) or clamps `listboxMaxHeightPx()` so the menu never clips past the bottom safe zone.
   - Verify keyboard navigation (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Escape`) and ARIA attributes remain intact.

---

## Verification & Sync

- Run `npm run test:file -- src/app/shared/components/ui-select/ui-select.spec.ts`
- Run `npm run verify:quiet`
- Mark Task 28A.2 `[x]` in `docs/tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md` and commit (`feat(ui): make UiSelectComponent listbox height viewport-aware and mobile-safe`).
