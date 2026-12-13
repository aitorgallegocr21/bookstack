import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

export type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface FileSystemFileHandleLike {
  getFile(): Promise<File>;
}

interface LaunchParamsLike {
  readonly files?: readonly FileSystemFileHandleLike[];
}

interface LaunchQueueLike {
  setConsumer(consumer: (launchParams: LaunchParamsLike) => void | Promise<void>): void;
}

const SUPPORTED_LAUNCH_EBOOK_EXTENSIONS = ['.epub', '.cbz'] as const;

function isSupportedLaunchEbook(file: File): boolean {
  const normalizedName = file.name.trim().toLowerCase();
  return SUPPORTED_LAUNCH_EBOOK_EXTENSIONS.some((ext) => normalizedName.endsWith(ext));
}

function isBeforeInstallPromptEvent(event: Event): event is BeforeInstallPromptEvent {
  return (
    'prompt' in event &&
    typeof (event as Partial<BeforeInstallPromptEvent>).prompt === 'function' &&
    'userChoice' in event
  );
}

/**
 * Coordinates native PWA lifecycle events:
 * - Service Worker updates (`SwUpdate.versionUpdates` -> update-ready banner)
 * - In-app install prompt (`beforeinstallprompt` / `appinstalled`)
 * - OS file handler launches (`window.launchQueue` for `.epub` / `.cbz` files)
 */
@Injectable({
  providedIn: 'root',
})
export class PwaLifecycleService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly swUpdate = inject(SwUpdate, { optional: true });

  private deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

  readonly isUpdateAvailable = signal<boolean>(false);
  readonly isApplyingUpdate = signal<boolean>(false);
  readonly canInstall = signal<boolean>(false);
  readonly isInstalling = signal<boolean>(false);
  readonly pendingLaunchEbookFile = signal<File | null>(null);

  constructor() {
    this.initSwUpdateListener();
    this.initInstallPromptListeners();
    this.initLaunchQueueConsumer();
  }

  private initSwUpdateListener(): void {
    if (!this.swUpdate?.isEnabled) {
      return;
    }

    this.swUpdate.versionUpdates
      .pipe(
        filter((event): event is VersionReadyEvent => event.type === 'VERSION_READY'),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isUpdateAvailable.set(true);
      });
  }

  private initInstallPromptListeners(): void {
    const win = this.document.defaultView;
    if (!win) {
      return;
    }

    const onBeforeInstallPrompt = (event: Event): void => {
      if (!isBeforeInstallPromptEvent(event)) {
        return;
      }
      event.preventDefault();
      this.deferredInstallPrompt = event;
      this.canInstall.set(true);
    };

    const onAppInstalled = (): void => {
      this.deferredInstallPrompt = null;
      this.canInstall.set(false);
    };

    win.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    win.addEventListener('appinstalled', onAppInstalled);

    this.destroyRef.onDestroy(() => {
      win.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      win.removeEventListener('appinstalled', onAppInstalled);
    });
  }

  private initLaunchQueueConsumer(): void {
    const win = this.document.defaultView as (Window & { launchQueue?: LaunchQueueLike }) | null;
    if (!win?.launchQueue || typeof win.launchQueue.setConsumer !== 'function') {
      return;
    }

    win.launchQueue.setConsumer(async (launchParams: LaunchParamsLike) => {
      const handles = launchParams.files;
      if (!handles || handles.length === 0) {
        return;
      }

      for (const handle of handles) {
        try {
          const file = await handle.getFile();
          if (isSupportedLaunchEbook(file)) {
            this.pendingLaunchEbookFile.set(file);
            return;
          }
        } catch {
          // Ignore unreadable file handles and continue checking remaining handles
        }
      }
    });
  }

  async applyUpdate(): Promise<void> {
    if (!this.swUpdate?.isEnabled || this.isApplyingUpdate()) {
      return;
    }

    this.isApplyingUpdate.set(true);
    try {
      await this.swUpdate.activateUpdate();
      this.isUpdateAvailable.set(false);
      this.document.defaultView?.location.reload();
    } catch {
      this.isApplyingUpdate.set(false);
    }
  }

  dismissUpdate(): void {
    this.isUpdateAvailable.set(false);
  }

  async promptInstall(): Promise<PwaInstallOutcome> {
    const promptEvent = this.deferredInstallPrompt;
    if (!promptEvent || this.isInstalling()) {
      return 'unavailable';
    }

    this.isInstalling.set(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      this.deferredInstallPrompt = null;
      this.canInstall.set(false);
      return choice.outcome;
    } catch {
      return 'unavailable';
    } finally {
      this.isInstalling.set(false);
    }
  }

  consumePendingLaunchEbookFile(): File | null {
    const file = this.pendingLaunchEbookFile();
    if (file) {
      this.pendingLaunchEbookFile.set(null);
    }
    return file;
  }
}
