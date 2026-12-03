# Task 21.1: Books Catalog Advanced Filter Engine & Facet Extractors

- **Phase:** [Phase 21: Advanced Catalog & Saga Filters, Full `.ZIP` Portability & UX Fixes](index.md)
- **Status:** Completed
- **Goal:** Expand `CatalogFilterCriteria` and `CatalogFilterService` so users can filter `/books` by every meaningful attribute stored on `Book` (and linked `ReadingLog` years), with pure predicate functions, dynamic facet extractors, and removable active filter pill descriptors.

---

## Target Files & Line Pointers

- `src/app/features/books/models/catalog-filter.model.ts` (`L1-L32`) — Extend `CatalogFilterCriteria` and `DEFAULT_CATALOG_FILTER_CRITERIA` with new typed filter fields and union types.
- `src/app/features/books/services/catalog-filter.service.ts` (`L1-L455`) — Add pure matcher functions, inject `ReadingLogService` for reading-year filtering, add dynamic facet `computed()` signals, and update `activeSecondaryCount` / `hasActiveFilters` / `resetFilters`.
- `src/app/features/books/services/catalog-filter.service.spec.ts` — Add comprehensive unit tests for every new predicate, facet extractor, multi-genre matching, reading-year matching, and edge cases.
- `src/app/features/books/pages/books-page/books-page.ts` (`L81-L135`) — Keep `?genre=` query-param sync compatible with `genres: string[]`.

---

## Functional & Architectural Requirements

1. **Expanded `CatalogFilterCriteria` (`catalog-filter.model.ts`):**
   - Preserve existing fields (`searchQuery`, `status`, `format`, `minRating`, `seriesId`) and evolve genre filtering cleanly:
     - `genres: string[]` (multi-select; replace or mirror `genre?: string` while keeping `setGenre(genre?: string)` helper backwards-compatible for `/books?genre=` links).
     - `publisher?: string` (exact case-/diacritic-insensitive match against `book.publisher`).
     - `publicationYearMin?: number` and `publicationYearMax?: number` (inclusive bounds against `book.publicationYear`; books without `publicationYear` do not match when either bound is set).
     - `readingYear?: number` (matches books that have `startDate` or `endDate` in that year, OR at least one `ReadingLog` entry with `pagesRead > 0` in that year).
     - `pagesMin?: number` and `pagesMax?: number` (inclusive bounds against `book.totalPages`; UI will also offer quick presets `<200`, `200–400`, `400–600`, `600+`).
     - `sagaScope: 'all' | 'in-saga' | 'standalone'` (filter books belonging to any saga vs. standalone books; when `seriesId` is set, matches that specific saga).
     - `coverFilter: 'all' | 'has-cover' | 'missing-cover'` (`missing-cover` matches `!book.coverUrl?.trim()`, enabling 1-click discovery of books needing manual cover upload/search).
     - `metadataFilter: 'all' | 'missing-isbn' | 'missing-publisher' | 'missing-year' | 'missing-pages' | 'unrated' | 'has-notes'`:
       - `missing-isbn`: `!book.isbn?.trim() || !isValidIsbn(book.isbn)`
       - `missing-publisher`: `!book.publisher?.trim()`
       - `missing-year`: `!book.publicationYear`
       - `missing-pages`: `book.totalPages <= 1`
       - `unrated`: `book.rating === undefined || book.rating <= 0`
       - `has-notes`: `Boolean(book.notes?.trim())`
2. **Pure Predicate Helpers (`catalog-filter.service.ts`):**
   - Export pure, unit-testable functions: `matchesGenres`, `matchesPublisher`, `matchesPublicationYearRange`, `matchesReadingYear`, `matchesPageRange`, `matchesSagaScope`, `matchesCoverFilter`, `matchesMetadataFilter`.
   - Multi-genre matching uses **OR** semantics (matches if the book has at least one selected genre) so users can combine related tags (e.g., `Fantasía` + `Ciencia ficción`), and normalizes via `normalizeGenreKey()`.
   - Build a single-pass `Map<string, Set<number>>` of `bookId -> Set<readingYear>` in a `computed()` signal from `ReadingLogService.readingLogs()` + `BooksService.books()` so `filterBooks()` stays $O(N)$ with zero nested scans.
3. **Dynamic Facet Extractors (`CatalogFilterService`):**
   - `genreFrequencyList = computed<Array<{ tag: string; count: number }>>(...)` — sorted by `count` descending, then locale-alphabetical (feeds the smart Top-8 preview in Task 21.2).
   - `availablePublishers = computed<Array<{ name: string; count: number }>>(...)` — unique trimmed publishers sorted by count descending / alphabetical.
   - `availableReadingYears = computed<number[]>(...)` — sorted descending (`2026`, `2025`, ...), bounded by `temporal-bounds.utils.ts`.
   - `availableSeriesOptions = computed<Array<{ id: string; name: string; count: number }>>(...)` — unique sagas present in the catalog.
   - `activeSecondaryCount = computed<number>(...)` — counts every active secondary criterion (format, minRating, each active genre or genre group, publisher, publication year range, reading year, page range, sagaScope/seriesId, coverFilter, metadataFilter).
4. **URL & Query-Param Compatibility:**
   - Clicking a genre chip from `BookDetailModal` or `/stats` (`/books?genre=Fantasia`) continues setting `genres: ['Fantasia']` cleanly without breaking existing links.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/books/services/catalog-filter.service.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 21.1 checkbox in `docs/tasks/phase-21-advanced-filters-and-ux-fixes/index.md` (Tier 1 sync).
