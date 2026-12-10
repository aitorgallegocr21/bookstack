# Phase 24: Smart Book & Saga Metadata, Dedicated Synopsis, Unified Notes/Quotes & Quote Cards

- **Status:** Planned (Draft Concept — Pending `/grill-me` after Phase 23)
- **Primary Goal:** Upgrade metadata intelligence across both books and sagas, separate editorial synopsis from personal notes, introduce unified reading notes/quotes/bookmarks, streamline Dashboard book access, surface random saved quotes/notes on Home, and add styled local image export for quotes.

---

## Captured Ideas & Functional Scope

1. **Smarter Book Metadata & New Saga Metadata Lookup:**
   - Improve book metadata search intelligence (better title/subtitle matching, author scoring, language prioritization, and multi-provider field fusion).
   - Introduce external metadata lookup for **Sagas/Series** (`/series`), leveraging existing Local-First public providers (e.g., Wikidata / Open Library) to auto-populate saga descriptions, expected volume counts, reading order, and primary authors.
2. **Dedicated `synopsis` Field on `Book`:**
   - Add a dedicated `synopsis` field to the `Book` domain model and Zod schemas so editorial book descriptions are cleanly separated from personal `notes`.
   - Allow metadata providers to auto-fill `synopsis` without overwriting user notes, preserving full backward compatibility in IndexedDB and JSON/ZIP backups.
3. **Unified Reading Notes, Quotes & Bookmarks:**
   - Provide a structured system to save and browse reading **notes**, **favorite quotes/passages**, and **bookmarks** for any book—supporting both eBooks (linked to `/reader/:id` CFI/chapter) and physical/audio books (linked to page/chapter).
   - Surface annotations cleanly inside Book Detail with direct navigation back to the exact reader location when available.
4. **Direct "Currently Reading" Shortcut to Book Detail:**
   - Enable comfortable one-click navigation from the Dashboard (`/`) "Currently Reading" hero card (e.g., clicking the cover or title) directly to the book's detail view without interfering with quick page progress updates or launching the eBook reader.
5. **Dashboard Random Quote / Note Recall Widget:**
   - Add a Home (`/`) widget or modal displaying a random saved quote, note, or bookmark to help readers revisit favorite passages.
   - Display book title and saved location (page/chapter), offer quick shuffle to another entry, and provide a direct shortcut to open the book or jump to that spot.
   - Include a visibility toggle in `/settings` (Rule 11).
6. **Styled Quote Card Image Export (PNG):**
   - Export saved quotes/passages as clean, shareable PNG images generated 100% locally via Canvas (reusing the privacy-first architecture from `/stats` Reading Cards), showing the quote, book title, author, and location.
   - Visual templates and typography presets to be defined during `/grill-me`.

---

## Open Design Questions (For `/grill-me`)

- Exact visual templates, aspect ratios, and color/tint options for exported Quote Cards.
- Whether the Dashboard random recall feature should be an inline Bento widget, an expandable modal, or both.
- Migration/coexistence strategy between existing Phase 22B lightweight reader CFI bookmarks and the unified annotations model.
