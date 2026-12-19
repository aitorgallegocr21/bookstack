# Phase 28D: Pre-`v3.3.0` UX Polish (Reading Card & `/stats` Presets Modal) + Large-File Modularization (`> 600` Lines Split)

- **Status:** Completed (5/5 tasks — `v3.3.0` ready for release)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Release Policy:** Completing Phase 28D triggers the **`v3.3.0`** release (`develop` → `main`, semantic tag, GitHub Release & Pages deploy via `.agents/skills/release-lifecycle/SKILL.md`).
- **Primary Goal:** Polish two user-reported Phase 28C UX edges (Reading Card Canvas footer alignment & `/stats` Edit Layout Presets Modal for clean mobile/future scalability), then split the 8 remaining monolithic logic `.ts` files (`> 600` lines) into cohesive `< 400`-line modules before shipping `v3.3.0`.

---

## Atomic Task Breakdown

- [x] **[Task 28D.1: Reading Card Footer Alignment Fix & `/stats` Layout Presets Modal (`@defer`)](task-28d.1-reading-card-footer-and-stats-presets-modal.md)** — _Recommended Model: Gemini Helium (High)_
- [x] **[Task 28D.2: Modularize Core & Domain Services (`books.service.ts`, `storage-adapter.service.ts`)](task-28d.2-modularize-books-and-storage-services.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28D.3: Modularize Reader & Catalog Pages (`reader-page.ts`, `ebook-reader-viewport.ts`, `books-page.ts`)](task-28d.3-modularize-reader-and-books-pages.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28D.4: Modularize Portability & Settings Navigation (`data-portability.service.ts`, `zip-backup.utils.ts`, `settings-navigation.model.ts`)](task-28d.4-modularize-portability-and-settings-nav.md)** — _Recommended Model: Gemini Helium (High)_
- [x] **[Task 28D.5: Phase 28D Playwright E2E, `v3.3.0` Version Bump & Tier-2 Doc Sync](task-28d.5-e2e-v330-and-tier2-sync.md)** — _Recommended Model: Gemini 4 Neon (Medium)_

---

## Key Architectural Decisions (Locked via `/grill-me`)

1. **Reading Card Canvas Footer (`/stats` & Book/Saga Cards):**
   - In `reading-card-export.utils.ts`, extend the bottom intensity strip across the full inner width (`x = 84` → `996`, `stripTotalWidth = 912`) and remove the overflowing `'pawlum · reading journal'` text (since `PAWLUM` is already displayed in the top header).
   - In `entity-share-card.utils.ts`, simplify the fallback footer label from `'pawlum · reading journal'` to `'pawlum'` and verify strict margin bounds.
2. **Web Share API Visibility on Unsupported Desktop OS (e.g., Linux):**
   - Keep native **Compartir** hidden when `canShareFiles()` is `false` (Linux desktop browsers do not implement OS file share sheets; **Copiar imagen**, **Copiar resumen**, and **Descargar PNG** remain primary actions, while Android/iOS/macOS/Windows automatically surface native Share).
3. **`/stats` Layout Presets Modal (`@defer`):**
   - Replace the wrapping 3-button preset row inside `AnalyticsHeaderComponent` Edit Layout toolbar with a compact **Plantillas** / **Templates** trigger button (displaying the active preset name or `Personalizado` badge) that opens a lazy `@defer` `AnalyticsPresetsModalComponent`.
   - Modal renders selectable cards with icon, preset title, 1-line bilingual (`es`/`en`) description, visible widget count, and active/custom badge — ready to scale cleanly when new templates are added in future phases.
4. **Large-File Modularization Scope (8 Logic Files `> 600` Lines):**
   - Split strictly the 8 non-spec logic `.ts` files exceeding `600` lines (`books.service.ts`, `reader-page.ts`, `books-page.ts`, `data-portability.service.ts`, `storage-adapter.service.ts`, `zip-backup.utils.ts`, `settings-navigation.model.ts`, `ebook-reader-viewport.ts`) into cohesive `< 400`-line modules with zero public API breaks.
   - Leave static registries/dictionaries (`lucide-icons.ts`, `books-detail.i18n.ts`, `books-catalog.i18n.ts`) untouched.
