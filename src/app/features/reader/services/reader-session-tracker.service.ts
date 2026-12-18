import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { formatLocalIsoDate } from '../../../core/utils/date-formatter';
import { ReadingLog } from '@domain/books/models/book.model';
import { ReadingLogService } from '@domain/books/services/reading-log.service';
import {
  computeSessionPagesDelta,
  formatReaderLogId,
  shouldFlushReadingSession,
} from '../utils/reader-progress.utils';

export interface ReaderSessionLogSummary {
  pagesRead: number;
  timeSpentMinutes: number;
}

const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000;
const CHECKPOINT_INTERVAL_SECONDS = 60;

@Injectable({
  providedIn: 'root',
})
export class ReaderSessionTrackerService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly readingLogService = inject(ReadingLogService);
  private readonly appPreferences = inject(AppPreferencesService);

  readonly isTracking = signal<boolean>(false);
  readonly isPaused = signal<boolean>(false);
  readonly lastLoggedSummary = signal<ReaderSessionLogSummary | null>(null);

  private sessionToken = 0;
  private activeBookId: string | null = null;
  private unflushedStartPage = 0;
  private latestPage = 0;
  private totalActiveMs = 0;
  private unflushedActiveMs = 0;
  private resumedAtMs: number | null = null;
  private sessionLoggedPages = 0;
  private sessionLoggedMinutes = 0;
  private pausedByVisibility = false;
  private pausedByInactivity = false;

  private checkpointIntervalId: ReturnType<typeof setInterval> | null = null;
  private inactivityTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private flushQueue: Promise<ReaderSessionLogSummary | null> = Promise.resolve(null);

  private readonly onVisibilityChange = (): void => {
    if (!this.isTracking()) {
      return;
    }
    if (this.document.visibilityState === 'hidden') {
      this.pausedByVisibility = true;
      this.syncPausedState();
      this.clearInactivityTimer();
      void this.flushSession();
    } else {
      this.pausedByVisibility = false;
      this.pausedByInactivity = false;
      this.syncPausedState();
      this.resetInactivityTimer();
    }
  };

  private readonly onPageHide = (): void => {
    if (!this.isTracking()) {
      return;
    }
    void this.flushSession();
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.cleanupTimersAndListeners();
    });
  }

  /**
   * Starts tracking an active reading session for the given book and starting page.
   */
  startSession(bookId: string, startPage: number): void {
    this.cleanupTimersAndListeners();
    this.sessionToken += 1;

    const safeStartPage = Number.isFinite(startPage) ? Math.max(0, Math.round(startPage)) : 0;
    this.activeBookId = bookId;
    this.unflushedStartPage = safeStartPage;
    this.latestPage = safeStartPage;
    this.totalActiveMs = 0;
    this.unflushedActiveMs = 0;
    this.sessionLoggedPages = 0;
    this.sessionLoggedMinutes = 0;
    this.pausedByVisibility = this.document.visibilityState === 'hidden';
    this.pausedByInactivity = false;
    this.resumedAtMs = this.pausedByVisibility ? null : Date.now();

    this.isTracking.set(true);
    this.syncPausedState();

    this.document.addEventListener('visibilitychange', this.onVisibilityChange);
    const win = this.document.defaultView;
    win?.addEventListener('pagehide', this.onPageHide);

    this.checkpointIntervalId = setInterval(() => {
      if (!this.isTracking() || this.isPaused()) {
        return;
      }
      void this.flushSession();
    }, CHECKPOINT_INTERVAL_SECONDS * 1000);

    if (!this.pausedByVisibility) {
      this.resetInactivityTimer();
    }
  }

  /**
   * Aligns the initial baseline page after the reader resolves its starting location
   * so opening an already-started eBook does not count prior progress as pages read now.
   */
  syncBaselinePage(page: number, force = false): void {
    if (!this.isTracking() || (!force && this.sessionLoggedPages > 0)) {
      return;
    }
    const safePage = Number.isFinite(page) ? Math.max(0, Math.round(page)) : 0;
    this.unflushedStartPage = safePage;
    this.latestPage = safePage;
  }

  getActiveSeconds(): number {
    const liveDelta =
      this.resumedAtMs !== null && !this.isPaused()
        ? Math.max(0, Date.now() - this.resumedAtMs)
        : 0;
    return Math.floor((this.totalActiveMs + liveDelta) / 1000);
  }

  /**
   * Updates the latest projected physical page and counts as active user interaction.
   */
  updateCurrentPage(page: number): void {
    if (!this.isTracking()) {
      return;
    }
    if (Number.isFinite(page)) {
      this.latestPage = Math.max(0, Math.round(page));
    }
    this.recordInteraction();
  }

  /**
   * Records user interaction (pointer, key, page turn), resuming from inactivity pause if needed.
   */
  recordInteraction(): void {
    if (!this.isTracking()) {
      return;
    }
    if (this.document.visibilityState === 'hidden') {
      this.pausedByVisibility = true;
      this.syncPausedState();
      return;
    }
    this.pausedByVisibility = false;
    this.pausedByInactivity = false;
    this.syncPausedState();
    this.resetInactivityTimer();
  }

  /**
   * Flushes unflushed active seconds and pages to today's reader ReadingLog entry.
   */
  flushSession(expectedToken?: number): Promise<ReaderSessionLogSummary | null> {
    this.flushQueue = this.flushQueue
      .catch(() => null)
      .then(() => this.performFlush(expectedToken));
    return this.flushQueue;
  }

  /**
   * Flushes remaining progress, detaches listeners/timers, and returns total session summary.
   */
  async stopSession(): Promise<ReaderSessionLogSummary | null> {
    const token = this.sessionToken;
    await this.flushSession(token);
    if (token !== this.sessionToken) {
      return null;
    }

    this.cleanupTimersAndListeners();

    this.isTracking.set(false);
    this.isPaused.set(false);
    this.activeBookId = null;
    this.resumedAtMs = null;

    if (this.sessionLoggedPages === 0 && this.sessionLoggedMinutes === 0) {
      return null;
    }

    const totalSummary: ReaderSessionLogSummary = {
      pagesRead: this.sessionLoggedPages,
      timeSpentMinutes: this.sessionLoggedMinutes,
    };
    this.lastLoggedSummary.set(totalSummary);
    return totalSummary;
  }

  clearLastLoggedSummary(): void {
    this.lastLoggedSummary.set(null);
  }

  private async performFlush(expectedToken?: number): Promise<ReaderSessionLogSummary | null> {
    if (expectedToken !== undefined && expectedToken !== this.sessionToken) {
      return null;
    }

    const bookId = this.activeBookId;
    if (!bookId) {
      return null;
    }

    this.accumulateActiveElapsed();
    const pagesDelta = computeSessionPagesDelta(this.unflushedStartPage, this.latestPage);
    const secondsDelta = Math.floor(this.unflushedActiveMs / 1000);

    if (!this.appPreferences.ebookAutoLogSessions()) {
      this.unflushedActiveMs = 0;
      this.unflushedStartPage = this.latestPage;
      return null;
    }

    if (!shouldFlushReadingSession(secondsDelta, pagesDelta)) {
      return null;
    }

    const minutesDelta = this.appPreferences.trackReadingTime() ? Math.round(secondsDelta / 60) : 0;
    if (pagesDelta === 0 && minutesDelta === 0) {
      this.unflushedActiveMs = 0;
      this.unflushedStartPage = this.latestPage;
      return null;
    }

    // Consume pending deltas synchronously before async persistence to prevent double-logging
    this.unflushedActiveMs = 0;
    this.unflushedStartPage = this.latestPage;

    const today = formatLocalIsoDate();
    const logId = formatReaderLogId(bookId, today);
    const existingLogs = await this.readingLogService.getByBookId(bookId);
    const existing = existingLogs.find((log) => log.id === logId);

    if (existing) {
      const updatedLog: ReadingLog = {
        ...existing,
        pagesRead: existing.pagesRead + pagesDelta,
        timeSpentMinutes: (existing.timeSpentMinutes ?? 0) + minutesDelta,
      };
      await this.readingLogService.update(existing.id, updatedLog, { skipBookProgressSync: true });
    } else {
      const newLog: ReadingLog = {
        id: logId,
        bookId,
        date: today,
        pagesRead: pagesDelta,
        timeSpentMinutes: minutesDelta,
        createdAt: new Date().toISOString(),
      };
      await this.readingLogService.add(newLog, { skipBookProgressSync: true });
    }

    this.sessionLoggedPages += pagesDelta;
    this.sessionLoggedMinutes += minutesDelta;
    const summary: ReaderSessionLogSummary = {
      pagesRead: pagesDelta,
      timeSpentMinutes: minutesDelta,
    };
    this.lastLoggedSummary.set(summary);
    return summary;
  }

  private accumulateActiveElapsed(): void {
    if (this.resumedAtMs === null) {
      return;
    }
    const now = Date.now();
    const elapsed = Math.max(0, now - this.resumedAtMs);
    this.totalActiveMs += elapsed;
    this.unflushedActiveMs += elapsed;
    this.resumedAtMs = this.pausedByVisibility || this.pausedByInactivity ? null : now;
  }

  private syncPausedState(): void {
    const nextPaused = this.pausedByVisibility || this.pausedByInactivity;
    const prevPaused = this.isPaused();
    if (nextPaused && !prevPaused) {
      this.accumulateActiveElapsed();
      this.resumedAtMs = null;
    } else if (!nextPaused && (prevPaused || this.resumedAtMs === null) && this.isTracking()) {
      this.resumedAtMs = Date.now();
    }
    this.isPaused.set(nextPaused);
  }

  private resetInactivityTimer(): void {
    this.clearInactivityTimer();
    this.inactivityTimeoutId = setTimeout(() => {
      if (!this.isTracking()) {
        return;
      }
      this.pausedByInactivity = true;
      this.syncPausedState();
    }, INACTIVITY_TIMEOUT_MS);
  }

  private clearInactivityTimer(): void {
    if (this.inactivityTimeoutId !== null) {
      clearTimeout(this.inactivityTimeoutId);
      this.inactivityTimeoutId = null;
    }
  }

  private cleanupTimersAndListeners(): void {
    if (this.checkpointIntervalId !== null) {
      clearInterval(this.checkpointIntervalId);
      this.checkpointIntervalId = null;
    }
    this.clearInactivityTimer();
    this.document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.document.defaultView?.removeEventListener('pagehide', this.onPageHide);
  }
}
