import { EbookFormat, EbookMetadataMergePolicy } from '@core/models/ebook-storage.model';

export {
  EBOOK_MIME_TYPES,
  EbookStorageError,
  SUPPORTED_EBOOK_EXTENSIONS,
} from '@core/models/ebook-storage.model';
export type {
  EbookFileInfo,
  EbookFileRecord,
  EbookFormat,
  EbookMetadataMergePolicy,
  EbookStorageErrorCode,
} from '@core/models/ebook-storage.model';

export interface EbookBookmark {
  id: string;
  cfi: string;
  label: string;
  createdAt: string;
  progressFraction?: number;
}

export interface EbookPageAnchor {
  fraction: number;
  physicalPage: number;
  updatedAt: string;
}

export interface EbookSummary {
  format: EbookFormat;
  fileName: string;
  sizeBytes: number;
  uploadedAt: string;
  estimatedPages?: number;
  lastCfi?: string;
  progressFraction?: number;
  syncedFromPhysicalAt?: string;
  bookmarks?: EbookBookmark[];
  pageAnchors?: EbookPageAnchor[];
}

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
  | 'synopsis'
  | 'notes';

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
