import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';

/**
 * Passive browser connectivity tracker wrapping `navigator.onLine` and `window`
 * `online`/`offline` events. Distinct from manual `AppPreferencesService.offlineMode`.
 */
@Injectable({ providedIn: 'root' })
export class NetworkStatusService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly onlineSignal = signal<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  readonly isOnline = this.onlineSignal.asReadonly();
  readonly isOffline = computed<boolean>(() => !this.onlineSignal());

  constructor() {
    if (typeof window === 'undefined') {
      return;
    }

    if (typeof navigator !== 'undefined') {
      this.onlineSignal.set(navigator.onLine);
    }

    const handleOnline = (): void => {
      this.onlineSignal.set(true);
    };

    const handleOffline = (): void => {
      this.onlineSignal.set(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    });
  }
}
