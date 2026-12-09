import { describe, expect, it } from 'vitest';
import { DEFAULT_EBOOK_READER_PREFERENCES } from '../../../core/models/app-preferences.model';
import {
  buildReaderDocumentCss,
  formatFontSizePercent,
  READER_THEME_PALETTES,
  resolveMarginPreset,
  resolveReaderFontStack,
  resolveReaderThemePalette,
} from './reader-stylesheet.utils';

describe('reader-stylesheet.utils', () => {
  it('resolves all 5 themes including Follow BookStack (auto) in light and dark mode', () => {
    expect(resolveReaderThemePalette('auto', false)).toEqual(READER_THEME_PALETTES.paper);
    expect(resolveReaderThemePalette('auto', true)).toEqual(READER_THEME_PALETTES.night);
    expect(resolveReaderThemePalette('paper', true).background).toBe('#fcfaf5');
    expect(resolveReaderThemePalette('paper', true).foreground).toBe('#1f1d1a');
    expect(resolveReaderThemePalette('sepia', false).background).toBe('#f4ecd8');
    expect(resolveReaderThemePalette('sepia', false).foreground).toBe('#3b2f21');
    expect(resolveReaderThemePalette('night', false).background).toBe('#18181b');
    expect(resolveReaderThemePalette('night', false).foreground).toBe('#e4e4e7');
    expect(resolveReaderThemePalette('midnight', false).background).toBe('#000000');
    expect(resolveReaderThemePalette('midnight', false).foreground).toBe('#d4d4d8');
  });

  it('provides clean local font stacks without external CDN URLs', () => {
    expect(resolveReaderFontStack('serif')).toContain('Georgia');
    expect(resolveReaderFontStack('sans')).toContain('system-ui');
    expect(resolveReaderFontStack('mono')).toContain('monospace');
    expect(resolveReaderFontStack('dyslexic')).toContain('OpenDyslexic');
  });

  it('clamps out-of-range font size and line-height when generating CSS', () => {
    const css = buildReaderDocumentCss({
      ...DEFAULT_EBOOK_READER_PREFERENCES,
      fontSizePx: 99,
      lineHeight: 0.4,
      textAlign: 'left',
    });

    expect(css).toContain('font-size: 32px !important;');
    expect(css).toContain('line-height: 1.1 !important;');
    expect(css).toContain('text-align: left;');
    expect(css).toContain('hyphens: none;');
  });

  it('softens images in dark/OLED modes without inverting colors and honors reducedMotion', () => {
    const darkCss = buildReaderDocumentCss(
      { ...DEFAULT_EBOOK_READER_PREFERENCES, theme: 'midnight' },
      { reducedMotion: true }
    );

    expect(darkCss).toContain('background-color: #000000 !important;');
    expect(darkCss).toContain('filter: brightness(0.88) contrast(1.04);');
    expect(darkCss).not.toContain('invert(');
    expect(darkCss).toContain('animation-duration: 0.01ms !important;');
    expect(darkCss).toContain('transition-duration: 0.01ms !important;');

    const lightCss = buildReaderDocumentCss(
      { ...DEFAULT_EBOOK_READER_PREFERENCES, theme: 'paper' },
      { reducedMotion: false }
    );
    expect(lightCss).not.toContain('filter: brightness');
    expect(lightCss).not.toContain('animation-duration: 0.01ms');
  });

  it('maps margin presets and font size percentages cleanly', () => {
    expect(resolveMarginPreset(16)).toBe('compact');
    expect(resolveMarginPreset(40)).toBe('balanced');
    expect(resolveMarginPreset(68)).toBe('wide');
    expect(formatFontSizePercent(16)).toBe(100);
    expect(formatFontSizePercent(24)).toBe(150);
  });
});
