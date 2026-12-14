# Task 23G.2: Resolve `idb-cover://` in `/stats` & `ConfirmDialog`, E2E Regressions, `v2.13.1` Bump & Tier-2 Sync

- **Phase:** Phase 23G (`v2.13.1`)
- **Status:** Completed
- **Recommended Model:** Gemini 4 Neon (Medium)

---

## Objective

Fix broken `idb-cover://<bookId>` cover rendering in `/stats` widgets, `/stats` drilldown modal, and `ConfirmDialogComponent`; add unit & Playwright E2E regression tests for both `/stats` covers and >260-book `/books` scroll stability; record the anti-regression guardrail in `AGENTS.md`; bump to `v2.13.1`; and complete Tier-2 documentation sync & branch cleanup.

---

## Target Files & Line Pointers

- `src/app/features/analytics/components/widgets/top-books-ranking-widget/top-books-ranking-widget.ts` & `.html` (L89–91)
- `src/app/features/analytics/components/widgets/personal-records-widget/personal-records-widget.ts` & `.html` (L26–28, L79–81, L222–224, L304–306)
- `src/app/features/analytics/components/modals/analytics-drilldown-modal/analytics-drilldown-modal.ts` & `.html` (L79–81)
- `src/app/core/components/confirm-dialog/confirm-dialog.ts` & `.html` (L93–95)
- `tests/e2e/phase-23c-regressions.spec.ts` (or dedicated `tests/e2e/phase-23g-regressions.spec.ts`)
- `AGENTS.md` (Section 6 anti-regression guardrail)
- `package.json` & `package-lock.json` (`2.13.0` $\to$ `2.13.1`)
- `docs/TASKS.md`, `CONTEXT.md`, `docs/tasks/phase-23/phase-23g-cover-lru-stability-and-stats-covers/index.md`

---

## Implementation Requirements

1. **Analytics Widgets & Drilldown Modal (`@shared/pipes/resolve-cover.pipe`):**
   - Import `ResolveCoverPipe` in `TopBooksRankingWidgetComponent`, `PersonalRecordsWidgetComponent`, and `AnalyticsDrilldownModalComponent`.
   - Replace direct `@if (item.coverUrl) { <img [src]="item.coverUrl" ... /> }` bindings with `@if (item.coverUrl | resolveCover: item.bookId; as resolvedCover) { <img [src]="resolvedCover" ... /> }` (passing `rec.bookId` / `book.id` respectively) so `idb-cover://<bookId>` references lazily hydrate to `blob:` `ObjectURL`s.
2. **`ConfirmDialogComponent` (`@core/*` Boundary-Safe Resolution):**
   - Inject `CoverBlobService` directly in `ConfirmDialogComponent` (do NOT import `ResolveCoverPipe` from `@shared/*` to preserve `@core/*` ESLint layer boundaries) and add a `resolvePreviewCover(coverUrl?: string): string` helper used in `confirm-dialog.html` (L93–95).
3. **Unit & Playwright E2E Regression Tests (`AGENTS.md` Rule 4):**
   - Add unit tests for `ConfirmDialogComponent` and analytics widgets verifying `idb-cover://<bookId>` resolves to a `blob:` URL.
   - Add Playwright E2E regression tests verifying:
     - Migrated `idb-cover://` covers render with `src` matching `/^blob:/` and `naturalWidth > 0` inside `/stats` (`TopBooksRankingWidget`, `PersonalRecordsWidget`, and `AnalyticsDrilldownModal`).
     - Seeding `265` books with `idb-cover://` covers in `/books` and scrolling to the bottom keeps rendered cover images stable (zero flickering back to fallback initials, all visible `<img>` elements have `complete === true && naturalWidth > 0`).
4. **Anti-Regression Guardrail, Version Bump & Tier-2 Sync (`AGENTS.md` Rules 3, 5, 10 & 12):**
   - Add a 1-line guardrail in `AGENTS.md` Section 6: never bind raw `Book.coverUrl` directly to `<img [src]>` (always resolve `idb-cover://` via `ResolveCoverPipe` or `CoverBlobService`), and never evict actively retained (`refCount > 0`) `ObjectURL`s from `CoverBlobService`.
   - Run `npm run verify:quiet` and `npm run test:e2e`.
   - Bump version to `2.13.1` (`npm version patch --no-git-tag-version`).
   - Mark Phase 23G `Completed` in `index.md`, move it to `Completed Phases` in `docs/TASKS.md`, update `CONTEXT.md`, integrate into `develop` (`origin/develop`), and delete the completed `fix/*` branch.
