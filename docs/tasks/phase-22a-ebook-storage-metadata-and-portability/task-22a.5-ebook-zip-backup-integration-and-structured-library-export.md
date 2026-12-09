# Task 22A.5: Full `.ZIP` Backup eBook Parity & Structured Author/Saga eBook `.ZIP` Export (`/settings`)

- **Phase:** [Phase 22A: eBook Binary Storage, Multi-Format Metadata Extractor, Settings & `.ZIP` Portability](index.md)
- **Status:** Completed
- **Goal:** Incorporate attached eBook binaries into BookStack's full `.ZIP` backup/restore pipeline (including AES-GCM encrypted bundles) AND introduce a dedicated **Structured eBook Library `.ZIP` Export** that packages only eBook files into a clean `<Author>/<Saga>/<Book>` folder hierarchy from the archive root.

---

## Target Files & Line Pointers

- `src/app/features/settings/utils/ebook-export-tree.utils.ts` _(New)_ — Pure folder/filename builder & cross-OS sanitizer producing the structured eBook `.ZIP` paths (`<Author>/<Saga>/01 - <Title>.<ext>` and `<Author>/<Standalone Title>.<ext>`) with deterministic collision avoidance.
- `src/app/features/settings/utils/ebook-export-tree.utils.spec.ts` _(New)_ — Comprehensive unit tests covering accents, illegal filesystem chars (`/\:*?"<>|`), multi-volume sagas, unnumbered saga volumes, missing authors, standalone books, and duplicate title collisions.
- `src/app/features/settings/models/data-portability.model.ts` — Extend `ExportZipOptions` (`includeEbooks?: boolean`), `ImportPreviewSummary` (`ebookFilesCount`, `ebookTotalBytes`), and backup manifest metadata.
- `src/app/features/settings/schemas/backup.schema.ts` — Support optional `ebooks` manifest array in `BackupEnvelopeSchema` (backwards-compatible with older backups).
- `src/app/features/settings/services/data-portability.service.ts` — Implement:
  1. **Full `.ZIP` Backup Export (`includeEbooks: true`):** Store each attached binary at `ebooks/<bookId>.<ext>` inside the `.ZIP` (using `STORE` / uncompressed ZIP entry mode for already-compressed formats like `.epub`/`.cbz` to maximize speed and minimize memory!), compatible with AES-GCM password encryption.
  2. **Full `.ZIP` Backup Import (`Merge` & `Overwrite`):** Parse `ebooks/*` entries, report `ebookFilesCount` and `ebookTotalBytes` in `ImportPreviewSummary`, and restore binaries cleanly into `EbookStorageService` (remapping `bookId` cleanly if needed during `Merge` and wiping/replacing during `Overwrite`).
  3. **Structured eBook Library `.ZIP` Export (`exportStructuredEbooksZip()`):** Build a clean `.ZIP` archive containing **only** the attached eBook binaries organized from the ZIP root by Author, Saga, and Standalone books.
- `src/app/features/settings/components/data-portability-section/` — Add:
  - Optional checkbox `"Include attached eBook files (N files · X MB)"` on the Full `.ZIP` Backup card (unchecked by default for lightweight daily backups; disabled with helper copy when 0 eBooks are attached).
  - New dedicated export card/button: **"Export eBook Library (.ZIP by Author & Saga)"** showing file count, total size, and a brief folder-structure preview (`Author/Saga/01 - Title.epub` & `Author/Title.epub`).
- `src/app/core/i18n/domains/settings.i18n.ts` — Add bilingual (`es` + `en`) copy for both export modes and import preview counters.

---

## Functional & Architectural Requirements

1. **Structured eBook Library `.ZIP` Hierarchy (Exact Root Layout):**
   - Root of the `.ZIP` contains **only** author folders (no extra wrapper folder, no JSON noise):
     ```text
     Brandon Sanderson/
       El Archivo de las Tormentas/
         01 - El camino de los reyes.epub
         02 - Palabras radiantes.epub
       Elantris.epub
     Ursula K. Le Guin/
       Terramar/
         01 - Un mago de Terramar.epub
       La mano izquierda de la oscuridad.azw3
     ```
   - **Folder & Filename Rules (`ebook-export-tree.utils.ts`):**
     - **Author folder:** Trimmed `book.author`; fallback to localized `"Sin autor"` (`es`) / `"Unknown Author"` (`en`) when empty.
     - **Saga subfolder (when `book.series?.name` is present):** Sanitized `book.series.name`.
       - If `book.series.volume` is a valid positive number: prefix filename with zero-padded volume (`01 - <Title>.<ext>`, or `01.5 - <Title>.<ext>` for novellas/decimals).
       - If `book.series.volume` is omitted: `<Title>.<ext>` inside the saga folder.
     - **Standalone book (no `book.series?.name`):** Placed directly under `<Author>/<Title>.<ext>`.
     - **Filesystem Sanitization:** Strip/replace reserved characters (`<>:"/\|?*` and control chars), collapse whitespace, trim trailing dots/spaces (Windows safety), and cap path segments to a safe length (`<= 120` chars).
     - **Collision Safety:** If two books resolve to the exact same path, deterministically append ` (2)`, ` (3)`, etc. before the extension so no file is ever overwritten inside the `.ZIP`.
2. **Memory & Performance Optimization for Binary `.ZIP` Packaging:**
   - Formats like `.epub`, `.cbz`, and `.fb2.zip` are already ZIP-compressed; write them using ZIP method `0` (`STORE`) inside `zip-archive.utils.ts` (avoiding redundant `CompressionStream` CPU/memory overhead on multi-megabyte files).
3. **Full `.ZIP` Round-Trip Integrity:**
   - Importing a `.ZIP` without `ebooks/` must continue working identically to Phase 21.
   - Importing a `.ZIP` with `ebooks/` in `Overwrite` mode clears old `ebookFiles` and restores all archived binaries; in `Merge` mode, preserves existing local eBooks unless absent or explicitly matched.

---

## Verification & Testing

- Run `npm run test:file -- src/app/features/settings/utils/ebook-export-tree.utils.spec.ts`.
- Run `npm run test:file -- src/app/features/settings/services/data-portability.service.spec.ts`.
- Run `npm run verify:quiet` before committing.
- Update Task 22A.5 checkbox in `docs/tasks/phase-22a-ebook-storage-metadata-and-portability/index.md` (Tier 1 sync).
