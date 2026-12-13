import { DOCUMENT, DestroyRef, Injectable, effect, inject, signal } from '@angular/core';
import { StorageAdapterService } from './storage-adapter.service';

export interface CreateBookPrefill {
  seriesName?: string;
  seriesVolumeNumber?: number;
  openEbookImport?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class UiStateService {
  private readonly storage = inject(StorageAdapterService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly STORAGE_KEY = 'bookstack_sidebar_collapsed';
  private scrollLockCount = 0;
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

  // Expanded by default on desktop/tablet unless a saved preference exists
  readonly isSidebarCollapsed = signal<boolean>(this.getInitialValue());
  readonly isCreateModalOpen = signal<boolean>(false);
  readonly createModalPrefill = signal<CreateBookPrefill | null>(null);
  readonly toastMessage = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (typeof this.storage.setItem === 'function') {
        this.storage.setItem(this.STORAGE_KEY, this.isSidebarCollapsed());
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.toastTimeoutId !== null) {
        clearTimeout(this.toastTimeoutId);
        this.toastTimeoutId = null;
      }
    });
  }

  private getInitialValue(): boolean {
    if (typeof this.storage.getItem !== 'function') {
      return false;
    }
    const stored = this.storage.getItem<unknown>(this.STORAGE_KEY);
    return typeof stored === 'boolean' ? stored : false;
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed.update((val) => !val);
  }

  resetSidebarPreference(): void {
    this.isSidebarCollapsed.set(false);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(this.STORAGE_KEY);
      } catch {
        // Ignore storage access errors
      }
    }
  }

  openCreateModal(prefill?: CreateBookPrefill): void {
    this.createModalPrefill.set(prefill ?? null);
    this.isCreateModalOpen.set(true);
  }

  closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
    this.createModalPrefill.set(null);
  }

  acquireScrollLock(): void {
    this.scrollLockCount += 1;
    if (this.scrollLockCount === 1) {
      this.document.body?.classList.add('overflow-hidden');
    }
  }

  releaseScrollLock(): void {
    if (this.scrollLockCount > 0) {
      this.scrollLockCount -= 1;
    }
    if (this.scrollLockCount === 0) {
      this.document.body?.classList.remove('overflow-hidden');
    }
  }

  showToast(message: string, durationMs = 4000): void {
    if (this.toastTimeoutId !== null) {
      clearTimeout(this.toastTimeoutId);
      this.toastTimeoutId = null;
    }
    this.toastMessage.set(message);
    if (durationMs > 0) {
      this.toastTimeoutId = setTimeout(() => {
        this.toastMessage.set(null);
        this.toastTimeoutId = null;
      }, durationMs);
    }
  }

  dismissToast(): void {
    if (this.toastTimeoutId !== null) {
      clearTimeout(this.toastTimeoutId);
      this.toastTimeoutId = null;
    }
    this.toastMessage.set(null);
  }
}
