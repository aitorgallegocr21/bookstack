export type EbookFormat = 'epub' | 'mobi' | 'azw3' | 'fb2' | 'cbz';

export const SUPPORTED_EBOOK_EXTENSIONS = ['.epub', '.mobi', '.azw3', '.fb2', '.cbz'] as const;

export const EBOOK_MIME_TYPES: Record<EbookFormat, string> = {
  epub: 'application/epub+zip',
  mobi: 'application/x-mobipocket-ebook',
  azw3: 'application/vnd.amazon.ebook',
  fb2: 'application/x-fictionbook+xml',
  cbz: 'application/vnd.comicbook+zip',
};

export interface EbookBookmark {
  id: string;
  cfi: string;
  label: string;
  createdAt: string;
  progressFraction?: number;
}

export interface EbookSummary {
  format: EbookFormat;
  fileName: string;
  sizeBytes: number;
  uploadedAt: string;
  estimatedPages?: number;
  lastCfi?: string;
  progressFraction?: number;
  bookmarks?: EbookBookmark[];
}

export interface EbookFileRecord {
  bookId: string;
  fileName: string;
  mimeType: string;
  format: EbookFormat;
  sizeBytes: number;
  uploadedAt: string;
  blob: Blob;
}

export type EbookFileInfo = Omit<EbookFileRecord, 'blob'>;

export interface EbookTocItem {
  label: string;
  href?: string;
}

export interface EbookExtractedMetadata {
  format: EbookFormat;
  title?: string;
  author?: string;
  publisher?: string;
  publicationYear?: number;
  isbn?: string;
  language?: string;
  description?: string;
  genres?: string[];
  seriesName?: string;
  seriesVolume?: number;
  coverDataUrl?: string;
  estimatedPages?: number;
  totalChapters?: number;
  toc?: EbookTocItem[];
}

export type EbookMetadataFieldKey =
  | 'title'
  | 'author'
  | 'publisher'
  | 'publicationYear'
  | 'isbn'
  | 'totalPages'
  | 'coverUrl'
  | 'genre'
  | 'series'
  | 'notes';

export type EbookMetadataMergePolicy = 'ask' | 'fill-empty' | 'never';

export type EbookTotalPagesSource = 'ebook-estimate' | 'manual-physical' | 'metadata-lookup';

export interface EbookMetadataMergePreferences {
  ebookMetadataMergePolicy: EbookMetadataMergePolicy;
  ebookPreservePhysicalPages: boolean;
}

export interface EbookMetadataDiffField {
  key: EbookMetadataFieldKey;
  currentValue: string | number | string[] | undefined;
  ebookValue: string | number | string[] | undefined;
  selectedByDefault: boolean;
  preservePhysicalPagesBadge?: boolean;
  totalPagesSource?: EbookTotalPagesSource;
}

export interface EbookMetadataMergePlan {
  fields: EbookMetadataDiffField[];
  hasDifferences: boolean;
  mode: 'new-book' | EbookMetadataMergePolicy;
  shouldPromptModal: boolean;
  shouldAutoApply: boolean;
}

export type EbookExtractorErrorCode = 'UNSUPPORTED_FORMAT' | 'DRM_PROTECTED' | 'EXTRACTION_FAILED';

export class EbookExtractorError extends Error {
  readonly code: EbookExtractorErrorCode;

  constructor(code: EbookExtractorErrorCode, message: string) {
    super(message);
    this.name = 'EbookExtractorError';
    this.code = code;
  }
}

export type EbookStorageErrorCode = 'STORAGE_QUOTA_EXCEEDED' | 'INDEXEDDB_UNAVAILABLE';

export class EbookStorageError extends Error {
  readonly code: EbookStorageErrorCode;

  constructor(code: EbookStorageErrorCode, message: string) {
    super(message);
    this.name = 'EbookStorageError';
    this.code = code;
  }
}
