export interface BookCoverRecord {
  bookId: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  updatedAt: string;
}

export interface BookCoverStorageStats {
  count: number;
  totalBytes: number;
}
