import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CoverBlobService } from './cover-blob.service';
import { StorageAdapterService } from './storage-adapter.service';

const TINY_WEBP_DATA_URL =
  'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';

describe('CoverBlobService', () => {
  let service: CoverBlobService;
  let storage: StorageAdapterService;
  let createObjectUrlSpy: ReturnType<typeof vi.spyOn>;
  let revokeObjectUrlSpy: ReturnType<typeof vi.spyOn>;
  let urlCounter = 0;

  beforeEach(async () => {
    urlCounter = 0;
    createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      urlCounter += 1;
      return `blob:mock-cover-${urlCounter}`;
    });
    revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [StorageAdapterService, CoverBlobService],
    });
    storage = TestBed.inject(StorageAdapterService);
    service = TestBed.inject(CoverBlobService);

    await storage.clearStore('books');
    await storage.clearBookCovers();
  });

  afterEach(async () => {
    service.revokeAll();
    await storage.clearStore('books');
    await storage.clearBookCovers();
    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
  });

  it('migrates inline data:image/* covers into bookCovers once and is idempotent', async () => {
    const books = [
      { id: 'b1', coverUrl: TINY_WEBP_DATA_URL },
      { id: 'b2', coverUrl: 'https://covers.openlibrary.org/b/id/1-L.jpg' },
      { id: 'b3', coverUrl: 'idb-cover://b3' },
    ];
    await storage.putMany('books', books);

    const firstMigration = await service.migrateInlineBase64Covers();
    expect(firstMigration).toHaveLength(1);
    expect(firstMigration[0]).toEqual({ id: 'b1', coverUrl: 'idb-cover://b1' });

    const storedBlob = await storage.getBookCover('b1');
    expect(storedBlob).not.toBeNull();
    expect(storedBlob?.mimeType).toBe('image/webp');
    expect(storedBlob?.sizeBytes).toBeGreaterThan(0);

    const persistedBook = await storage.get<{ id: string; coverUrl?: string }>('books', 'b1');
    expect(persistedBook?.coverUrl).toBe('idb-cover://b1');

    // Second run is a no-op
    const secondMigration = await service.migrateInlineBase64Covers();
    expect(secondMigration).toEqual([]);
  });

  it('lazily resolves idb-cover:// URLs to cached ObjectURLs and revokes on update/delete', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
    const idbUrl = await service.saveCoverBlob('book-lazy', blob);
    expect(idbUrl).toBe('idb-cover://book-lazy');
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);

    // Cached ObjectURL is reused without hitting IDB again
    const cachedUrl = await service.getObjectUrl('book-lazy');
    expect(cachedUrl).toBe('blob:mock-cover-1');
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);

    // Updating cover revokes previous ObjectURL
    const nextBlob = new Blob([new Uint8Array([4, 5, 6])], { type: 'image/png' });
    await service.saveCoverBlob('book-lazy', nextBlob);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-cover-1');
    expect(await service.getObjectUrl('book-lazy')).toBe('blob:mock-cover-2');

    // Deleting cover revokes ObjectURL and removes IDB record
    await service.deleteCover('book-lazy');
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-cover-2');
    expect(await storage.getBookCover('book-lazy')).toBeNull();
  });

  it('exports stored cover blob back to a base64 data URL for JSON backup parity', async () => {
    const putSpy = vi.spyOn(storage, 'putBookCover');
    await service.offloadDataUrl('book-export', TINY_WEBP_DATA_URL);
    const savedRecord = putSpy.mock.calls[0][0];
    vi.spyOn(storage, 'getBookCover').mockResolvedValue(savedRecord);

    const exported = await service.exportCoverAsDataUrl('book-export');
    expect(exported).toBe(TINY_WEBP_DATA_URL);
  });

  it('skips migration safely when IndexedDB is unavailable', async () => {
    vi.spyOn(storage, 'isUsingIndexedDb').mockResolvedValue(false);
    const migrated = await service.migrateInlineBase64Covers([
      { id: 'b-ls', coverUrl: TINY_WEBP_DATA_URL },
    ]);
    expect(migrated).toEqual([]);
  });
});
