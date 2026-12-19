import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WORDS_PER_PAGE,
  calculateWpm,
  clampReadingSpeedWpm,
  estimateReadingMinutesFromPages,
  pagesPerHourFromWpm,
} from './reading-speed.utils';

describe('reading-speed.utils', () => {
  it('clamps WPM values to 80..1000 and falls back to 250 for non-finite values', () => {
    expect(clampReadingSpeedWpm(20)).toBe(80);
    expect(clampReadingSpeedWpm(250.4)).toBe(250);
    expect(clampReadingSpeedWpm(2000)).toBe(1000);
    expect(clampReadingSpeedWpm(Number.NaN)).toBe(250);
  });

  it('calculates WPM and clamps bursts shorter than 5 seconds', () => {
    expect(calculateWpm(250, 60)).toBe(250);
    expect(calculateWpm(300, 30)).toBe(600);
    // 100 words in 1s clamps to 5s -> (100/5)*60 = 1200 -> clamped to 1000
    expect(calculateWpm(100, 1)).toBe(1000);
    // 50 words in 2s clamps to 5s -> (50/5)*60 = 600
    expect(calculateWpm(50, 2)).toBe(600);
    expect(calculateWpm(0, 60)).toBe(250);
  });

  it('estimates reading minutes from pages using default 260 words per page', () => {
    expect(DEFAULT_WORDS_PER_PAGE).toBe(260);
    expect(estimateReadingMinutesFromPages(0, 250)).toBe(0);
    expect(estimateReadingMinutesFromPages(-10, 250)).toBe(0);
    // 10 pages * 260 words / 260 wpm = 10 min
    expect(estimateReadingMinutesFromPages(10, 260)).toBe(10);
    // 50 pages * 260 words / 250 wpm = 52 min
    expect(estimateReadingMinutesFromPages(50, 250)).toBe(52);
  });

  it('converts WPM to approximate pages per hour', () => {
    expect(pagesPerHourFromWpm(260)).toBe(60);
    expect(pagesPerHourFromWpm(250)).toBe(58);
  });
});
