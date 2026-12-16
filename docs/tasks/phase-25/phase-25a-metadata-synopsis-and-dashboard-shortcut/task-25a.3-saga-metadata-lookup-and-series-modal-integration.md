# Task 25A.3: External Saga/Series Metadata Lookup & `/series` Integration

- **Phase:** 25A — Smart Book & Saga Metadata, Dedicated Synopsis & Dashboard Reading Shortcut
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — new Local-First saga provider queries, Zod validation, and modal UX

---

## Objective

Introduce on-demand, Local-First external metadata lookup for **Sagas / Series** in `/series` so readers can auto-populate saga editorial descriptions, expected volume counts, publication status, and known volume reading order from public providers (Wikidata SPARQL + Open Library) with a single click—strictly respecting `offlineMode` and non-destructive field protection.

---

## Scope & Implementation Details

### 1. Series Domain & Zod Schema Extension (`@domain/series/`)

- **Inspect & Edit:**
  - `src/app/domain/series/models/series.model.ts` (`SeriesMetadata`)
  - `src/app/domain/series/schemas/series.schema.ts`
  - `src/app/features/settings/schemas/backup.schema.ts` (verify `SeriesMetadataSchema` propagation)
- **Requirements:**
  - Add optional `description?: string` (editorial saga synopsis, separated from personal `SeriesMetadata.notes`) with Zod `.max(5_000).optional()`.
  - Preserve 100% backward compatibility with existing IndexedDB `seriesMetadata` records and JSON/`.ZIP` backups.

### 2. Local-First Saga Metadata Lookup Service (`@features/series/`)

- **Create:**
  - `src/app/features/series/models/series-metadata-lookup.model.ts` (`SagaMetadataCandidate`, `SagaVolumeReference`, `SagaMetadataLookupResult`)
  - `src/app/features/series/schemas/series-metadata-lookup.schema.ts` (strict Zod schemas with `.max()` bounds)
  - `src/app/features/series/utils/series-metadata-providers.utils.ts` (pure Wikidata SPARQL + Open Library query builders & response mappers)
  - `src/app/features/series/services/series-metadata-lookup.service.ts`
- **Requirements:**
  - Query **Wikidata SPARQL** (book series entities `wd:Q277759` / `wd:Q1667921` matching series name + optional primary author hint) for localized label/description (`es`/`en`), publication status, volume count, and ordered volume list (`P1545` series ordinal).
  - Query **Open Library** search as secondary fallback for series volume count, primary author, and volume titles.
  - Enforce `appPreferences.offlineMode()` guard (immediate clean offline message without any `fetch()`), tiered `AbortSignal` timeouts (`4500ms` / `3500ms`), and deduplication/ranking by series name + author match.

### 3. `SagaDetailModalComponent` UI & Bilingual i18n

- **Inspect & Edit:**
  - `src/app/features/series/components/saga-detail-modal/saga-detail-modal.{ts,html}`
  - `src/app/core/i18n/domains/series.i18n.ts`
- **Requirements:**
  - Add an on-demand **"Search saga metadata"** button in `SagaDetailModalComponent` (disabled with clear tooltip/notice when `offlineMode` is active).
  - Display up to 5 ranked candidates showing provider badge, description snippet, expected volume count, and publication status; applying a candidate populates empty/confirmed fields (`description`, `expectedVolumes`, `publicationStatus`) without overwriting personal `notes`.
  - Render `metadata.description` cleanly inside `SagaDetailModalComponent` (separate from personal `notes`), with `<textarea>` `id`/`name` attributes and full WCAG 2.1 AA / `reducedMotion` compliance.

---

## Verification & Tests

- **Unit & Component Tests:**
  - `src/app/features/series/utils/series-metadata-providers.utils.spec.ts`: Verify Wikidata SPARQL + Open Library parsing, Zod validation, and volume ordinal sorting.
  - `src/app/features/series/services/series-metadata-lookup.service.spec.ts`: Verify `offlineMode` blocks `fetch()`, `AbortSignal` cancellation works cleanly, and candidate fusion ranks matches accurately.
  - `src/app/features/series/components/saga-detail-modal/saga-detail-modal.spec.ts`: Verify lookup trigger, candidate application, and non-destructive `notes` preservation.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/features/series/services/series-metadata-lookup.service.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25A.3 `[x]` in `docs/tasks/phase-25/phase-25a-metadata-synopsis-and-dashboard-shortcut/index.md` and commit with `feat(series): add local-first external saga metadata lookup and description field`.
