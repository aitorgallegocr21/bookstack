import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PwaLifecycleService } from './pwa-lifecycle.service';

interface MockLaunchQueue {
  setConsumer: ReturnType<typeof vi.fn>;
}

describe('PwaLifecycleService', () => {
  let versionUpdates$: Subject<VersionEvent>;
  let mockSwUpdate: {
    isEnabled: boolean;
    versionUpdates: Subject<VersionEvent>;
    activateUpdate: ReturnType<typeof vi.fn>;
  };

  function createService(options?: {
    swEnabled?: boolean;
    omitSwUpdate?: boolean;
    withLaunchQueue?: boolean;
  }): {
    service: PwaLifecycleService;
    doc: Document;
    launchQueue?: MockLaunchQueue;
  } {
    versionUpdates$ = new Subject<VersionEvent>();
    mockSwUpdate = {
      isEnabled: options?.swEnabled ?? true,
      versionUpdates: versionUpdates$,
      activateUpdate: vi.fn().mockResolvedValue(true),
    };

    const launchQueue: MockLaunchQueue | undefined = options?.withLaunchQueue
      ? { setConsumer: vi.fn() }
      : undefined;

    if (launchQueue) {
      Object.defineProperty(window, 'launchQueue', {
        configurable: true,
        writable: true,
        value: launchQueue,
      });
    }

    TestBed.configureTestingModule({
      providers: [
        PwaLifecycleService,
        ...(options?.omitSwUpdate ? [] : [{ provide: SwUpdate, useValue: mockSwUpdate }]),
      ],
    });

    const service = TestBed.inject(PwaLifecycleService);
    const doc = TestBed.inject(DOCUMENT);
    return { service, doc, launchQueue };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    if ('launchQueue' in window) {
      delete (window as unknown as Record<string, unknown>)['launchQueue'];
    }
  });

  it('tracks VERSION_READY updates and activates/reloads on applyUpdate()', async () => {
    const { service } = createService({ swEnabled: true });
    expect(service.isUpdateAvailable()).toBe(false);

    versionUpdates$.next({
      type: 'VERSION_DETECTED',
      version: { hash: 'v2' },
    } as VersionEvent);
    expect(service.isUpdateAvailable()).toBe(false);

    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'v1' },
      latestVersion: { hash: 'v2' },
    } as VersionEvent);
    expect(service.isUpdateAvailable()).toBe(true);

    const reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, reload: reloadSpy },
    });

    await service.applyUpdate();
    expect(mockSwUpdate.activateUpdate).toHaveBeenCalledTimes(1);
    expect(service.isUpdateAvailable()).toBe(false);
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });

  it('allows dismissing an available update without activating', () => {
    const { service } = createService({ swEnabled: true });
    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'v1' },
      latestVersion: { hash: 'v2' },
    } as VersionEvent);
    expect(service.isUpdateAvailable()).toBe(true);

    service.dismissUpdate();
    expect(service.isUpdateAvailable()).toBe(false);
    expect(mockSwUpdate.activateUpdate).not.toHaveBeenCalled();
  });

  it('handles disabled or absent SwUpdate gracefully', () => {
    const disabled = createService({ swEnabled: false });
    expect(disabled.service.isUpdateAvailable()).toBe(false);

    TestBed.resetTestingModule();
    const omitted = createService({ omitSwUpdate: true });
    expect(omitted.service.isUpdateAvailable()).toBe(false);
  });

  it('captures beforeinstallprompt, exposes canInstall, and resolves promptInstall()', async () => {
    const { service } = createService();
    expect(service.canInstall()).toBe(false);
    expect(await service.promptInstall()).toBe('unavailable');

    const promptEvent = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: ReturnType<typeof vi.fn>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    promptEvent.prompt = vi.fn().mockResolvedValue(undefined);
    promptEvent.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });

    window.dispatchEvent(promptEvent);

    expect(promptEvent.defaultPrevented).toBe(true);
    expect(service.canInstall()).toBe(true);

    const outcome = await service.promptInstall();
    expect(promptEvent.prompt).toHaveBeenCalledTimes(1);
    expect(outcome).toBe('accepted');
    expect(service.canInstall()).toBe(false);
  });

  it('clears canInstall when appinstalled fires', () => {
    const { service } = createService();

    const promptEvent = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: ReturnType<typeof vi.fn>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    promptEvent.prompt = vi.fn().mockResolvedValue(undefined);
    promptEvent.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });

    window.dispatchEvent(promptEvent);
    expect(service.canInstall()).toBe(true);

    window.dispatchEvent(new Event('appinstalled'));
    expect(service.canInstall()).toBe(false);
  });

  it('consumes .epub/.cbz files from window.launchQueue and ignores unsupported types', async () => {
    const { service, launchQueue } = createService({ withLaunchQueue: true });
    expect(launchQueue?.setConsumer).toHaveBeenCalledTimes(1);

    const consumer = launchQueue?.setConsumer.mock.calls[0]?.[0] as (params: {
      files: Array<{ getFile: () => Promise<File> }>;
    }) => Promise<void>;

    const pdfFile = new File(['%PDF'], 'notes.pdf', { type: 'application/pdf' });
    await consumer({ files: [{ getFile: async () => pdfFile }] });
    expect(service.pendingLaunchEbookFile()).toBeNull();

    const epubFile = new File(['PK'], 'mistborn.epub', { type: 'application/epub+zip' });
    await consumer({ files: [{ getFile: async () => epubFile }] });
    expect(service.pendingLaunchEbookFile()).toBe(epubFile);

    const consumed = service.consumePendingLaunchEbookFile();
    expect(consumed).toBe(epubFile);
    expect(service.pendingLaunchEbookFile()).toBeNull();
  });
});
