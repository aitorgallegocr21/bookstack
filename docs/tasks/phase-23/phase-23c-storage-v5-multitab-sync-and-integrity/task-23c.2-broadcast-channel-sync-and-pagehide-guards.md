# Task 23C.2: Cross-Tab `BroadcastChannel` Sync & `pagehide`/`beforeunload` Unsaved-Changes Guards

## Objective

Keep multiple open BookStack browser tabs synchronized in real time when IndexedDB or preferences change in another tab, and protect users against accidental data loss by guarding dirty book forms on `beforeunload` and flushing active eBook reading sessions reliably on `pagehide`.

---

## Target Files

- `src/app/core/services/tab-sync.service.ts` _(new — zero-dependency `BroadcastChannel('bookstack-sync')` wrapper with feature detection & self-echo filtering)_
- `src/app/core/services/tab-sync.service.spec.ts`
- `src/app/features/books/services/books.service.ts`
- `src/app/features/books/services/reading-log.service.ts`
- `src/app/features/series/services/series.service.ts`
- `src/app/core/services/app-preferences.service.ts`
- `src/app/features/books/components/book-create-modal/book-create-modal.ts`
- `src/app/features/books/components/book-edit-modal/book-edit-modal.ts`
- `src/app/features/reader/services/reader-session-tracker.service.ts`

---

## Implementation Plan

1. **Cross-Tab Reactive Sync (`TabSyncService`):**
   - Create `TabSyncService` with a unique per-tab `tabId` (`crypto.randomUUID()`), publishing typed events `{ sourceTabId, scope: 'books' | 'readingLogs' | 'seriesMetadata' | 'preferences' | 'factoryReset', timestamp }` over `BroadcastChannel('bookstack-sync')` (safely no-op when `BroadcastChannel` is unsupported).
   - Broadcast after successful persisted writes in `BooksService`, `ReadingLogService`, `SeriesService`, `AppPreferencesService`, and `DataPortabilityService`.
   - Subscribe in each service to re-read its store from `StorageAdapterService` (debounced `100ms` to coalesce bursts) when an event arrives from a different `sourceTabId`.
2. **Unsaved-Changes & Reader `pagehide` Protection:**
   - Attach a `window:beforeunload` guard in `BookCreateModalComponent` and `BookEditModalComponent` when the form is dirty (`form.dirty`) so accidental tab close/refresh prompts the browser's native confirmation; remove cleanly on submit/close/destroy.
   - Add a `pagehide` listener in `ReaderSessionTrackerService` alongside `visibilitychange` so pending reading minutes and CFI location flush immediately on mobile/iOS tab backgrounding or close.
3. **Unit Tests:**
   - Mock `BroadcastChannel` to verify cross-tab rehydration, self-echo suppression, and burst coalescing.
   - Verify `beforeunload` calls `preventDefault()` only when form is dirty, and `pagehide` flushes active reader sessions.

---

## Verification & Sync

- Run `npm run test:file` on modified specs and `npm run verify:quiet`.
- Update checkbox in `docs/tasks/phase-23/phase-23c-storage-v5-multitab-sync-and-integrity/index.md` (Tier-1 sync) and commit.
