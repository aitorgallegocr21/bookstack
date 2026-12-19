import { EbookFileInfo, EbookFileRecord } from '@domain/books/models/ebook.model';
import { ImportConflictMode, StagedZipEbook } from '../models/data-portability.model';

export async function restoreStagedZipEbooks(
  stagedEbooks: readonly StagedZipEbook[],
  mode: ImportConflictMode,
  idRemap: ReadonlyMap<string, string>,
  storage: {
    clearAll: () => Promise<void>;
    ensureInitialized: () => Promise<void>;
    hasFile: (bookId: string) => boolean;
    saveManyFiles?: (records: EbookFileRecord[]) => Promise<unknown>;
    saveFile: (record: EbookFileRecord) => Promise<unknown>;
    deleteManyFiles?: (bookIds: string[]) => Promise<void>;
    getFile?: (bookId: string) => Promise<EbookFileRecord | null>;
    ebookIndex?: () => Map<string, EbookFileInfo>;
  }
): Promise<number> {
  await storage.ensureInitialized();

  if (stagedEbooks.length === 0) {
    if (mode === 'overwrite') {
      await storage.clearAll();
    }
    return 0;
  }

  const recordsToSave: EbookFileRecord[] = [];
  const targetIds = new Set<string>();

  for (const item of stagedEbooks) {
    const targetBookId = mode === 'merge' ? (idRemap.get(item.bookId) ?? item.bookId) : item.bookId;
    if (mode === 'merge' && storage.hasFile(targetBookId)) {
      continue;
    }

    targetIds.add(targetBookId);
    const bufferCopy = new Uint8Array(item.bytes);
    recordsToSave.push({
      bookId: targetBookId,
      fileName: item.fileName,
      mimeType: item.mimeType,
      format: item.format,
      sizeBytes: item.bytes.byteLength,
      uploadedAt: item.uploadedAt,
      blob: new Blob([bufferCopy], { type: item.mimeType }),
    });
  }

  // Backup colliding existing binaries before overwrite so a quota failure rolls back cleanly
  const previousOverwritten: EbookFileRecord[] = [];
  const obsoleteIds: string[] = [];
  if (mode === 'overwrite' && storage.ebookIndex) {
    for (const existingId of storage.ebookIndex().keys()) {
      if (targetIds.has(existingId)) {
        if (storage.getFile) {
          const existing = await storage.getFile(existingId);
          if (existing) {
            previousOverwritten.push(existing);
          }
        }
      } else {
        obsoleteIds.push(existingId);
      }
    }
  }

  try {
    if (recordsToSave.length > 0) {
      if (storage.saveManyFiles) {
        await storage.saveManyFiles(recordsToSave);
      } else {
        for (const record of recordsToSave) {
          await storage.saveFile(record);
        }
      }
    }
  } catch (error) {
    if (previousOverwritten.length > 0) {
      try {
        if (storage.saveManyFiles) {
          await storage.saveManyFiles(previousOverwritten);
        } else {
          for (const prev of previousOverwritten) {
            await storage.saveFile(prev);
          }
        }
      } catch {
        // Best-effort rollback of overwritten binaries
      }
    }
    throw error;
  }

  if (mode === 'overwrite' && obsoleteIds.length > 0 && storage.deleteManyFiles) {
    await storage.deleteManyFiles(obsoleteIds);
  }

  return recordsToSave.length;
}
