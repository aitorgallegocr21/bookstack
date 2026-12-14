# Task 21.5: Enrichment Report Direct Book Navigation & Updated Books Tracking (`/settings`)

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Track books enriched with new covers or metadata during automated enrichment in `/settings` (`updatedItems`) and turn every book entry across the Updated Report, Skipped Report, and Visual Assistant Not-Found list into a direct link to `/books?bookId=<id>` so users can jump straight to the book detail modal.

---

## Target Files & Line Pointers

- `src/app/features/settings/models/cover-enrichment.model.ts` (`L25-L64`) — Define `CoverEnrichmentUpdatedField` (`'cover' | 'totalPages' | 'publicationYear' | 'publisher' | 'isbn' | 'series'`) and `CoverEnrichmentUpdatedItem`, and add `updatedItems: CoverEnrichmentUpdatedItem[]` to `CoverEnrichmentState`.
- `src/app/features/settings/services/cover-enrichment.service.ts` (`L25-L102` and batch update loop) — Return `updatedFields: CoverEnrichmentUpdatedField[]` from `mergeCandidateIntoBook()` and append enriched records to `state.updatedItems`.
- `src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.ts` & `cover-enrichment-section.html` (`L426-L527`) — Render an expandable **Updated Books** section inside the verification report (showing which fields were inserted as compact badges) and add `[routerLink]="['/books']" [queryParams]="{ bookId: item.bookId }"` navigation links on every row in Updated, Skipped, and Visual Assistant Not-Found lists.
- `src/app/core/i18n/domains/settings.es.ts` & `settings.en.ts` (or equivalent domain i18n file under `src/app/core/i18n/domains/`) — Add bilingual labels for updated report heading, field badges (`Portada`, `Páginas`, `Año`, `Editorial`, `ISBN`, `Saga`), and `"Ver libro"` / `"Open book"` link aria-labels.
- `src/app/features/settings/services/cover-enrichment.service.spec.ts` & `cover-enrichment-section.spec.ts` — Add unit/component tests verifying `updatedItems` tracking and `/books?bookId=` links.

---

## Functional & Architectural Requirements

1. **Track Enriched Books (`CoverEnrichmentService`):**
   - Extend `mergeCandidateIntoBook()` return value to include `updatedFields: CoverEnrichmentUpdatedField[]`.
   - Whenever `coverChanged || metadataChanged`, record `{ bookId, title, author, isbn, updatedFields }` into `state().updatedItems` (deduplicated by `bookId` within a run).
   - Reset `updatedItems: []` when starting a new enrichment batch.
2. **Direct Book Links (`CoverEnrichmentSectionComponent`):**
   - Leverage the existing `/books?bookId=<id>` deep-link handler in `BooksPage` (`src/app/features/books/pages/books-page/books-page.ts`, `L106-L112`), which automatically opens `BookDetailModalComponent` for that book.
   - Make the report toggle button visible whenever `state().updatedItems.length > 0 || state().skippedItems.length > 0`.
   - Inside the expanded report:
     - **Updated / Inserted Data list (`data-testid="enrichment-updated-report"`):** Shows each updated book with compact badges for inserted fields (`Portada`, `Páginas`, `Editorial`, `Año`, `ISBN`, `Saga`) and a `>= 44px` accessible `<a [routerLink]="['/books']" [queryParams]="{ bookId: item.bookId }">` button/link (`Ver libro`).
     - **Skipped Books list (`data-testid="enrichment-skipped-report"`):** Keeps the failure reason badge and adds the same direct `<a [routerLink]="['/books']" [queryParams]="{ bookId: item.bookId }">` link so users can manually edit or upload a cover.
     - **Visual Assistant Not-Found list (`data-testid="visual-assistant-not-found-list"`):** Also links each book directly to `/books?bookId=<id>`.
3. **Accessibility & Mobile Parity:**
   - Ensure every book link has `min-h-[44px]` touch ergonomics, clear focus-visible ring, and zero horizontal overflow on `320px` viewports.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/settings/services/cover-enrichment.service.spec.ts`.
- Run `npm run test:file -- src/app/features/settings/components/cover-enrichment-section/cover-enrichment-section.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.5 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
