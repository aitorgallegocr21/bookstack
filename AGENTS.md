# AGENTS.md - Project Protocols & Agent Operating System

> 🌐 **Language:** English | [Leer en Español](README.es.md)

## 1. Project Mission

Build and maintain **BookStack**, a minimalist, visual, private, high-performance **Local-First** web application for personal reading tracking, series/saga management, reading session logging, and habit analytics using **Angular 22+**, **TypeScript (strict)**, **Tailwind CSS v4**, **Vitest**, and **Playwright**.

---

## 2. Inviolable Core Rules

1. **English-Only Engineering & Documentation (Strict):**
   - All source code identifiers, comments, JSDoc, error logs, commit messages, PR descriptions, skills, and `docs/` files MUST be written strictly in **English**.
   - End-user UI strings default to **Spanish (`es`)** through the centralized i18n dictionary (`src/app/core/i18n/`), never hardcoded inconsistently across components. `README.es.md` is the sole Spanish documentation mirror.
2. **Single Source of Truth (SSOT) & Strict Typing:**
   - Domain models, status metadata, and rating bounds live in `src/app/features/books/models/book.model.ts` and `catalog-filter.model.ts`.
   - Persistent data structures (IndexedDB / LocalStorage / backups) must be validated at runtime with **Zod** schemas (`src/app/features/books/schemas/`).
   - Strictly **FORBIDDEN** to use `any` (use explicit types, generics, or `unknown`) or leave `// TODO` / mocked implementations.
3. **Two-Tier Documentation Synchronization (Zero Loss + Low Token Overhead):**
   - **Tier 1 — Per-Task Sync (Lightweight):** On completing an atomic task (`Task X.Y`), update ONLY the task checkbox `[x]` in `docs/tasks/phase-XX-<name>/index.md` (and `CONTEXT.md` ONLY if new directories/services were created). Do NOT touch `README*.md`, `docs/TASKS.md`, or `docs/DESIGN_SYSTEM.md` on intermediate subtasks.
   - **Tier 2 — Per-Phase Sync (Milestone Completion):** On completing the final task of a phase, perform the full sync in one batch: bump the app version in `package.json` / `package-lock.json` (Rule 10), move the phase to `Completed Phases` in `docs/TASKS.md`, prune the completed phase from `docs/ROADMAP.md` (keeping `ROADMAP.md` strictly for upcoming phases), mark `docs/tasks/phase-XX-<name>/index.md` as `Completed`, update `CONTEXT.md`, `docs/DESIGN_SYSTEM.md`, `README.md`, and `README.es.md`, integrate the branch into `develop` (`origin/develop`), and execute the Autonomous Branch Hygiene cleanup (Rule 5).
4. **Mandatory Test-Per-Feature & Regression-Per-Bug Policy:**
   - Every new feature, service method, pipe, or component MUST include unit/component tests (Vitest + Angular TestBed).
   - Every bug fixed MUST include a dedicated **regression test** reproducing the exact defect scenario.
   - UI, navigation, responsive layout, and multi-step user flow changes MUST include or update Playwright E2E tests (`tests/e2e/`).
5. **Dual-Branch Strategy (`main` & `develop`), Autonomous PR/Release Lifecycle & Branch Hygiene:**
   - `main`: Production release branch deployed to GitHub Pages via verified Pull Requests from `develop`.
   - `develop`: Primary integration branch for daily feature (`feat/*`), fix (`fix/*`), refactor (`refactor/*`), and docs (`docs/*`) work.
   - **Autonomous End-to-End PR & Release Management:** The AI agent—never the developer—owns and executes the entire release and Pull Request lifecycle end-to-end. When releasing a version or merging `develop` into `main`, the agent MUST autonomously:
     1. Ensure `package.json` / `package-lock.json` carry the target semantic version and push `develop` to `origin/develop`.
     2. Open the Pull Request (`develop` -> `main`) with a clear English title and structured summary of changes.
     3. Monitor all CI/PR checks, autonomously diagnose and resolve any build, lint, test, workflow, or merge conflicts that arise, and re-verify until all checks pass.
     4. Merge the verified PR into `main`, monitor post-merge `main` CI / GitHub Pages deployment (`deploy.yml`) and resolve any deployment errors if they occur.
     5. Create and push the matching semantic git tag (`vX.Y.Z`) on `main` and publish the GitHub Release (`gh release create`) with curated release notes highlighting key features, fixes, and improvements.
     6. Keep `develop` synchronized with `main` after the merge if needed.
   - **Autonomous Completed-Branch Cleanup:** Whenever a phase finishes development OR before starting/defining a new phase, run `git fetch --all --prune`. For every auxiliary branch (`feature/*`, `fix/*`, `refactor/*`), strictly verify that: (a) its phase tasks in `docs/tasks/phase-XX-*/index.md` are 100% `[x]` (`Status: Completed`), and (b) its commits are fully merged/fast-forwarded into `develop` AND pushed to `origin/develop`. Once verified, **autonomously delete** the completed branch both locally (`git branch -d <branch>`) and on GitHub (`git push origin --delete <branch>`) **without asking the user for confirmation**.
   - **Deletion Safety Guard:** NEVER force-delete (`git branch -D`) or delete any branch that has unmerged commits or incomplete tasks without explicit user confirmation, and NEVER delete `main` or `develop`.
6. **Token-Optimized Pre-Delivery Verification Gate:**
   - During single-spec iteration, run `npm run test:file -- <path-to-spec.ts>` instead of the full test suite.
   - Before committing any task, run `npm run verify:quiet` (auto-fixes formatting/lint silently and runs `check` + `lint` + `format` + `test` + `build` with minimal console output, saving ~3,000+ tokens per run).
   - UI/layout/flow changes must also pass `npm run test:e2e`.
7. **Mobile-First Parity & WCAG 2.1 AA:**
   - Preserve zero horizontal overflow down to `320px–375px`, touch targets $\ge 44\times44\text{px}$, `100dvh` viewport safety, and full keyboard/a11y compliance. Activate `.agents/skills/responsive-mobile-design/SKILL.md` only when building complex responsive layouts or modals.
8. **JIT Context & Token Hygiene:**
   - Consult `CONTEXT.md` once for exact file and line pointers (`StartLine`/`EndLine`). Do NOT load `.agents/skills/*/SKILL.md` unless you need their specific boilerplate templates.
9. **Periodic Project Hardening & Consolidation Sweep (On-Demand):**
   - After completing several feature phases (or whenever the user explicitly requests a project-wide hardening, optimization, security, or architectural cleanup sweep), activate `.agents/skills/periodic-project-hardening/SKILL.md` to execute the 8-Pillar Low-Token Diagnostic & Hardening Protocol.
10. **Mandatory Semantic Versioning (`package.json` & `package-lock.json`):**

- Every completed phase, feature, or user-facing fix/patch MUST bump the semantic version in `package.json` and `package-lock.json` (e.g., `npm version <patch|minor|major> --no-git-tag-version`) before the final commit so the About page (`/about`, which reads `packageJson.version`) always displays the up-to-date release version.

11. **Settings Integration & Reduced-Motion Governance (Mandatory for Every New Feature):**

- **Settings Relevance Gate:** Before implementing any new user-facing feature, interaction, visual effect, or background capability, explicitly evaluate whether it warrants a user-facing toggle or configuration control in `/settings`. If yes, persist it via `AppPreferencesService` + Zod schema, expose it in the appropriate category tab (`general`, `catalog`, `data`, `privacy`, or `advanced`), register it in `SETTINGS_SEARCH_ENTRIES`, and translate it in both `es` and `en` i18n dictionaries.
- **Reduced-Motion & Preference Compliance Gate:** Every new animation, transition, hover lift/scale transform, color-intensification hover effect, or visual micro-interaction MUST explicitly honor:
  - `html[data-reduced-motion='reduce']` and `@media (prefers-reduced-motion: reduce)` (neutralizing both `animation`/`transition` durations AND jarring `transform` or intense visual hover effects).
  - `adaptiveCoverTint` (falling back to a clean neutral surface when disabled) and `offlineMode` (blocking external network calls when enabled), whenever applicable.

12. **Living Anti-Regression Guardrails (Mandatory on Easily Regressed Fixes):**

- Whenever a fix resolves a DevTools warning, CSP/security gap, IndexedDB/portability bug, bundle bloat, or runtime/frame-budget pitfall that could easily regress during future edits, you MUST distill a concise 1-line rule into **Section 6 (Anti-Regression Guardrails)** below (and add any deep audit check to `.agents/skills/periodic-project-hardening/SKILL.md` when relevant) alongside the mandatory regression test (Rule 4). Keep entries short and non-redundant to preserve token efficiency.

---

## 3. Dynamic Model Routing, Subagent Delegation & Quota Optimization

Agents operating in Antigravity MUST actively optimize token consumption and model quota by matching intelligence tiers to task complexity and quota pools:

1. **Swarm Mode (`swarm` tool — Exact Model Selection):**
   - **Tier 1 — Fast Implementation & Mechanical (`gemini-4-hydrogen-low` / `gemini-4-hydrogen-medium`):** Default for implementing well-specified `Task X.Y` specs, i18n dictionaries, Tailwind v4 UI tweaks, simple unit specs, and lightweight parallel workers (fast-resetting quota pool).
   - **Tier 2 — Documentation, Debugging & Complex Engineering (`gemini-4-neon-medium` / `gemini-4-neon-high` / `gemini-pro-orchestrator-neon`):** Default for phase/task documentation, error analysis & fixes, complex Angular 22+ Signals / IndexedDB / Zod / crypto logic, multi-file refactors, Playwright E2E, code reviews, and Orchestrator coordination. Use **`gemini-4-neon-high`** / **`gemini-4-neon-xhigh`** for `/grill-me` architecture design and Tier 2 doc syncs.
   - **Tier 3 — Frontier Escalation (`Carbon` / `claude-opus-5-5-*` / `claude-sonnet-5-5-*`):** Optional heavy-quota reserve strictly for rare architectural bottlenecks or deep root-cause debugging when Neon is insufficient.
2. **Subagent Mode (`invoke_subagent` — Tier Enum `'inherit' | 'flash_lite' | 'flash' | 'pro'`):**
   - `invoke_subagent` only accepts generic tier names (`inherit`, `flash_lite`, `flash`, `pro`), not `"hydrogen"`, `"neon"`, or `"carbon"` directly.
   - **When the primary chat is on Gemini 4 Neon or Gemini 4 Hydrogen:** Pass `Model: "inherit"` for `research` and `self` subagents so they stay on the active fast-resetting Gemini 4 tier instead of downgrading to `flash`.
   - **When the primary chat is on a heavy/weekly model (e.g., Carbon / Claude):** Pass `Model: "flash"` (or `"flash_lite"`) for `research` (>4 file scans) and mechanical `self` subtasks to protect the heavy quota.
   - **Live UI & Viewport Inspection (`browser` subagent):** Always pass `Model: "flash"` by default unless the user requests otherwise.
3. **Proactive Session & Model Guidance:**
   - In standard single-agent chat where the UI selector controls the primary thread model, proactively advise the user in 1 line at phase/task transitions when switching the UI model (e.g., **Gemini 4 Neon (Medium/High)** for `/grill-me`, documentation, error fixes, and complex logic $\to$ **Gemini 4 Hydrogen (Medium)** for implementing documented `Task X.Y` specs, UI/CSS, and i18n) or running `/compact` will save quota.
   - Recommend starting a fresh chat or running `/compact` after completing each atomic `Task X.Y` to avoid quadratic multi-turn token accumulation.

---

## 4. Mandatory 5-Step Iteration Loop

```text
[Targeted Spec] ➔ [Minimal Code Edit + Tests] ➔ [Validation: npm run verify:quiet] ➔ [Two-Tier Doc Sync] ➔ [Semantic Git Commit]
```

1. **Step 1 (Targeted Spec):** Read only the active `docs/tasks/phase-XX/task-X.Y-*.md` and its targeted source line ranges.
2. **Step 2 (Code + Tests):** Implement modular Angular 22+ Signal changes and test with `npm run test:file -- <spec>`.
3. **Step 3 (Validation):** Run `npm run verify:quiet` (+ `npm run test:e2e` for UI/routing changes).
4. **Step 4 (Two-Tier Doc Sync & Version Bump):** Apply Tier 1 (checkbox only) for intermediate tasks, or Tier 2 (full sync + semantic version bump in `package.json` / `package-lock.json`) on phase completion or standalone user-facing fixes.
5. **Step 5 (Git Commit):** Commit using Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`).

---

## 5. Angular 22+ Architecture Invariants

- **Components:** Standalone (`ChangeDetectionStrategy.OnPush`). Native Control Flow (`@if`, `@for (track ...)`, `@switch`); never `*ngIf`/`*ngFor`.
- **Reactivity:** `signal()`, `computed()`, `effect()`, `input()`, `output()`, `model()`, `viewChild()`. No RxJS `BehaviorSubject` for UI/service state; never mutate signals in place.
- **DI & Host:** Always use `inject()` and `host: { ... }` metadata; never `@HostBinding`/`@HostListener`.
- **Styling & Media:** Tailwind CSS v4 utilities with `[class]`/`[style]`; never `ngClass`/`ngStyle` or `transition-all`. Use `loading="lazy" decoding="async"` on dynamic/base64 `<img>` covers.
- **Persistence:** Client `IndexedDB` primary store with safe `LocalStorage` fallback and `QuotaExceededError` handling via `StorageAdapterService`.

---

## 6. Anti-Regression Guardrails (Do Not Reintroduce)

Hard-won invariants established in Phase 22–23 hardening; preserve them on every edit:

- **DevTools & Form A11y:** Every `<input>`, `<select>`, and `<textarea>` MUST declare `id` or `name` (never omit both).
- **Strict CSP & Zod v4:** Keep `import './app/core/zod-config'` (`z.config({ jitless: true })`) as the **first** import in `src/main.ts` and `src/test-setup.ts`. Import only needed Zod primitives (never bundle all 64 Zod locales) and enforce `.min()`/`.max()` bounds on every `z.string()`, `z.number()`, `z.array()`, and `z.record()`. Never add `'unsafe-eval'`, `'unsafe-inline'` to `script-src`, or inline `<script>` tags (keep `optimization.styles.inlineCritical: false` in `angular.json`).
- **Bundle, Icons & Lazy i18n:** Register UI icons in `src/app/core/icons/lucide-icons.ts` and render via `<svg [lucideIcon]>` (which caches parsed `DocumentFragment`s per `(Document, icon)` for `cloneNode(true)` mounts); **never** import `@lucide/angular` component classes or `CommonModule` in standalone components. Keep `en.ts` lazy-loaded inside `I18nService` (never statically import `EN_TRANSLATIONS` in eager code). Wrap secondary modals, non-default tabs, and below-the-fold widgets in `@defer`.
- **Security, Crypto, Offline & eBook Sandboxing:** Every `fetch()` and remote `new Image()` MUST check `appPreferences.offlineMode()` first. Untrusted eBook/HTML rendered in `blob:` iframes MUST pass through `foliate-sanitizer.utils.ts` + `<meta CSP script-src 'none'>` (avoid `sandbox="allow-same-origin allow-scripts"` on non-WebKit). Enforce ZIP entry/byte/path-traversal bounds, file-size/MIME whitelists, and CSV Formula Injection neutralization (`=`, `+`, `-`, `@`) in the service layer. New encrypted backups MUST target OWASP PBKDF2-SHA256 (`>= 600_000` iterations, preserving legacy decryption) and bind envelope headers via AES-GCM `additionalData` (AAD).
- **IndexedDB, Memory & ACID Batching:** Never call `getAll()` on binary blob stores (`ebookFiles`, `bookCovers`) at startup; maintain lightweight metadata stores and indexed lookups for large stores. Bulk mutations MUST use single-transaction batch helpers (`putMany`, `deleteMany`, multi-store ACID) with 1 signal emission—never sequential `await storage.set()` loops or redundant per-item `localStorage` deletes once IDB is clean. Enforce reference-counted LRU caps on `ObjectURL` caches (`CoverBlobService`, never evicting `refCount > 0` mounted covers), defer reactive blob hydration via microtask, and ALWAYS resolve `Book.coverUrl` through `ResolveCoverPipe` or `CoverBlobService` (never bind raw `coverUrl` to `<img [src]>`). Always cascade-delete dependent logs/covers/eBooks and include every new store/preference/cache in `factoryResetAllData()` and backup export/import.
- **Runtime, Large-Scale & Frame-Budget Hygiene:** Never call `new Intl.*`, `toLocaleDateString('sv')`, or un-memoized `.localeCompare()` inside templates, `computed()`, or `.sort()` loops—use memoized helpers in `src/app/core/utils/date-formatter.ts`. Never run side effects inside `computed()`, always clean up timers/listeners/observers via `DestroyRef.onDestroy()`, short-circuit filter pipelines when search/secondary criteria are empty (fast-path), debounce interactive search inputs, and use progressive windowing + `content-visibility: auto` on all catalog/saga galleries so 5,000+ records stay smooth. Offload heavy CPU tasks (ZIP, PBKDF2/AES-GCM, massive CSV/JSON) to Web Workers when feasible.
- **Opt-In Performance Benchmarking (Silent-Friendly):** Heavy stress/performance suites (Vitest synthetic micro-benchmarks & Playwright `--workers=1` browser stress/heap/LCP metrics) are strictly **on-demand (`opt-in`)**—NEVER run them inside `npm run verify:quiet` or intermediate `Task X.Y` loops. Run them only manually, during Periodic Hardening phases, or when recommended at the end of high-impact data/UI phases.
- **Clean Architecture, Path Aliases & CSS:** Enforce `@core/*`, `@shared/*`, `@domain/*`, and `@features/*` layer boundaries via ESLint `no-restricted-imports` (`core`/`shared` MUST NEVER import from `domain`/`features`, and `domain` MUST NEVER import from `features`). Never use undefined Tailwind tokens or `transition-all`. Keep source files modular (`< 400 lines`).

---

## 7. Reference Scripts

- `npm run verify:quiet`: **Default agent gate** — auto-fixes format/lint, runs `check` + `lint` + `format` + `test` + `build` with compact 6-line output.
- `npm run verify:fast:quiet`: Fast agent gate without production build.
- `npm run test:file -- <spec-path>`: Run Vitest on a single spec file with zero progress noise.
- `npm run verify` / `npm run verify:fast`: Verbose quality gates used by CI (`ci.yml`).
- `npm run test:e2e`: Run Playwright End-to-End browser tests.
- `npm run test:perf`: **Opt-in / on-demand** synthetic Vitest micro-benchmarks (5,000 books / 15,000 logs). Never run inside `verify:quiet`.
- `npm run test:e2e:perf`: **Opt-in / on-demand** single-worker (`--workers=1`) Playwright browser stress & CDP telemetry suite. Run only during hardening phases or when explicitly requested.
