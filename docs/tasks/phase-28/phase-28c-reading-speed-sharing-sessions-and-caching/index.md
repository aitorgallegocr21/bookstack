# Phase 28C: Reading Speed Calibration, Social & Entity Sharing, Full Session History & Smart Caching

- **Status:** Planned (Pending `/grill-me` before atomic task breakdown)
- **Target Scope:** 100% Open-Source Local-First Web (`AGPL-3.0`)
- **Primary Goal:** Add personalized reading-speed calibration with comprehension verification for accurate chapter/book ETAs, upgrade `/stats` Reading Cards and Book/Saga sharing with native Web Share API, provide a full browsable Reading Sessions History view, and introduce targeted smart client-side caching.

---

## Planned Workstreams

1. **Interactive Reading Speed Test (WPM) & Comprehension Mini-Quiz:**
   - Build a local, bilingual (`es`/`en`) reading speed calibration modal accessible from `/settings?tab=catalog` and `/reader/:id`.
   - Present a curated public-domain or original literary passage with an active reading timer, followed by 2–3 quick comprehension questions to verify genuine reading pace and avoid skewed WPM scores.
   - Persist calibrated `readingSpeedWpm` (with optional manual override and reset to default) in `AppPreferencesService` (Zod-validated, indexed in `SETTINGS_SEARCH_ENTRIES`).
   - Feed `readingSpeedWpm` into `/reader/:id` chapter/book time-remaining estimates and `/stats` TBR/backlog time projections.

2. **Upgraded `/stats` Reading Cards & Direct Social Sharing:**
   - Refine Canvas Editorial Reading Card templates (typography balance, visual polish, and crisp high-DPI output).
   - Add direct **Share** actions powered by the Web Share API (`navigator.share({ files, title, text })`) on supported mobile/desktop browsers, plus graceful fallbacks (Copy Image to Clipboard / Download PNG / Copy Formatted Summary) for sharing to social networks.

3. **Book & Saga Sharing (Metadata Cards, Links & Legal Local File Share):**
   - Add a **Share** action on `BookDetailModal` and `SagaDetailModal` offering:
     - **Visual Share Card (PNG)** or **Formatted Text Summary** (title, author, rating, status, optional spoiler-safe synopsis/quote).
     - **Portable Metadata Snapshot (`.json`)** that another BookStack user can import cleanly.
     - **Optional Local File Share** (via `navigator.share({ files })` or export) when a user has attached a local eBook, accompanied by a clear legal notice reminding users to share only DRM-free, public-domain, or authorized personal files.

4. **Full Reading Sessions History View:**
   - Provide an expandable / dedicated **All Reading Sessions** modal or view accessible from Dashboard Recent Activity (`/`) and `/stats`.
   - Support search/filtering by book, date range, or year, progressive windowing for large logs (`5,000+` sessions), and direct edit/delete actions with 5-second Undo toast parity.

5. **Smart Client-Side Caching Audit & Implementation:**
   - Introduce a bounded, TTL-aware client-side cache (IndexedDB / in-memory LRU) for external metadata lookups (`BookMetadataService` and `SeriesMetadataLookupService`) so repeated ISBN/title/saga queries resolve instantaneously and remain available offline while honoring `offlineMode()` and `factoryResetAllData()`.
   - Audit derived selector memoization and Service Worker runtime asset caching rules, exposing cache status / clear-cache action in `/settings?tab=advanced` (`SETTINGS_SEARCH_ENTRIES`).
