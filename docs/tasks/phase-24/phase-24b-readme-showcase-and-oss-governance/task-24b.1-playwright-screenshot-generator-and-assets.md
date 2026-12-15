# Task 24B.1: Reproducible Playwright Screenshot Generator & Curated README Assets

- **Phase:** 24B — Visual README Showcase & Open-Source Contributions / Issues System
- **Status:** Pending
- **Recommended Model:** Gemini 4 Neon (Medium) — Playwright browser automation + deterministic IndexedDB/EPUB demo seeding

---

## Objective

Create a reproducible, opt-in Playwright script that seeds BookStack with a curated, visually rich **English (`en`)** demo library and captures 6 lightweight screenshots into `docs/assets/screenshots/` so README visuals can be regenerated cleanly whenever the UI evolves.

---

## Scope & Implementation Details

### 1. Reproducible Screenshot Script (`scripts/capture-readme-screenshots.mjs`)

- **Add npm script in `package.json`:**
  - `"screenshots:readme": "node scripts/capture-readme-screenshots.mjs"`
  - Strictly opt-in: MUST NOT be wired into `verify:quiet`, `verify`, or `test:e2e`.
- **Deterministic English (`en`) Demo Data Seeding:**
  - Launch headless Chromium via Playwright (`playwright`) against a local dev/preview server (auto-starting or connecting to `http://127.0.0.1:4200` cleanly and tearing down on exit).
  - Pre-configure `localStorage` preferences before navigation: `language: 'en'`, `adaptiveCoverTint: true`, `reducedMotion: 'reduce'` (or wait for animations to settle so captures are crisp and deterministic).
  - Seed IndexedDB (`bookstackDB`) with a curated, authentic-looking demo library:
    - 8–10 well-known public-domain / classic or tasteful editorial demo books across `reading`, `completed`, and `pending` statuses, including multi-format badges (`physical` + `ebook`), ratings, genres, and a multi-volume saga.
    - Generate crisp local Canvas/SVG cover artwork (high-contrast editorial book covers stored locally in `bookCovers` / `coverUrl`) so **zero external network requests** are made during screenshot generation.
    - Seed realistic `readingLogs` spread over the past 12 months so the Dashboard streak/goals and the `/stats` 365-day Activity Heatmap + Velocity Chart look rich and realistic.
    - Attach a minimal valid in-memory `.epub` binary (reusing or mirroring the minimal EPUB generator pattern from `tests/e2e/`) to the currently reading book so `/reader/:id` renders real formatted book typography with the editorial HUD visible.

### 2. Target Captures (`docs/assets/screenshots/`)

Capture the following 6 files cleanly (disable caret/hover artifacts, wait for fonts and images to load):

1. `dashboard-light.png` — `1280×800`, Light theme (`/` — Dashboard Hub with Currently Reading hero, annual goals, and streak).
2. `dashboard-dark.png` — `1280×800`, Dark theme (`/` — identical layout in Editorial Night dark mode for `<picture>` pairing).
3. `catalog-desktop.png` — `1280×800`, Light or Dark theme (`/books` — Bookshelf Grid showing covers, multi-format/status badges, and toolbar).
4. `analytics-desktop.png` — `1280×800`, Dark or Light theme (`/stats` — Analytics Studio Bento showing KPIs, Activity Heatmap, and charts).
5. `reader-desktop.png` — `1280×800`, Warm Sepia or Day Paper theme (`/reader/:id` — Integrated eBook Reader with HUD and dual progress `%` + projected physical page).
6. `mobile-showcase.png` — `390×844` (2x DPR or crisp 1x), Mobile viewport (`/` or `/books` showing responsive cards and floating mobile dock with zero horizontal overflow).

### 3. Asset Weight & Hygiene

- Ensure each screenshot is crisp yet lightweight (target `< 250–300 KB` per PNG or optimize via Playwright/PNG settings so total `docs/assets/screenshots/` size stays lean, ideally `< 1.5 MB`).
- Ensure `scripts/capture-readme-screenshots.mjs` passes ESLint / Prettier rules cleanly (or is properly scoped in ESLint config if needed).

---

## Verification & Tests

- Run `npm run screenshots:readme` and visually inspect all 6 generated files in `docs/assets/screenshots/` (via `read_file`) to confirm:
  - English (`en`) UI labels throughout.
  - Zero broken covers, zero empty states, zero console/CSP errors, zero horizontal overflow.
  - Clean framing and legible typography on both Light and Dark captures.
- Run `npm run verify:quiet` to ensure `package.json` and `scripts/capture-readme-screenshots.mjs` pass lint/format/build cleanly.
- **Tier-1 Sync:** Mark Task 24B.1 `[x]` in `docs/tasks/phase-24/phase-24b-readme-showcase-and-oss-governance/index.md` and commit with `docs(readme): add reproducible Playwright screenshot generator and curated showcase assets`.
