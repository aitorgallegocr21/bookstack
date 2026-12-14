# Task 23.3: Book Form Modal Unification & DevTools Form Accessibility (`id`/`name`)

- **Phase:** Phase 23 — Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation
- **Pillars:** Pillar 1 (DRY Consolidation), Pillar 6 (`loading="lazy"`), Pillar 7 (DevTools Form A11y — fixes `tmp/info.log`)
- **Status:** Pending

---

## Objective

Eliminate ~850–1,000 lines of duplicated form code between `book-create-modal` (`528L` TS + `580L` HTML) and `book-edit-modal` (`583L` TS + `588L` HTML) — preparing a single clean form structure before Phase 24 adds the `synopsis` field — and resolve the Chrome DevTools `info.log` autofill/accessibility issue across all 19 form fields missing `id` and `name`, plus add `loading="lazy"` to the 2 remaining `<img>` tags.

---

## Detailed Requirements

### 1. Consolidate Shared Form Logic & Template Between `book-create-modal` and `book-edit-modal`

- Extract shared reactive form factory & antique-year confirmation helper into `src/app/features/books/utils/book-form.utils.ts` (e.g., `createBookFormGroup(fb: NonNullableFormBuilder)` with all 20 controls + validators, plus shared metadata-candidate patch orchestration).
- Create a shared standalone `OnPush` **`BookFormFieldsComponent`** (`src/app/features/books/components/book-form-fields/`) rendering the common ~420 lines of form fields (metadata lookup, title/author/ISBN/scanner CTA, publisher/year/pages/chapters/characters, status/format/rating/dates, series toggle + autocomplete chips, tag chips input, cover picker, notes textarea with explicit `id` + `name` bound via `idPrefix`).
- Keep thin `BookCreateModalComponent` (handles `createModalPrefill()`, `stagedEbook` staging, and `booksService.add()` + `ebookStorage.saveFile()`) and `BookEditModalComponent` (handles `bookId()` hydration, live eBook replace/remove, and `booksService.update()`) so all selectors, inputs, outputs, and existing unit/E2E tests stay 100% compatible.

### 2. Fix All 19 Form Fields Missing Both `id` and `name` (Eliminates `tmp/info.log`)

Add explicit, unique `id` and `name` attributes (using dynamic `[id]`/`[name]` inside `@for` loops or modal prefixes where needed) to every flagged control:

1. `src/app/core/components/confirm-dialog/confirm-dialog.html:143` (`<input type="checkbox">` — e.g. `id="confirm-dialog-suppress"` `name="confirmDialogSuppress"`)
2. `src/app/features/books/components/book-create-modal/book-create-modal.html:535` & `book-edit-modal.html:539` (unified in `BookFormFieldsComponent` `<textarea formControlName="notes">` — `[id]="idPrefix() + '-book-notes'"` `name="notes"`)
3. `src/app/features/books/components/ebook-attach-modal/ebook-attach-modal.html:48, 236, 337` (file input, manual physical pages input, metadata merge field checkboxes with `[id]="'ebook-merge-field-' + field.key"`)
4. `src/app/features/books/components/isbn-scanner/isbn-scanner.html:178, 237` (camera device `<select>`, fallback photo `<input type="file">`)
5. `src/app/features/reader/components/reader-appearance-panel/reader-appearance-panel.html:209, 254` (font size slider, line height slider)
6. `src/app/features/reader/components/reader-hud/reader-hud.html:304` (reading progress scrubber `<input type="range">`)
7. `src/app/features/reader/components/reader-search-drawer/reader-search-drawer.html:49` (in-book search `<input type="search">`)
8. `src/app/features/series/components/saga-detail-modal/saga-detail-modal.html:401` (bulk linker `<input type="search">`)
9. `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.html:173` (genre filter `<input type="text">`)
10. `src/app/features/settings/components/data-portability-section/data-portability-section.html:296, 458, 732, 755` (include eBooks ZIP checkbox, backup file input, restore preferences checkbox, auto-enrich on import checkbox)
11. `src/app/features/settings/pages/settings-page/settings-page.html:22` (settings search `<input type="text">`)

### 3. Add Missing `loading="lazy"` on Cover Images

- `src/app/features/books/components/book-detail-modal/book-detail-modal.html:59`
- `src/app/features/books/components/cover-picker/cover-picker.html:112`

---

## Target Files & Line Pointers

- `src/app/features/books/utils/book-form.utils.ts`
- `src/app/features/books/components/book-create-modal/book-create-modal.{ts,html,spec.ts}` (`528L` / `580L`)
- `src/app/features/books/components/book-edit-modal/book-edit-modal.{ts,html,spec.ts}` (`583L` / `588L`)
- `src/app/core/components/confirm-dialog/confirm-dialog.html` (`L138-152`)
- `src/app/features/books/components/ebook-attach-modal/ebook-attach-modal.html` (`L44-55`, `L230-245`, `L332-345`)
- `src/app/features/books/components/isbn-scanner/isbn-scanner.html` (`L174-188`, `L232-244`)
- `src/app/features/reader/components/reader-appearance-panel/reader-appearance-panel.html` (`L205-265`)
- `src/app/features/reader/components/reader-hud/reader-hud.html` (`L298-315`)
- `src/app/features/reader/components/reader-search-drawer/reader-search-drawer.html` (`L45-58`)
- `src/app/features/series/components/saga-detail-modal/saga-detail-modal.html` (`L395-410`)
- `src/app/features/series/components/series-advanced-filters-modal/series-advanced-filters-modal.html` (`L168-182`)
- `src/app/features/settings/components/data-portability-section/data-portability-section.html` (`L292-304`, `L454-466`, `L728-765`)
- `src/app/features/settings/pages/settings-page/settings-page.html` (`L18-32`)
- `src/app/features/books/components/book-detail-modal/book-detail-modal.html` (`L54-65`)
- `src/app/features/books/components/cover-picker/cover-picker.html` (`L108-118`)

---

## Acceptance Criteria & Verification

- Node scan of `<input|select|textarea>` across `src/app/**/*.html` returns **0** fields missing both `id` and `name`.
- `grep -rn "<img " src/app/ --include="*.html" | grep -v 'loading="lazy"'` returns **0** matches.
- `book-create-modal` and `book-edit-modal` each shrink by >50% and share `BookFormFieldsComponent` + `createBookFormGroup()`.
- Add unit tests for `BookFormFieldsComponent` and verify `book-create-modal.spec.ts` + `book-edit-modal.spec.ts`.
- `npm run verify:quiet` passes.
- Update checkbox in `docs/tasks/phase-23-final-hardening-and-optimization/index.md` (Tier-1 sync) and commit.
