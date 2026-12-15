# Task 25B.1: Unified `ReadingAnnotation` Domain Model, IndexedDB v7 Store, Service & Legacy Bookmark Migration

- **Phase:** 25B — Unified Reading Notes/Quotes/Bookmarks, Home Recall Widget & PNG Quote Cards
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium) — IndexedDB v7 upgrade, Zod schema, reactive domain service, and idempotent migration

---

## Objective

Create the Local-First domain model, Zod validation schema, IndexedDB v7 `readingAnnotations` store (with `by_bookId` and `by_type` indexes), and reactive `ReadingAnnotationsService` unifying reading **notes**, **quotes**, and **bookmarks**, while transparently and idempotently migrating existing Phase 22B `book.ebook.bookmarks` entries.

---

## Scope & Implementation Details

### 1. Domain Model & Zod Schema (`@domain/books/`)

- **Create:**
  - `src/app/domain/books/models/reading-annotation.model.ts`
  - `src/app/domain/books/schemas/reading-annotation.schema.ts`
- **Data Contract (`ReadingAnnotation`):**
  - `id: string` (UUID)
  - `bookId: string`
  - `type: 'note' | 'quote' | 'bookmark'`
  - `content: string` (quote text, note body, or bookmark label — `.min(1).max(10_000)`)
  - `commentary?: string` (optional personal reflection attached to a quote or bookmark — `.max(4_000)`)
  - `pageNumber?: number` (`int().min(0).max(100_000)`)
  - `chapter?: string` (`.max(200)`)
  - `cfi?: string` (eBook EPUB/Foliate CFI location — `.max(1_000)`)
  - `progressFraction?: number` (`0..1`)
  - `favorite?: boolean`
  - `createdAt: string` / `updatedAt: string` (UTC ISO-8601)
- **Strict Rules:** Purely serializable, zero `@features/*` imports (`AGENTS.md` Section 6), explicit `.min()`/`.max()` bounds on all Zod primitives.

### 2. IndexedDB v7 Upgrade (`StorageAdapterService`)

- **Inspect & Edit:**
  - `src/app/core/services/storage-adapter.service.ts`
- **Requirements:**
  - Bump IndexedDB schema version from `6` to `7`.
  - Create object store `readingAnnotations` (`keyPath: 'id'`) with secondary indexes `by_bookId` (`'bookId'`) and `by_type` (`'type'`).
  - Support `getAll`, `getByIndex`, `put`, `putMany`, `delete`, `deleteMany`, and `clear` on `readingAnnotations` with safe LocalStorage fallback and `QuotaExceededError` handling.

### 3. `ReadingAnnotationsService` & Legacy Bookmark Migration

- **Create:**
  - `src/app/domain/books/services/reading-annotations.service.ts`
- **Requirements:**
  - Expose Signal-based state (`annotations`, `loading`) and computed selectors (`getByBookId(bookId)`, `quotes()`, `notes()`, `bookmarks()`, `recallCandidates()`).
  - Provide CRUD methods (`addAnnotation`, `updateAnnotation`, `deleteAnnotation`, `deleteByBookId`, `replaceAll`) using ACID batch helpers (`putMany`/`deleteMany`) with single signal emission.
  - Implement idempotent `migrateLegacyEbookBookmarks(books: Book[])`: scans books with non-empty `book.ebook.bookmarks`, converts missing bookmark IDs into `ReadingAnnotation` (`type: 'bookmark'`, preserving `id`, `cfi`, `label` → `content`, `progressFraction`, `createdAt`), persists them in a single `putMany` transaction, and clears migrated `book.ebook.bookmarks` safely (or marks migration complete) so bookmarks are never duplicated on reload.

---

## Verification & Tests

- **Unit Tests (`fake-indexeddb`):**
  - `src/app/domain/books/schemas/reading-annotation.schema.spec.ts`: Verify valid payloads, `.max()` bounds rejection, and optional field handling.
  - `src/app/core/services/storage-adapter.service.spec.ts`: Verify IndexedDB v6 → v7 upgrade creates `readingAnnotations` with `by_bookId` and `by_type` indexes without data loss.
  - `src/app/domain/books/services/reading-annotations.service.spec.ts`: Verify CRUD, `deleteByBookId`, and idempotent migration of legacy `book.ebook.bookmarks` (running migration twice creates zero duplicates).
- **Verification Gate:**
  - Run `npm run test:file -- src/app/domain/books/services/reading-annotations.service.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 25B.1 `[x]` in `docs/tasks/phase-25/phase-25b-unified-annotations-recall-widget-and-quote-cards/index.md` and commit with `feat(annotations): add ReadingAnnotation domain, IndexedDB v7 store and bookmark migration`.
