# Task 22B.3: Reading Themes, Typography Panel & Lightweight CFI Bookmarks

- **Phase:** [Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking](index.md)
- **Status:** Pending
- **Goal:** Give users fine-grained live control over reading themes and typography synced bidirectionally with `AppPreferencesService`, plus lightweight 1-click CFI bookmarks persisted on `Book.ebook.bookmarks`.

---

## Target Files & Line Pointers

- `src/app/features/reader/utils/reader-stylesheet.utils.ts` _(New)_ — Pure CSS generator translating `EbookReaderPreferences` + active BookStack theme into clean scoped stylesheets injected into `foliate-js` content documents.
- `src/app/features/reader/utils/reader-stylesheet.utils.spec.ts` _(New)_ — Unit tests verifying all 5 themes, font stacks, line-height/margin bounds, and `reducedMotion` rules.
- `src/app/features/reader/components/reader-appearance-panel/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Popover/bottom-sheet (`Aa`) exposing:
  - 5 Theme swatches: **Follow BookStack**, **Day Paper** (`#fcfaf5` / `#1f1d1a`), **Warm Sepia** (`#f4ecd8` / `#3b2f21`), **Editorial Night** (`#18181b` / `#e4e4e7`), **Pure OLED** (`#000000` / `#d4d4d8`).
  - Layout toggle: **Paginated** vs. **Continuous Scroll** (+ 2-column desktop spread toggle when paginated).
  - Font family selector: **Editorial Serif**, **Clean Sans**, **Monospace**, **OpenDyslexic** (locally bundled or clean fallback stack with zero external CDN calls).
  - Sliders/steppers: **Font Size** (`80%`–`200%`), **Line Height** (`1.2`–`2.2`), **Page Margins / Reading Width** (`compact` / `balanced` / `wide`), and **Text Alignment** (`Justify` / `Left`).
  - 1-click `"Reset to defaults"` button.
- `src/app/features/reader/components/reader-bookmarks-drawer/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Lightweight bookmarks drawer listing saved CFI bookmarks (chapter title, progress `%`, timestamp) with 1-click jump and delete actions, plus a header toggle button to bookmark/unbookmark the current location.
- `src/app/core/i18n/domains/reader.i18n.ts` — Add bilingual (`es` + `en`) keys for appearance controls and bookmarks.

---

## Functional & Architectural Requirements

1. **Bidirectional Settings Sync (`AppPreferencesService`):**
   - Adjusting any theme or typography control inside `/reader/:id` updates `AppPreferencesService.readerPreferences` immediately so the preference applies across all books and stays synced with `/settings?tab=catalog`.
2. **WCAG AA Contrast Across All 5 Reading Themes:**
   - Every theme palette (`Day Paper`, `Warm Sepia`, `Editorial Night`, `Pure OLED`, `Follow App`) enforces $\ge 4.5:1$ text contrast, styles both the outer reader chrome and the inner `foliate-js` document (including link colors and `img` brightness softening in dark/OLED modes without inverting photos awkwardly).
3. **Lightweight Bookmarks (Zero Heavy Overhead):**
   - Bookmarks store `{ id, cfi, label, progressFraction, createdAt }` inside `Book.ebook.bookmarks` (validated by `EbookBookmarkSchema`), so they automatically travel with lightweight JSON and `.ZIP` backups even when eBook binaries are excluded.
   - Text highlights and inline notes remain explicitly out of scope per Phase 22 product decisions.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/reader/utils/reader-stylesheet.utils.spec.ts`.
- Run `npm run test:file -- src/app/features/reader/components/reader-bookmarks-drawer/reader-bookmarks-drawer.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22B.3 checkbox in `docs/tasks/phase-22b-integrated-ebook-reader/index.md` (Tier 1 sync).
