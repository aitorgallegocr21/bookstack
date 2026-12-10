# Task 20B.4: Expandable Top Books Rankings Widgets (Longest Books & Highest-Rated Books)

- **Phase:** Phase 20B (`v2.6.1`)
- **Priority:** P2 (New Analytics Feature)
- **Status:** Completed

---

## 1. Objective

Add two new modular Bento ranking widgets to `/stats`:

1. **Top Longest Books (`top-longest-books`):** Ranked list of books ordered by `totalPages` descending.
2. **Top Highest-Rated Books (`top-rated-books`):** Ranked list of rated books ordered by `rating` descending (tie-broken by `totalPages` descending, then title).

Both widgets display the **Top 10** by default and provide an accessible **Show all (N) / Show top 10** expand/collapse toggle whenever more than 10 matching books exist. Clicking any book row opens its book detail view (integrated with Task 20B.5).

---

## 2. Target Files & Line Pointers

- `src/app/core/models/analytics-layout.model.ts` (L1–L201 `ANALYTICS_WIDGET_IDS`, `ANALYTICS_WIDGET_REGISTRY`, presets, and layout normalization)
- `src/app/core/schemas/app-preferences.schema.ts` (Zod enum & layout normalization for existing persisted user layouts)
- `src/app/features/analytics/models/analytics.model.ts` (new `TopBookRankItem` contract)
- `src/app/features/analytics/services/analytics.service.ts` (computed `topLongestBooks` & `topRatedBooks` signals respecting the active period)
- **New reusable/paired components:**
  - `src/app/features/analytics/components/top-books-ranking-widget/top-books-ranking-widget.ts` + `.html` + `.spec.ts` (shared parameterized `OnPush` component supporting `mode = input.required<'longest' | 'highest-rated'>()` so both widgets share zero-duplication UI, adaptive cover tinting, reduced-motion compliance, and Top-10 expand/collapse ergonomics)
- `src/app/features/analytics/pages/stats-page/stats-page.html` (L92–L157 `@switch (slot.id)` cases for `'top-longest-books'` and `'top-rated-books'`)
- `src/app/features/analytics/pages/stats-page/stats-page.ts` (component imports & book selection wiring)
- `src/app/core/i18n/domains/analytics.i18n.ts` (`es` & `en` widget titles, subtitles, empty states, expand/collapse labels)

---

## 3. Implementation Requirements

### A. Layout Registry & Migration Safety

1. Register `'top-longest-books'` and `'top-rated-books'` in `ANALYTICS_WIDGET_IDS` and `ANALYTICS_WIDGET_REGISTRY` (`defaultVisible: true`, `defaultSpan: 'compact'`, `allowSpanToggle: true`).
2. Add both to `editorial` (default) and `deep-data` presets (and hidden by default in `minimalist`).
3. Verify `normalizeAnalyticsLayout()` / `AppPreferencesService` automatically appends any newly added `ANALYTICS_WIDGET_IDS` to existing users' saved `localStorage` layouts so no user loses their custom order or misses the new widgets.

### B. Analytics Engine Computations (`AnalyticsService`)

1. `topLongestBooks = computed<TopBookRankItem[]>(...)`:
   - Uses `periodBooks` (respecting the active period selector: current year, last 12 months, specific year, or all-time).
   - Filters books with `totalPages > 0`, sorts by `totalPages` descending (tie-break: `rating ?? 0` desc, then `title` asc).
   - Returns `{ bookId, title, author, coverUrl, status, totalPages, rating }`.
2. `topRatedBooks = computed<TopBookRankItem[]>(...)`:
   - Uses `periodBooks`, filters books with normalized `rating > 0`, sorts by `rating` descending (tie-break: `totalPages` desc, then `title` asc).

### C. Expandable Ranking Widget UI (`TopBooksRankingWidgetComponent`)

1. Parameterized `mode` input (`'longest' | 'highest-rated'`) and `bookSelected = output<string>()` output.
2. **Status Filter Toggle (`statusScope = signal<'completed' | 'all'>('completed')`):**
   - Compact accessible segmented toggle (`Solo completados` / `Todos` — `Completed only` / `All`) in the widget header.
   - Defaults to `'completed'` so unread `pending` books with high page counts do not distort the Top Longest Books ranking (while still letting users switch to `'all'` in 1 click).
3. Shows first `10` items by default (`expanded = signal(false)`).
4. When `filteredItems().length > 10`, renders a full-width accessible `min-h-11` toggle button (`aria-expanded`) switching between **Show all (N)** and **Show top 10**.
5. Each row is a `min-h-11` interactive `<button>` displaying:
   - Rank badge (`#1`, `#2`, `#3` accented, `#4+` neutral `tabular-nums`).
   - Lazy cover thumbnail (`loading="lazy" decoding="async"`) with deterministic fallback.
   - Book title (`truncate`), author (`truncate`), and status pill.
   - Right-aligned primary metric (`tabular-nums`): formatted pages for `longest`, `★ X.X` badge for `highest-rated`.
6. Honors `AGENTS.md` Rule 11 (`reducedMotion`, `adaptiveCoverTint`, zero `transition-all`).

---

## 4. Verification & Regression Tests

- Unit tests in `top-books-ranking-widget.spec.ts` verifying:
  - Default 10-item cap and expand/collapse toggle when `> 10` items exist (and no toggle when `<= 10`).
  - Correct descending sort order for both `longest` and `highest-rated` modes.
  - Emitting `bookSelected` with `bookId` on row click.
- Unit test verifying legacy persisted `analyticsLayout` preferences seamlessly migrate and include both new widget IDs.
- Run `npm run verify:quiet`.
