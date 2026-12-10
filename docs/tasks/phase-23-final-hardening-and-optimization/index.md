# Phase 23: Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation

- **Status:** In Progress (Ready for Execution — Full 8-Pillar Audit & `/grill-me` Completed)
- **Target Version:** `v2.10.0` (bumped in Task 23.9 via `npm version minor --no-git-tag-version`)
- **Protocol Reference:** `.agents/skills/periodic-project-hardening/SKILL.md` (upgraded with Phase 23 permanent checks)
- **Primary Goal:** Eliminate every browser DevTools console/CSP/autofill/timer warning, halve the initial production bundle (`1.37 MB` $\to$ `~500–650 kB`, 0 build warnings), close critical eBook XSS and ZIP decompression security gaps, enforce IndexedDB ACID batching and startup memory hygiene, split 10+ monoliths and unify duplicated book form modals ahead of Phase 24, align `/about` and PWA installability, and lock in full unit + Playwright E2E regression coverage.

---

## Executive Audit Baseline (`v2.9.2`)

- **Initial Production Bundle:** `1.37 MB` raw (`main.js` `1.23 MB` + `styles.css` `138 kB`), exceeding `1.25 MB` budget by `119.87 kB` (top bloat: `zod` `494.1 kB` incl. `286.9 kB` of 64 unused locales, `@lucide/angular` `356.7 kB` compiled component classes, `core/i18n/domains` `160.0 kB` eager dual-locale) + CommonJS warning on `construct-style-sheets-polyfill`.
- **DevTools Findings (`tmp/` logs):**
  - `IssueCSP.log`: Zod v4 `new Function("")` JIT probe blocked by strict CSP (`util.js:227`) $\to$ fixed via `z.config({ jitless: true })`.
  - `info.log`: 19 form inputs/selects/textareas across 12 templates missing both `id` and `name`.
  - `foliate-js` iframe `sandbox="allow-same-origin allow-scripts"` warning + Same-Origin eBook XSS risk $\to$ fixed via XHTML/HTML sanitizer + injected `<meta CSP script-src 'none'>` + non-WebKit `postinstall` sandbox patch.
  - `[Violation] 'setTimeout' handler took <N>ms` $\to$ fixed via gated/debounced storage breakdown (no base64 `JSON.stringify`), `CoverColorService` lazy signals & `requestIdleCallback`, `AnalyticsService` dataset split, and `CatalogFilterService` search index.
  - `NG0751 (@defer + HMR)`: dev-server-only informational notice from `ng serve` (never occurs in production).
- **Security & Data Integrity:** `zip-archive.utils.ts` lacks entry/byte/traversal bounds; `backup.schema.ts` / `app-preferences.schema.ts` / `book-metadata.schema.ts` have unbounded fields; `ImageOptimizerService` & `CoverColorService` bypass `offlineMode()`; `listEbookFileInfos()` loads all binary eBook blobs into RAM on startup; `executeImport()` overwrite rollback can lose eBooks; `factoryResetAllData()` omits preferences/theme/dock/caches; `BooksService.remove()` leaves orphan logs & cover tints.

---

## Atomic Task Checklist (Token-First Order)

- [x] [Task 23.1: i18n Monolith Splitting, Dead-Key Pruning & Clean Architecture Boundaries](task-23.1-i18n-splitting-hygiene-and-clean-architecture.md)
- [x] [Task 23.2: Service Monolith Decomposition (8 Core & Feature Services)](task-23.2-monolith-service-decomposition.md)
- [x] [Task 23.3: Book Form Modal Unification & DevTools Form Accessibility (`id`/`name`)](task-23.3-book-form-modal-unification-and-devtools-form-a11y.md)
- [x] [Task 23.4: Security Hardening (Zod `jitless` CSP, Schema Bounds, ZIP Bomb Guards, eBook XSS & `offlineMode`)](task-23.4-security-zod-csp-zip-bounds-and-ebook-xss-hardening.md)
- [x] [Task 23.5: IndexedDB ACID Resilience, `ebookMetadata` Store, Batch Mutations & Portability Sync](task-23.5-indexeddb-acid-batching-and-portability-sync.md)
- [ ] [Task 23.6: Runtime Performance, Memoized `Intl`, Reactivity Hygiene & Reader Engine Hardening](task-23.6-runtime-performance-and-reader-engine-hardening.md)
- [ ] [Task 23.7: Bundle Halving (Zod Tree-Shaking, Pure Lucide SVG Data, Lazy Locale, `@defer` & Budgets)](task-23.7-bundle-halving-icons-zod-i18n-and-defer.md)
- [ ] [Task 23.8: CSS/Tailwind Fixes, Rule 11 Governance, Settings Search, `/about` Parity & PWA Installability](task-23.8-ui-polish-css-rule11-settings-search-about-and-pwa.md)
- [ ] [Task 23.9: Regression E2E Suite, Full Verification, Version Bump (`v2.10.0`) & Tier-2 Documentation Sync](task-23.9-regression-e2e-protocol-upgrade-and-tier2-sync.md)

---

## Recommended Model Routing (Quota Optimization)

- **Tasks 23.1, 23.3, 23.8:** Gemini 4 Hydrogen (Medium) — well-specified mechanical splits, i18n, templates, CSS, PWA assets, and `/about` copy.
- **Tasks 23.2, 23.4, 23.5, 23.6, 23.7, 23.9:** Gemini 4 Neon (Medium/High) — multi-file service refactors, security/XSS/ZIP hardening, IndexedDB v4 migration, bundle tree-shaking verification, Playwright E2E, and Tier-2 sync.
- Run `/compact` or start a fresh chat after each atomic `Task 23.Y`.
