# Task 25B.5: Local Canvas PNG Quote Card Exporter (4 Styles × 3 Ratios) & `@defer` Preview Modal

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — Canvas rendering utility + `@defer` modal UI following the `/stats` Reading Card pattern

---

## Objective

Build a 100% client-side HTML5 Canvas **Quote Card PNG Exporter** and `@defer`-loaded preview modal allowing users to turn any saved quote or note into a crisp, editorial, shareable PNG image across **4 curated visual styles** (`Editorial Light`, `Editorial Dark`, `Adaptive Cover Tint`, `Warm Paper`) and **3 aspect ratios** (`1:1` Square, `4:5` Post, `9:16` Story)—with zero network calls and full privacy.

---

## Scope & Implementation Details

### 1. Pure Canvas Quote Card Renderer (`@features/books/utils/`)

- **Create:**
  - `src/app/features/books/utils/quote-card-export.utils.ts`
- **Reference Pattern:** Reuse the clean local Canvas architecture and typography wrapping discipline from `src/app/features/analytics/utils/reading-card-export.utils.ts`.
- **Specifications:**
  - **4 Curated Styles (`QuoteCardStyle`):**
    1. `editorial-light`: Clean warm alabaster canvas, crisp editorial dark ink, subtle accent hairline rule & quotation mark.
    2. `editorial-dark`: Deep charcoal editorial surface, high-contrast warm white typography, muted slate metadata.
    3. `cover-tint`: Ambient gradient derived from the book's `CoverColorService` dominant hue (falling back cleanly to the active `--accent-primary` palette when `adaptiveCoverTint` is disabled or no cover is available), guaranteeing WCAG AA text contrast.
    4. `warm-paper`: Classic literary cream/sepia paper tone with serif quote typography and framed editorial border.
  - **3 Aspect Ratios (`QuoteCardAspectRatio`):**
    - `1:1` (`1080 × 1080`) — Square
    - `4:5` (`1080 × 1350`) — Portrait Post
    - `9:16` (`1080 × 1920`) — Story / Vertical
  - **Card Content:**
    - Adaptive font scaling + smart multi-line word wrapping for short and long quotes (graceful ellipsis cap if exceeding max canvas lines).
    - Book title, author, optional location badge (`p. X` / `Cap. Y`), optional mini cover thumbnail (loaded safely from local `CoverBlobService` `ObjectURL`/blob, never triggering remote `fetch()` when `offlineMode` is active), and subtle toggleable `BookStack` watermark.
  - Export clean `Blob` / PNG download filename (`bookstack-quote-<slug>.png`) plus Web Share / Copy Image fallback where supported.

### 2. `@defer` Preview Modal & Entry Points

- **Create:**
  - `src/app/features/books/components/modals/quote-card-preview-modal/quote-card-preview-modal.{ts,html}`
- **Inspect & Edit:**
  - `src/app/features/books/components/modals/book-detail-modal/book-detail-modal.{ts,html}`
  - `src/app/features/dashboard/pages/dashboard-page/dashboard-page.{ts,html}`
  - `src/app/core/i18n/domains/books/modals.i18n.ts`
- **Requirements:**
  - Mount `<app-quote-card-preview-modal>` strictly inside `@defer` blocks so initial bundle size stays untouched (`AGENTS.md` Section 6).
  - Include accessible Style selector (4 swatches/pills), Aspect Ratio selector (`1:1`, `4:5`, `9:16`), optional Cover thumbnail & Location toggles (all with `id`/`name`), live Canvas preview, and Download PNG button.
  - Implement Escape-key dismissal, programmatic focus via `viewChild()`, `UiStateService.acquireScrollLock()`/`releaseScrollLock()`, and full `reducedMotion` compliance.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/books/utils/quote-card-export.utils.spec.ts`: Verify dimensions for all 3 aspect ratios, line-wrapping for long quotes, all 4 styles, and neutral fallback when cover tint is unavailable.
  - `src/app/features/books/components/modals/quote-card-preview-modal/quote-card-preview-modal.spec.ts`: Verify style/ratio switching re-renders preview, Escape closes modal, and download triggers cleanly.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/books/utils/quote-card-export.utils.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25B.5 `[x]` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md` and commit with `feat(quotes): add local Canvas PNG Quote Card exporter and deferred preview modal`.
