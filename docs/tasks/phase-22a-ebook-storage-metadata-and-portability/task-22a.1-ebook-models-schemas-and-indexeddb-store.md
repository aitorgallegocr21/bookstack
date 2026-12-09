# Task 22A.1: eBook Domain Models, Zod Schemas & Isolated IndexedDB `ebookFiles` Store

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Establish strict TypeScript domain contracts, Zod runtime validation schemas, and an isolated IndexedDB `ebookFiles` ObjectStore (1:1 per `bookId`) so binary eBook payloads remain completely decoupled from the lightweight `books` catalog store.

---

## Target Files & Line Pointers

- `src/app/features/books/models/ebook.model.ts` _(New)_ — Define `EbookFormat`, `SUPPORTED_EBOOK_EXTENSIONS`, `EbookSummary`, `EbookBookmark`, `EbookFileRecord`, `EbookFileInfo`, `EbookExtractedMetadata`, and `EbookMetadataMergePlan`.
- `src/app/features/books/schemas/ebook.schema.ts` _(New)_ — Define Zod schemas (`EbookFormatSchema`, `EbookBookmarkSchema`, `EbookSummarySchema`) with strict bounds and safe string/number guards.
- `src/app/features/books/models/book.model.ts` — Add optional `ebook?: EbookSummary` field on `Book`.
- `src/app/features/books/schemas/book.schema.ts` — Accept optional `ebook: EbookSummarySchema.optional()` inside `BookSchema` while maintaining 100% backwards compatibility with existing records and backups.
- `src/app/core/services/storage-adapter.service.ts` — Increment IndexedDB schema version and create the isolated `ebookFiles` ObjectStore (`keyPath: 'bookId'`); add low-level `getEbookFile`, `putEbookFile`, `deleteEbookFile`, `listEbookFileInfos`, and `clearEbookFiles` methods with `QuotaExceededError` handling.
- `src/app/features/books/services/ebook-storage.service.ts` _(New)_ — Signal-backed facade orchestrating 1:1 eBook binary CRUD, reactive `ebookIndex` (`Map<string, EbookFileInfo>`), total eBook byte usage, and orphan cleanup.
- `src/app/features/books/services/books.service.ts` — Cascade-delete any attached `ebookFiles` entry when `deleteBook(id)` is called.
- `src/app/features/books/services/ebook-storage.service.spec.ts` _(New)_ — Vitest unit tests using `fake-indexeddb`.

---

## Functional & Architectural Requirements

1. **Supported Formats & Lightweight Book Summary (`ebook.model.ts`):**
   - `EbookFormat = 'epub' | 'mobi' | 'azw3' | 'fb2' | 'cbz'`.
   - `EbookSummary` (persisted on `Book.ebook`, kept tiny so JSON backups and catalog signals stay fast):
     - `format: EbookFormat`
     - `fileName: string`
     - `sizeBytes: number`
     - `uploadedAt: string` (UTC ISO-8601)
     - `estimatedPages?: number` (eBook's internal/estimated page count, kept separate from `Book.totalPages` so physical page counts are never lost)
     - `lastCfi?: string` (exact CFI position for Phase 22B reader resume)
     - `progressFraction?: number` (`0..1`)
     - `bookmarks?: EbookBookmark[]` (lightweight CFI + label + createdAt list used in Phase 22B)
2. **Binary Record (`EbookFileRecord` in `ebookFiles` ObjectStore):**
   - `{ bookId: string; fileName: string; mimeType: string; format: EbookFormat; sizeBytes: number; uploadedAt: string; blob: Blob }`.
   - Never mirror `ebookFiles` binaries into `localStorage` (IndexedDB only; if IndexedDB is unavailable or throws `QuotaExceededError`, surface a typed error code `'STORAGE_QUOTA_EXCEEDED' | 'INDEXEDDB_UNAVAILABLE'`).
3. **Database Upgrade Safety (`StorageAdapterService`):**
   - Increment IndexedDB version cleanly in `onupgradeneeded` using `if (!db.objectStoreNames.contains('ebookFiles')) { db.createObjectStore('ebookFiles', { keyPath: 'bookId' }); }` so existing `books`, `readingLogs`, and `seriesMetadata` stores are untouched.
4. **Cascade Integrity & Zero-Orphan Guarantee:**
   - Deleting a book via `BooksService.deleteBook(id)` automatically calls `EbookStorageService.deleteFile(id)`.
   - `EbookStorageService.detachFromBook(bookId)` removes the binary from `ebookFiles` AND clears `book.ebook` on the `Book` record while preserving all book metadata, cover, `currentPage`, `totalPages`, and `ReadingLog` history.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/books/services/ebook-storage.service.spec.ts`.
- Run `npm run test:file -- src/app/core/services/storage-adapter.service.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22A.1 checkbox in `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md` (Tier 1 sync).
