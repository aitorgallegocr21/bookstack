# Task 28C.3: Upgraded `/stats` Reading Cards & Direct Social Sharing (Web Share API)

- **Phase:** Phase 28C
- **Recommended Model:** Gemini Helium (High)
- **Status:** Pending

---

## Objective

Upgrade the `/stats` Canvas Editorial Reading Cards with sharper high-DPI rendering and balanced typography, and introduce a reusable Web Share API utility (`navigator.share({ files, title, text })`) with graceful fallbacks (Copy Image to Clipboard, Download PNG, Copy Formatted Summary) inside `ReadingCardPreviewModalComponent`.

---

## Target Files & Line Pointers

- `src/app/shared/utils/web-share.utils.ts` _(new)_ — feature-detected Web Share API (`canShareFiles`, `shareBlobFile`, `copyImageBlobToClipboard`, `copyTextToClipboard`, `downloadBlobFile`) with `AbortError` graceful no-op handling
- `src/app/features/analytics/utils/reading-card-export.utils.ts` (L1–L370 — refine Canvas typography hierarchy, padding/alignment across all 4 styles, crisp `2x` HiDPI scaling, and formatted plain-text summary builder `buildReadingCardShareText`)
- `src/app/features/analytics/components/modals/reading-card-preview-modal/reading-card-preview-modal.ts` (add primary **Share** CTA when `canShareFiles` is supported, plus **Copy image**, **Download PNG**, and **Copy summary** actions with inline feedback toast/badge)
- `src/app/core/icons/lucide-icons.ts` (register `Share2` / `ClipboardCopy` icons if not already registered)
- `src/app/core/i18n/domains/` (`stats`, `common` in `es` & `en`)

---

## Requirements

1. **Reusable Web Share Helper (`@shared/utils/web-share.utils.ts`):**
   - Check `typeof navigator !== 'undefined' && typeof navigator.share === 'function'`.
   - For file sharing, verify `typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })`.
   - Swallow `DOMException` with `name === 'AbortError'` (user dismissed native OS share sheet) as a cancelled status rather than an error.
   - Support `ClipboardItem` image copy (`navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`) with feature detection so unsupported browsers hide or disable Copy Image cleanly.
2. **Canvas Reading Card Polish:**
   - Improve typographic balance (title/period header, KPI `tabular-nums` alignment, genre/author pill spacing, and subtle Pawlum footer watermark) across all 4 curated card styles.
   - Ensure crisp HiDPI output (`1080×1350` / `1080×1080` / `1080×1920` or `2x` DPR backing store) without external font/network dependencies (`offlineMode` safe).
   - Provide `buildReadingCardShareText(summary, locale)` producing a concise, emoji-light editorial text summary suitable for social captions.
3. **Modal Ergonomics & Mobile Safety:**
   - Zero horizontal overflow at `320px–375px`; all action buttons `>= 44x44px`; clear non-blocking inline confirmation state (`"Copiado"` / `"Copied"`).
   - Honor `reducedMotion` on preview transitions.

---

## Verification

- Unit tests in `web-share.utils.spec.ts` (mocking `navigator.share`, `navigator.canShare`, `AbortError`, `ClipboardItem` fallback) and `reading-card-export.utils.spec.ts` / `reading-card-preview-modal.spec.ts`.
- Run `npm run test:file -- <specs>` and `npm run verify:quiet`.
- Tier-1 Doc Sync: mark `[x]` in `index.md` and update `CONTEXT.md` for `web-share.utils.ts`.
