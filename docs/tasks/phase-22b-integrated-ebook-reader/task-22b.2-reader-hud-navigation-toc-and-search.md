# Task 22B.2: Auto-Hiding HUD, Navigation Ergonomics, Interactive TOC & Full-Text Search

- **Phase:** [Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking](index.md)
- **Status:** Pending
- **Goal:** Build the tactile, distraction-free reading interface around the `foliate-js` viewport: collapsible top/bottom HUD, progress scrubber with chapter preview, multi-input navigation (swipe, tap zones, keyboard, wheel), 1/2-column & scroll modes, hierarchical TOC drawer, and full-text in-book search.

---

## Target Files & Line Pointers

- `src/app/features/reader/components/reader-hud/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Auto-hiding translucent top bar and bottom scrubber bar honoring `env(safe-area-inset-top/bottom)` and `reducedMotion`.
- `src/app/features/reader/components/reader-toc-drawer/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Accessible slide-over drawer displaying nested chapters (`toc`), highlighting the active chapter, and jumping on click.
- `src/app/features/reader/components/reader-search-drawer/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Full-text search panel streaming matches from `foliate-js` with chapter labels, highlighted match excerpts, result counter, and 1-click navigation + highlight pulse.
- `src/app/features/reader/pages/reader-page/` — Coordinate HUD visibility, tap zones, keyboard shortcuts, fullscreen API (`requestFullscreen` / `exitFullscreen`), and mutually exclusive side drawers (opening TOC closes Search/Bookmarks/Appearance).
- `src/app/core/i18n/domains/reader.i18n.ts` — Add `es`/`en` keys for HUD tooltips, TOC, search states, shortcuts, and remaining-time labels.

---

## Functional & Architectural Requirements

1. **Auto-Hiding HUD & Ergonomic Controls:**
   - Center tap/click (middle 40% horizontal zone) or pressing `M` toggles the HUD; pressing `Escape` closes any open drawer first, then hides the HUD.
   - **Top Bar:** Back button (returns cleanly to previous route or `/books`), book title + current chapter subtitle, TOC button, Search button, Bookmarks button, Appearance (`Aa`) button, Fullscreen button (hidden on browsers without Fullscreen API).
   - **Bottom Bar:** Interactive range scrubber (`0..100%`) showing live chapter name preview while dragging, global `%`, projected `page X / Y` (`tabular-nums`), and estimated time remaining (derived from the user's average reading pace or a sensible fallback).
2. **Multi-Input Navigation:**
   - **Touch/Mobile:** Horizontal swipe left/right (in paginated mode) + left 30% / right 30% tap zones (`>= 44×44px` hit areas).
   - **Keyboard (Desktop):** `ArrowRight` / `PageDown` / `Space` (next), `ArrowLeft` / `PageUp` / `Shift+Space` (prev), `Ctrl/Cmd+F` (open in-book search), `F` (toggle fullscreen), `T` (toggle TOC), `B` (toggle bookmark).
   - **Mouse Wheel:** Debounced page turn in paginated mode; native smooth scrolling in continuous scroll mode.
   - **Responsive Columns:** Automatically 1 column on mobile/tablet (`< 1024px`); optional 1-column vs. 2-column open-book spread on wide desktop screens in paginated mode.
3. **Reduced Motion & Accessibility:**
   - All HUD/drawer transitions use discrete CSS properties (`transition-opacity`, `transition-transform`) and neutralize instantly under `html[data-reduced-motion='reduce']` / `@media (prefers-reduced-motion: reduce)`.
   - All icon buttons have `aria-label`, `title`, visible `:focus-visible` rings, and `>= 44×44px` touch targets.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/reader/components/reader-hud/reader-hud.spec.ts`.
- Run `npm run test:file -- src/app/features/reader/components/reader-toc-drawer/reader-toc-drawer.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22B.2 checkbox in `docs/tasks/phase-22b-integrated-ebook-reader/index.md` (Tier 1 sync).
