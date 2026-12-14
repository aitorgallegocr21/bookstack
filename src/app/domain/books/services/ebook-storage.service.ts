import { Injectable, computed, inject, signal } from '@angular/core';
import { StorageAdapterService } from '@core/services/storage-adapter.service';
import { EbookFileInfo, EbookFileRecord } from '@domain/books/models/ebook.model';
import { BooksService } from '@domain/books/services/books.service';

@Injectable({
  providedIn: 'root',
})
export class EbookStorageService {
  private readonly storage = inject(StorageAdapterService);
  private readonly booksService = inject(BooksService);
  private initPromise: Promise<void> | null = null;

  readonly ebookIndex = signal<Map<string, EbookFileInfo>>(new Map());

  readonly totalBytes = computed(() => {
    let sum = 0;
    for (const info of this.ebookIndex().values()) {
      sum += info.sizeBytes;
    }
    return sum;
  });

  readonly fileCount = computed(() => this.ebookIndex().size);

  constructor() {
    void this.ensureInitialized();
  }

  ensureInitialized(): Promise<void> {
    if (typeof this.storage.listEbookFileInfos !== 'function') {
      this.initPromise ??= Promise.resolve();
      return this.initPromise;
    }
    this.initPromise ??= this.storage
      .listEbookFileInfos()
      .then((infos) => {
        this.ebookIndex.set(new Map(infos.map((info) => [info.bookId, info])));
      })
      .catch((error: unknown) => {
        console.error('[EbookStorageService] Failed to initialize eBook index:', error);
        this.ebookIndex.set(new Map());
      });
    return this.initPromise;
  }

  hasFile(bookId: string): boolean {
    return this.ebookIndex().has(bookId);
  }

  getInfo(bookId: string): EbookFileInfo | undefined {
    return this.ebookIndex().get(bookId);
  }

  async getFile(bookId: string): Promise<EbookFileRecord | null> {
    await this.ensureInitialized();
    return this.storage.getEbookFile(bookId);
  }

  async saveFile(record: EbookFileRecord): Promise<EbookFileInfo> {
    await this.ensureInitialized();
    await this.storage.putEbookFile(record);
    const { blob: _blob, ...info } = record;
    this.ebookIndex.update((current) => {
      const next = new Map(current);
      next.set(record.bookId, info);
      return next;
    });
    return info;
  }

  async saveManyFiles(records: EbookFileRecord[]): Promise<EbookFileInfo[]> {
    await this.ensureInitialized();
    if (records.length === 0) {
      return [];
    }

    if (typeof this.storage.putManyEbookFiles === 'function') {
      await this.storage.putManyEbookFiles(records);
    } else {
      for (const record of records) {
        await this.storage.putEbookFile(record);
      }
    }
    const infos = records.map(({ blob: _blob, ...info }) => info);
    this.ebookIndex.update((current) => {
      const next = new Map(current);
      for (const info of infos) {
        next.set(info.bookId, info);
      }
      return next;
    });
    return infos;
  }

  async deleteFile(bookId: string): Promise<void> {
    await this.deleteManyFiles([bookId]);
  }

  async deleteManyFiles(bookIds: string[]): Promise<void> {
    await this.ensureInitialized();
    if (bookIds.length === 0) {
      return;
    }

    if (typeof this.storage.deleteManyEbookFiles === 'function') {
      await this.storage.deleteManyEbookFiles(bookIds);
    } else {
      for (const bookId of bookIds) {
        await this.storage.deleteEbookFile(bookId);
      }
    }
    this.ebookIndex.update((current) => {
      let changed = false;
      const next = new Map(current);
      for (const bookId of bookIds) {
        if (next.delete(bookId)) {
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }

  async clearAll(): Promise<void> {
    await this.ensureInitialized();
    if (typeof this.storage.clearEbookFiles === 'function') {
      await this.storage.clearEbookFiles();
    }
    this.ebookIndex.set(new Map());
  }

  /**
   * Removes the stored binary for `bookId` and clears `book.ebook` while preserving
   * all book metadata, cover, physical/reading page counts, and ReadingLog history.
   */
  async detachFromBook(bookId: string): Promise<void> {
    await this.deleteFile(bookId);
    const book = await this.booksService.getById(bookId);
    if (!book || !book.ebook) {
      return;
    }

    const { ebook: _removed, ...rest } = book;
    await this.booksService.update(bookId, {
      ...rest,
      updatedAt: new Date().toISOString(),
    });
  }

  /**
   * Deletes any eBook binary records whose `bookId` is no longer present in `validBookIds`.
   */
  async cleanupOrphans(validBookIds: Set<string>): Promise<number> {
    await this.ensureInitialized();
    const orphanIds: string[] = [];
    for (const bookId of this.ebookIndex().keys()) {
      if (!validBookIds.has(bookId)) {
        orphanIds.push(bookId);
      }
    }

    if (orphanIds.length > 0) {
      await this.deleteManyFiles(orphanIds);
    }
    return orphanIds.length;
  }
}
