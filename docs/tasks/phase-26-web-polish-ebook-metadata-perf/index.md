# Phase 26: Web Polish, eBook UX, Metadata/Synopsis Enrichment & Book Detail Performance

- **Status:** Planned (Draft Concept — Pending `/grill-me` before atomic task breakdown)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Goal:** Eliminate real-world UX friction, close legacy metadata/synopsis gaps, add opt-in periodic metadata sync governance, and resolve the hardware/GPU usage spike observed when opening `BookDetailModal`.

---

## Planned Workstreams

### 1. Mobile eBook Attachment Card UX (`BookDetailModal`)

- Redesign the attached eBook block in `book-detail-modal.html` for mobile viewports (`320px–639px`): stack file info (`format` badge, readable filename, size, sync progress) cleanly above full-width / balanced `grid-cols-2` **Replace** and **Remove** buttons (`>= 44px` touch targets, zero awkward wrapping or horizontal overflow).

### 2. Enhanced eBook Text Selection, Highlights, Notes & Bookmarks

- Upgrade the in-reader selection experience (`foliate-js` reader view) on both desktop and mobile touch so readers can comfortably select any text fragment while reading and choose in a clean floating action popover how to save it (**Quote**, **Note**, or **Bookmark**, with optional quick comment/tag), syncing bidirectionally with `ReadingAnnotationsService` and `BookDetailModal`.

### 3. Full Metadata & Synopsis Enrichment, Missing-Fields Audit & Legacy Notes Helper

- **Extend Enrichment Engine:** Update `CoverEnrichmentService` and `cover-enrichment-merge.utils.ts` (which currently backfill only `cover`, `totalPages`, `publicationYear`, `publisher`, `isbn`, and `series`) to also detect and non-destructively backfill missing **`synopsis`** and **`genre`** fields.
- **Metadata Search Engine Upgrade:** Add an on-demand Open Library `/works/{key}.json` description fallback when search results omit `description`, complementing Google Books and Apple Books synopsis extraction.
- **Settings Missing-Fields Diagnostic Panel (`/settings?tab=data`):** Show an actionable summary listing which books are missing `synopsis`, `cover`, `isbn`, `publisher`, `publicationYear`, `genre`, or `totalPages`, with 1-click targeted enrichment.
- **Legacy Notes → Synopsis Migration Helper:** Offer an optional safe utility to inspect older books that have `notes` populated but empty `synopsis` so users can move or copy legacy blurbs into the dedicated `synopsis` field without losing personal notes.

### 4. Periodic Auto-Metadata Sync Preference (`/settings`)

- Add `metadataAutoSyncFrequency` (`'off' | 'daily' | 'weekly' | 'monthly'`) and `lastMetadataAutoSyncAt` to `AppPreferencesService` + Zod schema, expose it in `/settings?tab=data`, register it in `SETTINGS_SEARCH_ENTRIES`, and translate it in `es` and `en`.
- Run silently during browser idle time only when enabled, due, and `offlineMode()` is `false` (strictly respecting rate limits and zero blocking of UI interaction).

### 5. Book Detail Modal Hardware / GPU & CPU Performance Fix

- Profile and resolve the hardware usage spike observed when `BookDetailModalComponent` is open:
  - Audit and optimize the full-screen `backdrop-blur-sm` (`backdrop-filter: blur(...)`) compositor layer over the catalog grid and scrolling modal content (preferring GPU-light translucent scrim / isolated layer composition and honoring `reducedMotion`).
  - Defer below-the-fold heavy child sections (`<app-book-annotations-section>`) with `@defer` to avoid eager mount spikes on modal open.
  - Remove the leftover `CommonModule` import from `book-detail-modal.ts` (anti-regression guardrail).
  - Replace repeated `new Date()` allocations inside `bookLogs` `.sort()` with lightweight ISO string comparison.
  - Validate CPU/GPU frame budget improvement with unit/regression checks and browser profiling.

---

## Pre-Implementation Checklist

- [ ] Run `/grill-me` to finalize exact UX details (reader selection popover, legacy notes migration UX, auto-sync cadence defaults, and backdrop visual style).
- [ ] Split into atomic `task-26.X-*.md` specs.
