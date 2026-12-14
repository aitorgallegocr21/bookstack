export function isQuotaExceededError(error: unknown): boolean {
  return (
    error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22)
  );
}

export function getJsonItem<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (error) {
    console.warn(`[StorageAdapter] Failed to read key "${key}" from localStorage:`, error);
    return null;
  }
}

export function setJsonItem<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error: unknown) {
    if (isQuotaExceededError(error)) {
      console.error(`[StorageAdapter] Storage quota exceeded while persisting "${key}".`, error);
    } else {
      console.error(`[StorageAdapter] Unexpected error while persisting "${key}":`, error);
    }
    return false;
  }
}

export function removeStorageKey(key: string, contextLabel: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`[StorageAdapter] Failed to ${contextLabel}:`, error);
  }
}

export function getFromLocalStorageStore<T>(storeName: string, key: string): T | null {
  return getJsonItem<T>(`${storeName}_${key}`);
}

export function getAllFromLocalStorageStore<T>(storeName: string): T[] {
  try {
    const prefix = `${storeName}_`;
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(prefix));
    const items: T[] = [];

    for (const k of keys) {
      const parsed = getJsonItem<T>(k);
      if (parsed !== null) {
        items.push(parsed);
      }
    }

    return items;
  } catch {
    return [];
  }
}

export function setToLocalStorageStore<T extends { id: string }>(
  storeName: string,
  value: T
): boolean {
  return setJsonItem(`${storeName}_${value.id}`, value);
}

export function putManyInLocalStorageStore<T extends { id: string }>(
  storeName: string,
  items: T[]
): boolean {
  for (const item of items) {
    if (!setToLocalStorageStore(storeName, item)) {
      return false;
    }
  }
  return true;
}

export function removeFromLocalStorageStore(storeName: string, key: string): void {
  try {
    localStorage.removeItem(`${storeName}_${key}`);
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}

export function clearLocalStorageStore(storeName: string): void {
  try {
    const prefix = `${storeName}_`;
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(prefix));
    for (const k of keys) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage clear errors in restricted environments
  }
}

export function hasLocalStorageStoreKeys(storeName: string): boolean {
  try {
    const prefix = `${storeName}_`;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function replaceInLocalStorageStore<T extends { id: string }>(
  storeName: string,
  items: T[]
): boolean {
  clearLocalStorageStore(storeName);
  return putManyInLocalStorageStore(storeName, items);
}
