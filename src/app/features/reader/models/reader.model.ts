export interface ReaderTocItem {
  label: string;
  href: string;
  subitems?: ReaderTocItem[];
}

export interface ReaderLocationState {
  cfi?: string;
  fraction: number;
  chapterLabel?: string;
  chapterHref?: string;
  pageLabel?: string;
  sectionIndex?: number;
}

export interface ReaderSearchMatch {
  cfi: string;
  excerpt: string;
  chapterLabel?: string;
}

export type ReaderErrorCode =
  'BOOK_NOT_FOUND' | 'FILE_MISSING' | 'DRM_PROTECTED' | 'UNSUPPORTED_FORMAT' | 'RENDER_FAILED';

export interface ReaderLoadError {
  code: ReaderErrorCode;
  message: string;
}

export type ComicZoomMode = 'fit-page' | 'fit-width';

export interface ReaderStylePrefs {
  theme: 'light' | 'sepia' | 'dark' | 'oled';
  fontFamily: 'serif' | 'sans' | 'mono';
  fontSizePx: number;
  lineHeight: number;
  marginPx: number;
  layoutMode: 'paginated' | 'scrolled';
  comicZoom: ComicZoomMode;
}

export interface ReaderViewportState {
  isReady: boolean;
  isFixedLayout: boolean;
  location: ReaderLocationState;
  toc: ReaderTocItem[];
  error: ReaderLoadError | null;
}
