# Task 22B.1: Distraction-Free `/reader/:id` Route Shell, `foliate-js` Viewport Bridge & App Entry Points

- **Phase:** [Phase 22B: Integrated eBook Reader (`/reader/:id`), Typography/Themes & Automatic Session Tracking](index.md)
- **Status:** Pending
- **Goal:** Create the lazy-loaded `/reader/:id` feature route that hides the main navigation shell for full-viewport reading, mount `foliate-js` cleanly inside an Angular 22 Signal viewport component across all 5 supported formats, and expose `"Read now"` entry points across Dashboard, Catalog, and `BookDetailModal`.

---

## Target Files & Line Pointers

- `src/app/app.routes.ts` — Add lazy route `{ path: 'reader/:id', loadComponent: () => import('./features/reader/pages/reader-page/reader-page').then((m) => m.ReaderPageComponent) }`.
- `src/app/app.ts` / `src/app/app.html` — Hide `<app-sidebar>` and `<app-bottom-nav>` (and remove shell padding) when the active route is `/reader/*` so the reader owns `100dvh` cleanly.
- `src/index.html` — Audit CSP directives (`frame-src`, `child-src`, `blob:`, `img-src`, `style-src`) so `foliate-js` internal sandboxed iframes/blob URLs render reliably across Chromium, Firefox, and Safari with zero unsafe external relaxations.
- `src/app/features/reader/models/reader.model.ts` _(New)_ — Define `ReaderLocationState`, `ReaderTocItem`, `ReaderSearchMatch`, `ReaderLoadError`, and `ReaderViewportState`.
- `src/app/features/reader/components/ebook-reader-viewport/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Angular `OnPush` component hosting `foliate-js` (`makeBook`, `<foliate-view>` / `Paginator` / `FixedLayout`), exposing reactive Signals (`isReady`, `location`, `toc`, `error`) and imperative methods (`next()`, `prev()`, `goTo(target)`, `goToFraction(f)`, `search(query)`, `applyStyles(prefs)`), with guaranteed DOM/Blob URL cleanup on `DestroyRef.onDestroy`.
- `src/app/features/reader/pages/reader-page/` _(New: `.ts`, `.html`, `.spec.ts`)_ — Route coordinator reading `:id`, fetching `Book` + `EbookFileRecord` from `EbookStorageService`, handling missing-book or missing-file recovery states (with a button to attach a file or return to `/books`).
- `src/app/features/dashboard/components/currently-reading-hero/` — Show a clean `"Read"` / `"Leer"` CTA button when the active book has `book.ebook` attached.
- `src/app/features/books/components/book-detail-modal/` — Show a prominent primary `"Read now"` button when `book.ebook` is attached.
- `src/app/features/books/components/book-grid-card/`, `book-detailed-card/`, `book-compact-row/` — Add quick-open reader action when `book.ebook` is present (respecting mobile touch bounds and zero overflow).
- `src/app/core/i18n/domains/reader.i18n.ts` _(New)_ + `es.ts` / `en.ts` / `i18n.types.ts` — Register dedicated `reader` i18n domain.

---

## Functional & Architectural Requirements

1. **Zero Main-Bundle Impact:**
   - All `foliate-js` rendering code stays inside the lazy `/reader/:id` route chunk.
2. **Format Coverage & Comic Mode (`.cbz`):**
   - Automatically use reflowable `Paginator` for `.epub`, `.mobi`, `.azw3`, and `.fb2`, and `FixedLayout` / image-fit view for `.cbz` (fit-to-height / fit-to-width toggle).
3. **Graceful Recovery States:**
   - If `:id` does not exist or has no attached binary in `ebookFiles` (e.g., restored from a lightweight JSON backup without eBooks), display a clean editorial empty state with direct actions: **"Attach eBook file"** or **"Back to Library"**.
4. **Memory & Lifecycle Hygiene:**
   - Revoke any object URLs and invoke `foliate-js` `close()` / `destroy()` inside `DestroyRef.onDestroy` so switching books or leaving `/reader/:id` never leaks memory or iframe listeners.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/reader/pages/reader-page/reader-page.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22B.1 checkbox in `docs/tasks/phase-22b-integrated-ebook-reader/index.md` (Tier 1 sync).
