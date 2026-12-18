# Task 28A.5: `/about` Author Card Overhaul, OSS Quick-Access Links, Trademark Notice, Multi-Viewport E2E & Phase 28A Tier-2 Sync

## Objective

Complete Phase 28A by polishing the `/about` author card (symmetric links + offline-safe local avatar with `AG` initials fallback), adding a dedicated compact **Open Source & Community** quick-access section linking to key repository files, adding a concise nominative-fair-use trademark disclaimer in `/settings?tab=data` and `/about`, verifying all Phase 28A changes across mobile (`375px`) and desktop (`1280px`) via Playwright E2E, and executing Phase 28A Tier-2 documentation sync (reserving the `v3.3.0` release bump until all of Phase 28 — `28A` + `28B` + `28C` + intermediate fixes — is completed).

---

## Target Files & Line Pointers

- `public/assets/author-avatar.webp` _(or `.png` — static local offline-safe author avatar)_
- `src/app/features/about/pages/about-page/about-page.ts` & `about-page.html` _(L239–L354 author card, OSS links card, trademark notice)_
- `src/app/features/about/pages/about-page/about-page.spec.ts`
- `src/app/features/settings/components/external-migration-panel/external-migration-panel.html` _(or `data-portability-section.html` — trademark disclaimer footer)_
- `src/app/core/i18n/domains/about.i18n.ts` & `src/app/core/i18n/domains/settings/settings-portability.i18n.ts` _(bilingual `es` + `en`)_
- `src/app/core/icons/lucide-icons.ts` _(register any newly needed OSS link icons such as `FileText`, `ShieldAlert`, `Tag`, `BookOpenCheck` if missing)_
- `tests/e2e/phase-28a-ui-polish-and-about.spec.ts` _(new multi-viewport E2E spec)_
- Existing E2E specs affected by `discarded` in `/books` `"All"` (e.g., `tests/e2e/phase-26b-discarded-and-discontinued.spec.ts`)
- Tier-2 sync files: `package.json`, `package-lock.json`, `docs/TASKS.md`, `docs/ROADMAP.md`, `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, `README.es.md`

---

## Implementation Plan

1. **`/about` Author Card Polish & Offline-Safe Local Avatar:**
   - Bundle a lightweight static local avatar image under `public/assets/author-avatar.webp` (or `.png`) so `/about` triggers zero external requests and requires zero CSP modifications.
   - In `AboutPageComponent`, track `avatarLoadFailed = signal(false)` and render `<img src="assets/author-avatar.webp" loading="lazy" decoding="async" (error)="avatarLoadFailed.set(true)" ... />` inside the `h-14 w-14 rounded-2xl` frame, falling back cleanly to the `AG` initials badge when `avatarLoadFailed()` is `true`.
   - Organize the Author Card links into a symmetric, even grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) for the 4 core actions: **GitHub**, **Personal Website**, **Instagram**, and **Source Code**, ensuring equal visual height (`min-h-[44px]`), balanced spacing, and `reducedMotion`-safe hover styles.
2. **Dedicated "Open Source & Community" Quick-Access Section (`/about`):**
   - Add a compact card below/alongside the Legal/Author cards with `min-h-[44px]` quick-access links (`target="_blank" rel="noopener noreferrer"`) pointing directly to the repository's:
     - `LICENSE` (`https://github.com/pawlum/pawlum-web/blob/main/LICENSE`)
     - `CONTRIBUTING.md` (`https://github.com/pawlum/pawlum-web/blob/main/CONTRIBUTING.md`)
     - `CODE_OF_CONDUCT.md` (`https://github.com/pawlum/pawlum-web/blob/main/CODE_OF_CONDUCT.md`)
     - `SECURITY.md` (`https://github.com/pawlum/pawlum-web/blob/main/SECURITY.md`)
     - **Issues / Feedback** (`https://github.com/pawlum/pawlum-web/issues/new/choose` — preserving `data-testid="about-feedback-link"`)
     - **Releases / Changelog** (`https://github.com/pawlum/pawlum-web/releases`)
3. **External Platform Trademark Disclaimer (`/settings?tab=data` & `/about`):**
   - Add a concise, unobtrusive nominative-fair-use notice in both `es` and `en` (e.g., _"Goodreads, The StoryGraph, and Calibre are trademarks of their respective owners. Pawlum is an independent open-source project with no affiliation or endorsement."_) inside:
     - `/settings?tab=data` at the bottom of `<app-external-migration-panel>`.
     - `/about` inside the Legal Notice & Attributions card.
4. **Multi-Viewport Playwright E2E (`tests/e2e/phase-28a-ui-polish-and-about.spec.ts`):**
   - Verify at both `375x667` (mobile) and `1280x800` (desktop):
     - Zero horizontal overflow across `/books`, `/series`, `/settings?tab=catalog`, `/settings?tab=data`, and `/about`.
     - `<app-ui-select>` opens without clipping below the mobile viewport/dock and expands cleanly on desktop.
     - Both filter modals render wide/symmetric on desktop and cleanly bounded on mobile.
     - `discarded` books appear in `/books` `"All"` (with updated count & badge) while staying excluded from `/stats`.
     - `BookDetailModal` mobile Lend button sits inline in the secondary CTA row.
     - `/about` displays the author card, avatar/fallback, all 6 OSS quick-access links, and the trademark disclaimer (and `/settings?tab=data` displays the trademark disclaimer).
   - Update any legacy E2E assertion in `phase-26b-discarded-and-discontinued.spec.ts` that previously expected `discarded` to be hidden from `/books` `"All"`.
5. **Tier-2 Documentation Sync (Version `3.3.0` Deferred Until Phase 28C):**
   - Do **not** bump `package.json` / `package-lock.json` to `3.3.0` here (`v3.3.0` will be bumped and released only after Phase 28A + 28B + 28C and any intermediate fixes are all completed).
   - Mark `docs/tasks/phase-28/phase-28a-design-tokens-ui-polish-and-about/index.md` as `Completed`.
   - Move Phase 28A to `Completed Phases` in `docs/TASKS.md`, prune Phase 28A from `docs/ROADMAP.md`, and update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`.
   - Integrate into `develop`, push `origin/develop`, and run Autonomous Branch Hygiene cleanup (`AGENTS.md` Rule 5).

---

## Verification & Sync

- Run `npm run test:file -- src/app/features/about/pages/about-page/about-page.spec.ts`
- Run `npm run verify:quiet`
- Run `npm run test:e2e`
- Commit final implementation & Tier-2 sync (`feat(about): overhaul author card, add OSS links, trademark notice, and complete Phase 28A`).
