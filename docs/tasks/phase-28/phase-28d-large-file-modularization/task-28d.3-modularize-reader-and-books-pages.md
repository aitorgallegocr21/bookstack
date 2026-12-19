# Task 28D.3: Modularize Reader & Catalog Pages (`reader-page.ts`, `ebook-reader-viewport.ts`, `books-page.ts`)

- **Phase:** Phase 28D
- **Recommended Model:** Gemini 4 Neon (Medium)
- **Status:** Completed

---

## Objective

Split `reader-page.ts` (`849` lines), `ebook-reader-viewport.ts` (`644` lines), and `books-page.ts` (`809` lines) into cohesive `< 400`-line modules while preserving all Signals, lifecycle cleanup, and UI interactions.

---

## Target Files

- `src/app/features/reader/pages/reader-page/reader-page.ts` → delegate calibration/selection/annotation/drawer orchestration into focused reader services/utils under `src/app/features/reader/{services,utils}/`
- `src/app/features/reader/components/ebook-reader-viewport/ebook-reader-viewport.ts` → extract `foliate-js` view setup, theme CSS injection, and tap/selection event binding helpers into `src/app/features/reader/utils/`
- `src/app/features/books/pages/books-page/books-page.ts` → extract bulk-action, shelf-filter, and modal/log handlers into `src/app/features/books/utils/` or dedicated feature helpers

---

## Requirements

1. Every refactored component and extracted helper MUST be `< 400` lines.
2. Preserve `OnPush`, `inject()`, `host`, `DestroyRef.onDestroy()` cleanup, `foliate-sanitizer.utils.ts` CSP guarantees, and all `data-testid` bindings.
3. Keep all existing unit tests green; pass `npm run verify:quiet`.
