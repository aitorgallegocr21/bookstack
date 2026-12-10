export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

export function openBookstackDatabase(
  dbName: string,
  dbVersion: number,
  ebookFilesStoreName: string,
  onReset: () => void
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, dbVersion);

    request.onerror = () => {
      const error = request.error || new Error('Failed to open IndexedDB');
      console.error('[StorageAdapter] Failed to open IndexedDB:', error);
      reject(error);
    };

    request.onsuccess = () => {
      const db = request.result;

      db.onerror = (event) => {
        console.error('[StorageAdapter] Database error:', (event.target as IDBRequest).error);
      };

      db.onclose = onReset;

      db.onversionchange = () => {
        db.close();
        onReset();
      };

      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('books')) {
        db.createObjectStore('books', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('readingLogs')) {
        db.createObjectStore('readingLogs', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('seriesMetadata')) {
        db.createObjectStore('seriesMetadata', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(ebookFilesStoreName)) {
        db.createObjectStore(ebookFilesStoreName, { keyPath: 'bookId' });
      }
    };
  });
}

export function idbGet<T>(db: IDBDatabase, storeName: string, key: string): Promise<T | null> {
  return new Promise<T | null>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onsuccess = () => {
      resolve((request.result as T | undefined) ?? null);
    };
    request.onerror = () => {
      reject(request.error ?? new Error(`Failed to read key "${key}" from "${storeName}".`));
    };
  });
}

export function idbGetAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise<T[]>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve((request.result as T[] | undefined) ?? []);
    };
    request.onerror = () => {
      reject(request.error ?? new Error(`Failed to read all records from "${storeName}".`));
    };
  });
}

export function idbPutMany<T>(db: IDBDatabase, storeName: string, items: T[]): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    let settled = false;

    const handleFailure = (error: unknown) => {
      if (settled) {
        return;
      }
      settled = true;
      reject(error ?? new Error(`IndexedDB write failed on "${storeName}".`));
    };

    transaction.oncomplete = () => {
      if (settled) {
        return;
      }
      settled = true;
      resolve();
    };

    transaction.onerror = () => handleFailure(transaction.error);
    transaction.onabort = () => handleFailure(transaction.error);

    for (const item of items) {
      store.put(item);
    }
  });
}

export function idbDelete(db: IDBDatabase, storeName: string, key: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    let settled = false;

    const finalize = () => {
      if (settled) {
        return;
      }
      settled = true;
      resolve();
    };

    transaction.oncomplete = finalize;
    transaction.onerror = finalize;
    transaction.onabort = finalize;

    store.delete(key);
  });
}

export function idbClear(db: IDBDatabase, storeName: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    let settled = false;

    const finalize = () => {
      if (settled) {
        return;
      }
      settled = true;
      resolve();
    };

    transaction.oncomplete = finalize;
    transaction.onerror = finalize;
    transaction.onabort = finalize;

    store.clear();
  });
}

export function idbReplaceAll<T>(db: IDBDatabase, storeName: string, items: T[]): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    let settled = false;

    const handleFailure = (error: unknown) => {
      if (settled) {
        return;
      }
      settled = true;
      reject(error ?? new Error(`IndexedDB replace failed on "${storeName}".`));
    };

    transaction.oncomplete = () => {
      if (settled) {
        return;
      }
      settled = true;
      resolve();
    };

    transaction.onerror = () => handleFailure(transaction.error);
    transaction.onabort = () => handleFailure(transaction.error);

    store.clear();
    for (const item of items) {
      store.put(item);
    }
  });
}

export async function estimateBrowserStorageQuota(): Promise<{
  usageBytes: number | null;
  quotaBytes: number | null;
}> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
      return { usageBytes: null, quotaBytes: null };
    }

    const estimate = await navigator.storage.estimate();
    return {
      usageBytes: typeof estimate.usage === 'number' ? estimate.usage : null,
      quotaBytes: typeof estimate.quota === 'number' ? estimate.quota : null,
    };
  } catch {
    return { usageBytes: null, quotaBytes: null };
  }
}
