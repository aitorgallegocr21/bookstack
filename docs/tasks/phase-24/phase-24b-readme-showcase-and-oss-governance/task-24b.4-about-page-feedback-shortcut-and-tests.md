# Task 24B.4: In-App Feedback Shortcut in `/about` (`es`/`en` i18n + Unit & E2E Tests)

- **Phase:** 24B — Visual README Showcase & Open-Source Contributions / Issues System
- **Status:** Pending
- **Recommended Model:** Gemini 4 Hydrogen (Medium) — Angular standalone UI link + bilingual i18n + unit/E2E tests

---

## Objective

Add a discreet, accessible **"Report a bug / Suggest a feature"** shortcut inside `/about` pointing directly to the GitHub Issue chooser (`https://github.com/aitorgallegocr21/bookstack/issues/new/choose`), fully localized in Spanish (`es`) and English (`en`), with unit and Playwright E2E regression tests.

---

## Scope & Implementation Details

### 1. Bilingual i18n Keys (`src/app/core/i18n/domains/about.i18n.ts`)

- Add matching keys to both `ABOUT_ES` and `ABOUT_EN` (and the `AboutTranslations` type if explicitly typed):
  - `feedbackLabel`:
    - `es`: `'Reportar un fallo o sugerir mejora'`
    - `en`: `'Report a bug or suggest a feature'`
  - `feedbackAria`:
    - `es`: `'Abrir selector de issues de GitHub en una nueva pestaña para reportar un fallo o sugerir una mejora'`
    - `en`: `'Open GitHub issue chooser in a new tab to report a bug or suggest a feature'`

### 2. `/about` Template & Component (`src/app/features/about/pages/about-page/`)

- **Files:**
  - `src/app/features/about/pages/about-page/about-page.html`
  - `src/app/features/about/pages/about-page/about-page.ts`
- **Placement & Design:**
  - Place the feedback anchor neatly alongside the external action links in the Author / Community card (lines `271–335` of `about-page.html`) or in a dedicated clean community action row, using the exact same visual button rhythm (`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-strong bg-surface-elevated px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none`).
  - Attributes:
    - `href="https://github.com/aitorgallegocr21/bookstack/issues/new/choose"`
    - `target="_blank"`
    - `rel="noopener noreferrer"`
    - `data-testid="about-feedback-link"`
    - `[attr.aria-label]="i18n.t().about.feedbackAria"`
  - Icon: Reuse `LucideExternalLink` (already registered in `src/app/core/icons/lucide-icons.ts`) or register `LucideMessageSquarePlus` if preferred—keep `aria-hidden="true"`.
  - Ensure strict `AGENTS.md` Rule 11 compliance: `transition-colors` only (never `transition-all`), honoring `html[data-reduced-motion='reduce']` and `prefers-reduced-motion: reduce`, and touch target $\ge 44\times44\text{px}$.

### 3. Tests

- **Unit Tests:**
  - `src/app/features/about/pages/about-page/about-page.spec.ts`: Assert `[data-testid="about-feedback-link"]` renders with `href="https://github.com/aitorgallegocr21/bookstack/issues/new/choose"`, `target="_blank"`, `rel="noopener noreferrer"`, and non-empty localized text & `aria-label`.
  - `src/app/core/i18n/i18n-parity.spec.ts`: Confirm `es` and `en` dictionary parity passes automatically.
- **Playwright E2E Test:**
  - Update the existing `/about` E2E spec (or add a focused test block in `tests/e2e/`) verifying `[data-testid="about-feedback-link"]` is visible, has the exact GitHub `issues/new/choose` URL, meets `height >= 44px`, and introduces zero horizontal overflow at `375px` and `1280px`.

---

## Verification & Tests

- Run `npm run test:file -- src/app/features/about/pages/about-page/about-page.spec.ts`
- Run `npm run test:file -- src/app/core/i18n/i18n-parity.spec.ts`
- Run `npm run verify:quiet`
- Run `npm run test:e2e`
- **Tier-1 Sync:** Mark Task 24B.4 `[x]` in `docs/tasks/phase-24/phase-24b-readme-showcase-and-oss-governance/index.md` and commit with `feat(about): add GitHub issue feedback shortcut with bilingual i18n and tests`.
