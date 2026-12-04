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
  | 'notes';

export interface EbookMetadataDiffField {
  key: EbookMetadataFieldKey;
  currentValue: string | number | undefined;
  ebookValue: string | number | undefined;
  selectedByDefault: boolean;
}

export interface EbookMetadataMergePlan {
  fields: EbookMetadataDiffField[];
  hasDifferences: boolean;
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
