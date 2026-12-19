import {
  DEFAULT_READING_SPEED_WPM,
  MAX_READING_SPEED_WPM,
  MIN_READING_SPEED_WPM,
} from '../../core/models/app-preferences.model';

export const DEFAULT_WORDS_PER_PAGE = 260;
export const MIN_SPEED_TEST_SECONDS = 5;

export function clampReadingSpeedWpm(wpm: number): number {
  if (!Number.isFinite(wpm)) {
    return DEFAULT_READING_SPEED_WPM;
  }
  return Math.min(MAX_READING_SPEED_WPM, Math.max(MIN_READING_SPEED_WPM, Math.round(wpm)));
}

export function calculateWpm(wordCount: number, elapsedSeconds: number): number {
  if (!Number.isFinite(wordCount) || wordCount <= 0) {
    return DEFAULT_READING_SPEED_WPM;
  }
  const safeSeconds =
    Number.isFinite(elapsedSeconds) && elapsedSeconds >= MIN_SPEED_TEST_SECONDS
      ? elapsedSeconds
      : MIN_SPEED_TEST_SECONDS;
  return clampReadingSpeedWpm((wordCount / safeSeconds) * 60);
}

export function estimateReadingMinutesFromPages(
  pages: number,
  wpm: number,
  wordsPerPage: number = DEFAULT_WORDS_PER_PAGE
): number {
  if (!Number.isFinite(pages) || pages <= 0) {
    return 0;
  }
  const safeWpm = clampReadingSpeedWpm(wpm);
  const safeWordsPerPage =
    Number.isFinite(wordsPerPage) && wordsPerPage > 0 ? wordsPerPage : DEFAULT_WORDS_PER_PAGE;
  return Math.max(1, Math.round((pages * safeWordsPerPage) / safeWpm));
}

export function pagesPerHourFromWpm(
  wpm: number,
  wordsPerPage: number = DEFAULT_WORDS_PER_PAGE
): number {
  const safeWpm = clampReadingSpeedWpm(wpm);
  const safeWordsPerPage =
    Number.isFinite(wordsPerPage) && wordsPerPage > 0 ? wordsPerPage : DEFAULT_WORDS_PER_PAGE;
  return Math.max(1, Math.round((safeWpm * 60) / safeWordsPerPage));
}
