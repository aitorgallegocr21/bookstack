import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { ReadingLog } from '../../books/models/book.model';
import { ReadingLogService } from '../../books/services/reading-log.service';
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
  readonly activeSeconds = signal<number>(0);
  readonly lastLoggedSummary = signal<ReaderSessionLogSummary | null>(null);

  private activeBookId: string | null = null;
  private unflushedStartPage = 0;
  private latestPage = 0;
  private unflushedSeconds = 0;
  private sessionLoggedPages = 0;
  private sessionLoggedMinutes = 0;
  private pausedByVisibility = false;
  private pausedByInactivity = false;

  private tickIntervalId: ReturnType<typeof setInterval> | null = null;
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

    const safeStartPage = Number.isFinite(startPage) ? Math.max(0, Math.round(startPage)) : 0;
    this.activeBookId = bookId;
    this.unflushedStartPage = safeStartPage;
    this.latestPage = safeStartPage;
    this.unflushedSeconds = 0;
    this.sessionLoggedPages = 0;
    this.sessionLoggedMinutes = 0;
    this.pausedByVisibility = this.document.visibilityState === 'hidden';
    this.pausedByInactivity = false;

    this.activeSeconds.set(0);
    this.isTracking.set(true);
    this.syncPausedState();

    this.document.addEventListener('visibilitychange', this.onVisibilityChange);
    const win = this.document.defaultView;
    win?.addEventListener('pagehide', this.onPageHide);

    this.tickIntervalId = setInterval(() => {
      if (!this.isTracking() || this.isPaused()) {
        return;
      }
      this.unflushedSeconds += 1;
      this.activeSeconds.update((prev) => prev + 1);

      if (this.unflushedSeconds > 0 && this.unflushedSeconds % CHECKPOINT_INTERVAL_SECONDS === 0) {
        void this.flushSession();
      }
    }, 1000);

    if (!this.pausedByVisibility) {
      this.resetInactivityTimer();
    }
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
  flushSession(): Promise<ReaderSessionLogSummary | null> {
    this.flushQueue = this.flushQueue.catch(() => null).then(() => this.performFlush());
    return this.flushQueue;
  }

  /**
   * Flushes remaining progress, detaches listeners/timers, and returns total session summary.
   */
  async stopSession(): Promise<ReaderSessionLogSummary | null> {
    await this.flushSession();
    this.cleanupTimersAndListeners();

    this.isTracking.set(false);
    this.isPaused.set(false);
    this.activeBookId = null;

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

  private async performFlush(): Promise<ReaderSessionLogSummary | null> {
    const bookId = this.activeBookId;
    if (!bookId) {
      return null;
    }

    const pagesDelta = computeSessionPagesDelta(this.unflushedStartPage, this.latestPage);
    const secondsDelta = this.unflushedSeconds;

    if (!this.appPreferences.ebookAutoLogSessions()) {
      this.unflushedSeconds = 0;
      this.unflushedStartPage = this.latestPage;
      return null;
    }

    if (!shouldFlushReadingSession(secondsDelta, pagesDelta)) {
      return null;
    }

    const minutesDelta = this.appPreferences.trackReadingTime() ? Math.round(secondsDelta / 60) : 0;
    if (pagesDelta === 0 && minutesDelta === 0) {
      this.unflushedSeconds = 0;
      this.unflushedStartPage = this.latestPage;
      return null;
    }

    // Consume pending deltas synchronously before async persistence to prevent double-logging
    this.unflushedSeconds = 0;
    this.unflushedStartPage = this.latestPage;

    const today = new Date().toLocaleDateString('sv');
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

  private syncPausedState(): void {
    this.isPaused.set(this.pausedByVisibility || this.pausedByInactivity);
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
    if (this.tickIntervalId !== null) {
      clearInterval(this.tickIntervalId);
      this.tickIntervalId = null;
    }
    this.clearInactivityTimer();
    this.document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.document.defaultView?.removeEventListener('pagehide', this.onPageHide);
  }
}
