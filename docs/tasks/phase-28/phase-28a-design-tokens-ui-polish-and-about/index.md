# Phase 28A: Global Design Tokens, Select & Filter Polish, Discarded Catalog Parity, Mobile Loan & `/about` Overhaul

- **Status:** In Progress (Ready for Implementation — `/grill-me` Completed)
- **Target Release:** `v3.3.0` _(released only when all of Phase 28 — `28A` + `28B` + `28C` + intermediate fixes — is completed)_
- **Planned Branch:** `feat/phase-28a-design-tokens-ui-polish-and-about`
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Objective:** Establish a centralized, themeable CSS custom-property design token layer (`src/styles.css` + `docs/DESIGN_SYSTEM.md`), fix targeted UI/UX ergonomics across `<app-ui-select>`, `/settings?tab=catalog`, filter modals, mobile `BookDetailModal`, and `/books` `"All"` status parity for `discarded` books, and overhaul `/about` with a symmetric author card (offline-safe local avatar), dedicated Open-Source quick-access links, and external-platform trademark disclaimers.

---

## Finalized `/grill-me` Design Decisions

1. **Design Tokens Scope:** Define the complete semantic token layer in `src/styles.css` (spacing, radii, control heights, modal widths) and adopt it immediately in `/settings?tab=catalog`, `<app-ui-select>`, and both advanced filter modals, while documenting the tokens in `docs/DESIGN_SYSTEM.md` for gradual adoption across the rest of the app in Phase 29.
2. **Mobile `BookDetailModal` Loan Button:** On `< 640px`, relocate the physical **Lend** button inline into the secondary CTA row alongside `Edit` (and `Reread` / `Discard` when applicable), keeping the active Loan banner, inline Lend form, and desktop vertical rail unchanged.
3. **`/about` Author Avatar:** Use a static local asset (`public/assets/author-avatar.webp` or `.png`) so `/about` remains 100% offline with zero external network requests or CSP changes, with automatic fallback to `AG` initials if the image fails to load.
4. **`/about` OSS Quick-Access Links:** Keep the Author Card clean with symmetric personal/project buttons (GitHub, Personal Website, Instagram, Source Code) and add a dedicated compact **"Open Source & Community"** card with quick-access pills for `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Issues, and Releases.

---

## Atomic Task Breakdown

- [ ] **[Task 28A.1: Global Themeable CSS Design Tokens & `/settings?tab=catalog` Spacing Fix](task-28a.1-global-design-tokens-and-settings-catalog-spacing.md)** — Define semantic spacing, radius, control-height, and modal-width CSS custom properties in `src/styles.css`, apply them to fix cramped spacing in `/settings?tab=catalog`, and document the token layer in `docs/DESIGN_SYSTEM.md`.
- [ ] **[Task 28A.2: Viewport-Aware `<app-ui-select>` Listbox Height & Mobile Ergonomics](task-28a.2-viewport-aware-ui-select-height-and-mobile-ergonomics.md)** — Dynamically compute available vertical viewport space (accounting for mobile floating dock height and `safe-area-inset-bottom`), raise the listbox height ceiling so short/medium lists avoid cramped scrolling while never clipping off mobile viewports, and adopt Phase 28A control tokens.
- [ ] **[Task 28A.3: Wider, Symmetrically Reorganized Catalog & Series Filter Modals](task-28a.3-wider-symmetric-catalog-and-series-filter-modals.md)** — Widen `<app-catalog-advanced-filters-modal>` and `<app-series-advanced-filters-modal>` (`max-w-4xl`) on tablet/desktop with a balanced 2-column grid while preserving 4-side mobile margins and `100dvh` safety.
- [ ] **[Task 28A.4: Discarded Books Parity in `/books` `"All"` & Mobile `BookDetailModal` Loan Relocation](task-28a.4-discarded-catalog-parity-and-mobile-loan-relocation.md)** — Include `discarded` books in `/books` `"All"` filter and counter while preserving strict exclusion from `/stats` and active Dashboard (`/`) KPIs; relocate the mobile `BookDetailModal` Lend button into the secondary CTA row to save a vertical line.
- [ ] **[Task 28A.5: `/about` Author Card Overhaul, OSS Quick-Access Links, Trademark Notice, Multi-Viewport E2E & `v3.3.0` Tier-2 Sync](task-28a.5-about-overhaul-oss-links-trademark-notice-and-e2e-sync.md)** — Polish the `/about` author card with symmetric links and an offline-safe local avatar + `AG` fallback, add the dedicated Open Source & Community quick-access card, add external-platform trademark disclaimers in `/settings?tab=data` and `/about`, add `tests/e2e/phase-28a-ui-polish-and-about.spec.ts` (`375px` & `1280px`), bump version to `3.3.0`, and complete Tier-2 documentation sync.

---

## Governance & Anti-Regression Checklist

- **Settings & Reduced Motion (`AGENTS.md` Rule 11):** No new settings toggles are required for Phase 28A; all CSS transitions/hover effects MUST preserve `motion-reduce:transition-none` and `html[data-reduced-motion='reduce']` compliance, and `/about` MUST make zero external network requests (`offlineMode` safe).
- **Form A11y & DevTools (`AGENTS.md` Section 6):** Preserve explicit `id`/`name`/`aria-labelledby` attributes on all `<app-ui-select>` and filter inputs, and keep CSP strict (no external `img-src` relaxation needed for the local author avatar).
- **Mobile-First Parity (`320px–1280px`):** Zero horizontal overflow (`scrollWidth <= clientWidth`), `>= 44x44px` touch targets, `100dvh` safe modal bounds, and zero `<app-ui-select>` bottom clipping on `375px` mobile viewports.
- **Version Policy:** Do **not** bump to `3.3.0` at the end of Phase 28A alone; **`v3.3.0` ships only after completing all three Phase 28 subphases (`28A` + `28B` + `28C`) and any fixes that arise**. Phase 28A completes with a Tier-2 doc sync on `develop` (or an intermediate pre-release patch if needed), reserving `3.3.0` for the final Phase 28C milestone.
