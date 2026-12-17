import {
  EbookReaderFontFamily,
  EbookReaderPreferences,
  EbookReaderTheme,
} from '../../../core/models/app-preferences.model';

export type ResolvedReaderThemeId = Exclude<EbookReaderTheme, 'auto'>;

export interface ReaderThemePalette {
  readonly id: ResolvedReaderThemeId;
  readonly background: string;
  readonly foreground: string;
  readonly linkColor: string;
  readonly mutedColor: string;
  readonly borderColor: string;
  readonly isDark: boolean;
}

export type ReaderMarginPreset = 'compact' | 'balanced' | 'wide';

export const READER_MARGIN_PRESETS: Record<ReaderMarginPreset, number> = {
  compact: 16,
  balanced: 40,
  wide: 68,
};

export const READER_FONT_SIZE_BOUNDS = {
  min: 12,
  max: 32,
  step: 1,
} as const;

export const READER_LINE_HEIGHT_BOUNDS = {
  min: 1.2,
  max: 2.2,
  step: 0.1,
} as const;

export const READER_THEME_PALETTES: Record<ResolvedReaderThemeId, ReaderThemePalette> = {
  paper: {
    id: 'paper',
    background: '#fcfaf5',
    foreground: '#1f1d1a',
    linkColor: '#1d4ed8',
    mutedColor: '#57534e',
    borderColor: '#e7e5e4',
    isDark: false,
  },
  sepia: {
    id: 'sepia',
    background: '#f4ecd8',
    foreground: '#3b2f21',
    linkColor: '#9a3412',
    mutedColor: '#6b563d',
    borderColor: '#dfd2b5',
    isDark: false,
  },
  night: {
    id: 'night',
    background: '#18181b',
    foreground: '#e4e4e7',
    linkColor: '#93c5fd',
    mutedColor: '#a1a1aa',
    borderColor: '#27272a',
    isDark: true,
  },
  midnight: {
    id: 'midnight',
    background: '#000000',
    foreground: '#d4d4d8',
    linkColor: '#93c5fd',
    mutedColor: '#a1a1aa',
    borderColor: '#27272a',
    isDark: true,
  },
};

const FONT_STACKS: Record<EbookReaderFontFamily, string> = {
  serif: 'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, serif',
  sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  dyslexic: '"OpenDyslexic", "Atkinson Hyperlegible", "Comic Sans MS", Verdana, sans-serif',
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function resolveReaderThemePalette(
  theme: EbookReaderTheme,
  appIsDark: boolean
): ReaderThemePalette {
  if (theme === 'auto') {
    return appIsDark ? READER_THEME_PALETTES.night : READER_THEME_PALETTES.paper;
  }
  return READER_THEME_PALETTES[theme];
}

export function resolveReaderFontStack(fontFamily: EbookReaderFontFamily): string {
  return FONT_STACKS[fontFamily];
}

export function resolveMarginPreset(marginPx: number): ReaderMarginPreset {
  if (marginPx <= 28) {
    return 'compact';
  }
  if (marginPx >= 54) {
    return 'wide';
  }
  return 'balanced';
}

export function formatFontSizePercent(fontSizePx: number): number {
  const clamped = clamp(fontSizePx, READER_FONT_SIZE_BOUNDS.min, READER_FONT_SIZE_BOUNDS.max);
  return Math.round((clamped / 16) * 100);
}

export interface BuildReaderDocumentCssOptions {
  readonly appIsDark?: boolean;
  readonly reducedMotion?: boolean;
}

export function buildReaderDocumentCss(
  prefs: EbookReaderPreferences,
  options: BuildReaderDocumentCssOptions = {}
): string {
  const palette = resolveReaderThemePalette(prefs.theme, options.appIsDark ?? false);
  const fontStack = resolveReaderFontStack(prefs.fontFamily);
  const fontSize = Math.round(
    clamp(prefs.fontSizePx, READER_FONT_SIZE_BOUNDS.min, READER_FONT_SIZE_BOUNDS.max)
  );
  const lineHeight = Math.round(clamp(prefs.lineHeight, 1.1, 2.4) * 100) / 100;
  const textAlign = prefs.textAlign;
  const hyphens = textAlign === 'justify' ? 'auto' : 'none';

  const darkImageRule = palette.isDark
    ? `
    img, svg image {
      filter: brightness(0.88) contrast(1.04);
    }`
    : '';

  const reducedMotionRule = options.reducedMotion
    ? `
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }`
    : '';

  return `
    @namespace epub "http://www.idpf.org/2007/ops";
    html, body {
      background-color: ${palette.background} !important;
      color: ${palette.foreground} !important;
      font-family: ${fontStack} !important;
      font-size: ${fontSize}px !important;
      line-height: ${lineHeight} !important;
      color-scheme: ${palette.isDark ? 'dark' : 'light'};
      -webkit-user-select: text;
      user-select: text;
    }
    body, p, div, li, blockquote, dd, dt {
      color: inherit;
      font-family: inherit;
      line-height: inherit;
      text-align: ${textAlign};
      hyphens: ${hyphens};
    }
    h1, h2, h3, h4, h5, h6 {
      color: ${palette.foreground};
      line-height: 1.25;
      text-align: left;
    }
    a, a:link, a:visited {
      color: ${palette.linkColor} !important;
    }
    hr, blockquote {
      border-color: ${palette.borderColor};
    }${darkImageRule}${reducedMotionRule}
  `;
}
