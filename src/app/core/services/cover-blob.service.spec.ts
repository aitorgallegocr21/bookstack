import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CoverBlobService,
  MAX_CONCURRENT_COVER_LOADS,
  MAX_OBJECT_URL_CACHE_ENTRIES,
} from './cover-blob.service';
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

  it('evicts least-recently-used ObjectURLs beyond MAX_OBJECT_URL_CACHE_ENTRIES and re-hydrates on demand', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
    vi.spyOn(storage, 'putBookCover').mockResolvedValue(true);
    const getCoverSpy = vi.spyOn(storage, 'getBookCover').mockImplementation(async (bookId) => ({
      bookId,
      blob,
      mimeType: 'image/webp',
      sizeBytes: blob.size,
      updatedAt: '2026-01-01T00:00:00.000Z',
    }));

    const sig1 = service.resolveCoverSignal('book-0', 'idb-cover://book-0');
    await service.getObjectUrl('book-0');

    for (let i = 1; i < MAX_OBJECT_URL_CACHE_ENTRIES; i += 1) {
      await service.saveCoverBlob(`book-${i}`, blob);
    }

    // Touch book-0 so book-1 becomes the least-recently-used entry
    await service.getObjectUrl('book-0');
    await service.saveCoverBlob(`book-${MAX_OBJECT_URL_CACHE_ENTRIES}`, blob);

    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-cover-2');
    expect(sig1()).toBe('blob:mock-cover-1');

    // Fill MAX_OBJECT_URL_CACHE_ENTRIES - 1 more entries without touching book-0 so book-0 becomes LRU and is evicted
    for (let i = 1; i < MAX_OBJECT_URL_CACHE_ENTRIES; i += 1) {
      await service.saveCoverBlob(`book-extra-${i}`, blob);
    }
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-cover-1');
    expect(sig1()).toBe('');

    // Re-hydrating book-0 fetches from IndexedDB again
    const callsBeforeRehydrate = getCoverSpy.mock.calls.length;
    const rehydratedUrl = await service.getObjectUrl('book-0');
    expect(rehydratedUrl).not.toBe('');
    expect(rehydratedUrl).not.toBe('blob:mock-cover-1');
    expect(getCoverSpy.mock.calls.length).toBe(callsBeforeRehydrate + 1);
    expect(sig1()).toBe(rehydratedUrl);
  });

  it('caps concurrent IndexedDB cover reads to MAX_CONCURRENT_COVER_LOADS', async () => {
    const blob = new Blob([new Uint8Array([7, 8, 9])], { type: 'image/webp' });
    let activeReads = 0;
    let maxConcurrentReads = 0;

    vi.spyOn(storage, 'getBookCover').mockImplementation(async (bookId) => {
      activeReads += 1;
      maxConcurrentReads = Math.max(maxConcurrentReads, activeReads);
      await new Promise<void>((resolve) => setTimeout(resolve, 10));
      activeReads -= 1;
      return {
        bookId,
        blob,
        mimeType: 'image/webp',
        sizeBytes: blob.size,
        updatedAt: '2026-01-01T00:00:00.000Z',
      };
    });

    const totalLoads = MAX_CONCURRENT_COVER_LOADS * 3;
    const results = await Promise.all(
      Array.from({ length: totalLoads }, (_, index) =>
        service.getObjectUrl(`concurrent-book-${index}`)
      )
    );

    expect(results.every((url) => url.startsWith('blob:mock-cover-'))).toBe(true);
    expect(maxConcurrentReads).toBeGreaterThan(1);
    expect(maxConcurrentReads).toBeLessThanOrEqual(MAX_CONCURRENT_COVER_LOADS);
  });

  it('never evicts actively retained covers beyond MAX_OBJECT_URL_CACHE_ENTRIES and trims on release', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
    vi.spyOn(storage, 'putBookCover').mockResolvedValue(true);

    const totalBooks = MAX_OBJECT_URL_CACHE_ENTRIES + 25;
    const signals = [];
    for (let i = 0; i < totalBooks; i += 1) {
      const bookId = `retained-book-${i}`;
      service.retainCover(bookId);
      signals.push(service.resolveCoverSignal(bookId, `idb-cover://${bookId}`));
      await service.saveCoverBlob(bookId, blob);
    }

    // All 275 retained covers remain intact with zero revocations
    expect(revokeObjectUrlSpy).not.toHaveBeenCalled();
    expect(signals.every((sig) => sig().startsWith('blob:mock-cover-'))).toBe(true);

    // Releasing 25 retained covers immediately trims unretained entries down to MAX_OBJECT_URL_CACHE_ENTRIES
    for (let i = 0; i < 25; i += 1) {
      service.releaseCover(`retained-book-${i}`);
    }
    expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(25);
    for (let i = 0; i < 25; i += 1) {
      expect(signals[i]()).toBe('');
    }
    for (let i = 25; i < totalBooks; i += 1) {
      expect(signals[i]()).toMatch(/^blob:mock-cover-/);
    }
  });

  it('drains queued IndexedDB cover reads in LIFO order so newly scrolled viewport items load first', async () => {
    const blob = new Blob([new Uint8Array([4, 5, 6])], { type: 'image/webp' });
    const startedOrder: string[] = [];
    const resolvers: Array<() => void> = [];

    vi.spyOn(storage, 'getBookCover').mockImplementation(
      (bookId) =>
        new Promise((resolve) => {
          startedOrder.push(bookId);
          resolvers.push(() =>
            resolve({
              bookId,
              blob,
              mimeType: 'image/webp',
              sizeBytes: blob.size,
              updatedAt: '2026-01-01T00:00:00.000Z',
            })
          );
        })
    );

    // Saturate all MAX_CONCURRENT_COVER_LOADS active slots
    const activePromises = Array.from({ length: MAX_CONCURRENT_COVER_LOADS }, (_, i) =>
      service.getObjectUrl(`active-${i}`)
    );
    // Queue 3 additional covers: queue-0 (oldest), queue-1, queue-2 (newest)
    const queuedPromises = [
      service.getObjectUrl('queue-0'),
      service.getObjectUrl('queue-1'),
      service.getObjectUrl('queue-2'),
    ];
    await new Promise<void>((r) => setTimeout(r, 0));

    // Finish one active slot -> LIFO must start 'queue-2' before 'queue-0'
    resolvers.shift()?.();
    await new Promise<void>((r) => setTimeout(r, 0));

    expect(startedOrder[MAX_CONCURRENT_COVER_LOADS]).toBe('queue-2');

    // Drain remaining resolvers cleanly
    while (resolvers.length > 0) {
      resolvers.shift()?.();
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    await Promise.all([...activePromises, ...queuedPromises]);
  });
});
