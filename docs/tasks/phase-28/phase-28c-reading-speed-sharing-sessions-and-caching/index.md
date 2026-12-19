# Phase 28C: Reading Speed Calibration, Social & Entity Sharing, Full Session History, Smart Caching, Custom Shortcuts & Multi-Anchor eBook Calibration

- **Status:** Completed (2026-12)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Release Policy:** `v3.3.0` ships after completing Phase 28C and the lightweight Phase 28D (`>600`-line file modularization) + any intermediate fixes.
- **Primary Goal:** Deliver personalized reading-speed calibration (WPM + comprehension check), upgraded `/stats` Reading Cards and Book/Saga sharing with Web Share API & portable `.json` snapshots, a full windowed Reading Sessions History modal, an IndexedDB v8 TTL-bounded metadata/saga cache, customizable Library & Reader keyboard shortcuts in `/settings`, and smart piecewise multi-anchor eBook-to-physical page calibration.

---

## Atomic Task Breakdown

- [x] **[Task 28C.1: Smart Piecewise Multi-Anchor eBook-to-Physical Page Calibration & Physical-Prevails Fix](task-28c.1-piecewise-ebook-page-calibration.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28C.2: Interactive Reading Speed Test (WPM) & Comprehension Mini-Quiz](task-28c.2-reading-speed-test-and-eta.md)** — _Recommended Model: Gemini Helium (High)_
- [x] **[Task 28C.3: Upgraded `/stats` Reading Cards & Direct Social Sharing (Web Share API)](task-28c.3-stats-reading-cards-and-web-share.md)** — _Recommended Model: Gemini Helium (High)_
- [x] **[Task 28C.4: Book & Saga Sharing Studio (Visual Cards, Summaries, `.json` Snapshots & Legal eBook Share)](task-28c.4-book-and-saga-sharing-studio.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28C.5: Full Reading Sessions History Modal (`5,000+` Windowed Logs)](task-28c.5-full-reading-sessions-history-modal.md)** — _Recommended Model: Gemini Helium (High)_
- [x] **[Task 28C.6: Smart Client-Side Metadata & Saga Cache (IndexedDB v8 TTL LRU)](task-28c.6-smart-metadata-cache-idb-v8.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28C.7: Customizable Keyboard Shortcuts in `/settings` (Library & Reader)](task-28c.7-customizable-keyboard-shortcuts.md)** — _Recommended Model: Gemini 4 Neon (Medium)_
- [x] **[Task 28C.8: Phase 28C Playwright E2E Suite, Verification Gate & Tier-2 Doc Sync](task-28c.8-e2e-and-tier2-sync.md)** — _Recommended Model: Gemini 4 Neon (Medium)_

---

## Key Architectural Decisions (Locked via `/grill-me`)

1. **Reading Speed Test Comprehension:** 3 quick bilingual (`es`/`en`) comprehension questions per passage; informative feedback (warns & suggests retrying if `< 2/3` correct, without blocking save) + manual WPM override & reset in `/settings?tab=catalog`.
2. **Full Reading Sessions History:** Delivered as a lazy `@defer` modal (`ReadingSessionsHistoryModalComponent`) opened from Dashboard Recent Activity (`/`) and `/stats`, with book search, year/date filters, `IntersectionObserver` windowing (`5,000+` logs), and Edit/Delete + 5-second Undo toast parity.
3. **Book & Saga Sharing Studio:** Unified `@defer` share modal triggered from `BookDetailModal` and `SagaDetailModal` supporting Canvas PNG cards + Web Share API, spoiler-safe text summaries, Zod-validated portable `.json` snapshots auto-detected in `/settings?tab=data` (safe merge, never overwriting personal logs/notes), and optional local eBook sharing with an explicit DRM-free/personal-use legal notice.
4. **Smart Metadata Cache:** IndexedDB **v8** `metadataCache` store with bounded LRU (`150` entries max) and TTL (`7d` book lookups, `14d` saga lookups), usable offline when `offlineMode()` is ON, excluded from backups, cleared on `factoryResetAllData()`, and inspectable/clearable in `/settings?tab=advanced`.
5. **Customizable Keyboard Shortcuts:** Interactive capture panel in `/settings?tab=general` alongside `keyboardShortcutsEnabled`, covering both Global/Library and Reader scopes, with per-scope conflict detection, reserved-key guards (`Escape`, `Tab`, `Enter`), per-binding reset, and reset-all-to-defaults.
6. **Multi-Anchor eBook Calibration:** Physical `Book.currentPage` strictly prevails on `confirmAdjustedPosition()` and exit without subsequent reading; bounded `Book.ebook.pageAnchors` (`<= 20`) drive piecewise linear interpolation in `projectFractionWithAnchors()` and auto-clear when attaching a different eBook file.
7. **Phase 28D Follow-up:** Splitting source files `> 600` lines is sequenced immediately after Phase 28C as a lightweight **Phase 28D** before releasing `v3.3.0`.
