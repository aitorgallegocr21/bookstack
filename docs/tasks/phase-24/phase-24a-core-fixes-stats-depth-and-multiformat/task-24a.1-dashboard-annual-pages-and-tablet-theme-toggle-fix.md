# Task 24A.1: Dashboard Annual Pages Hybrid Fix & Tablet Theme Toggle Overflow Fix

- **Phase:** 24A — Core Fixes, eBook/Physical Page Sync, Analytics Accuracy & Deep Drill-Downs, and Multi-Format Books
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — shared stats SSOT logic + responsive CSS audit

---

## Objective

1. Fix the Dashboard (`/`) annual reading goal pages counter so it matches `/stats` using the hybrid page calculation engine (explicit `ReadingLog` entries + inferred/direct pages from completed or actively read books in the current year without double-counting), and unify the annual completed books counter under one shared SSOT helper.
2. Fix the Light/Dark theme toggle icon overflowing or clipping outside the navigation shell at tablet/medium viewport widths (`768px–1024px`) across all 4 dock positions (`left`, `right`, `top`, `bottom`).

---

## Scope & Implementation Details

### 1. Unified Annual Pages & Completed Books SSOT (`ReadingStatsService` & `/stats`)

- **Inspect & Refactor:**
  - `src/app/domain/books/services/reading-stats.service.ts` (`annualProgress.pagesRead` & `annualProgress.booksCompleted`)
  - `src/app/features/analytics/utils/hybrid-distribution.utils.ts` & `src/app/features/analytics/utils/analytics-period.utils.ts`
- **Requirements:**
  - Extract or reuse a pure, deterministic helper (located cleanly within `@domain/books/` or `@core/` respecting ESLint `no-restricted-imports` boundaries—remember `domain` MUST NOT import from `features`!) that computes current-year hybrid pages read and current-year completed books.
  - Ensure books completed in the current year without manual `ReadingLog` entries contribute their full `totalPages`, books with partial manual logs contribute `max(loggedPages, currentPage)` or exact hybrid remainder without double-counting, and books read in previous years never leak into the current year.
  - Wire both `ReadingStatsService` (Dashboard `/`) and `AnalyticsService` (`/stats` when `periodMode === 'current-year'`) to consume the exact same SSOT logic so Dashboard and Analytics never disagree.

### 2. Tablet / Medium Viewport Theme Toggle Overflow Fix (`768px–1024px`)

- **Inspect & Fix:**
  - `src/app/core/components/sidebar/sidebar.html`
  - `src/app/core/components/sidebar/sidebar.css`
  - `src/app/core/components/sidebar/sidebar.ts`
  - `src/app/core/components/bottom-nav/bottom-nav.html` (verify handoff breakpoint parity)
- **Requirements:**
  - Audit flex/grid sizing, `min-w-0`, `shrink-0`, container padding, and breakpoint classes between `768px` and `1024px` (specifically `768px`, `820px`, `900px`, `1024px`).
  - Guarantee the Light/Dark theme toggle button stays 100% within the viewport and within its dock container across all 4 dock edges (`left`, `right`, `top`, `bottom`), with zero horizontal overflow and touch target $\ge 44\times44\text{px}$.
  - Preserve full `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce` compliance (`AGENTS.md` Rule 11).

---

## Verification & Tests

- **Unit Regression Tests:**
  - `src/app/domain/books/services/reading-stats.service.spec.ts`: Add regression reproducing "24 completed books in current year with only 400 manually logged pages" -> `annualProgress.pagesRead` must reflect the full hybrid total, and `booksCompleted` must match `/stats`.
  - `src/app/core/components/sidebar/sidebar.spec.ts`: Verify theme toggle classes/container structure across all 4 dock positions.
- **Verification Gate:**
  - Run `npm run test:file -- src/app/domain/books/services/reading-stats.service.spec.ts`
  - Run `npm run verify:quiet`
- **Tier-1 Sync:** Mark Task 24A.1 `[x]` in `docs/tasks/phase-24/phase-24a-core-fixes-stats-depth-and-multiformat/index.md` and commit with `fix(stats,layout): unify dashboard annual hybrid pages and fix tablet theme toggle overflow`.
