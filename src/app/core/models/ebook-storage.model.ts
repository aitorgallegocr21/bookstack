export type EbookFormat = 'epub' | 'mobi' | 'azw3' | 'fb2' | 'cbz';

export const SUPPORTED_EBOOK_EXTENSIONS = ['.epub', '.mobi', '.azw3', '.fb2', '.cbz'] as const;

export const EBOOK_MIME_TYPES: Record<EbookFormat, string> = {
  epub: 'application/epub+zip',
  mobi: 'application/x-mobipocket-ebook',
  azw3: 'application/vnd.amazon.ebook',
  fb2: 'application/x-fictionbook+xml',
  cbz: 'application/vnd.comicbook+zip',
};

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

export type EbookMetadataMergePolicy = 'ask' | 'fill-empty' | 'never';

export type EbookStorageErrorCode = 'STORAGE_QUOTA_EXCEEDED' | 'INDEXEDDB_UNAVAILABLE';

export class EbookStorageError extends Error {
  readonly code: EbookStorageErrorCode;

  constructor(code: EbookStorageErrorCode, message: string) {
    super(message);
    this.name = 'EbookStorageError';
    this.code = code;
  }
}
