import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TabSyncEvent, TabSyncService } from './tab-sync.service';

class MockBroadcastChannel {
  static instances: MockBroadcastChannel[] = [];

  readonly name: string;
  private readonly listeners = new Set<(event: MessageEvent<unknown>) => void>();
  closed = false;

  constructor(name: string) {
    this.name = name;
    MockBroadcastChannel.instances.push(this);
  }

  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    if (type === 'message' && typeof listener === 'function') {
      this.listeners.add(listener as (event: MessageEvent<unknown>) => void);
    }
  }

  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    if (type === 'message' && typeof listener === 'function') {
      this.listeners.delete(listener as (event: MessageEvent<unknown>) => void);
    }
  }

  postMessage(data: unknown): void {
    for (const instance of MockBroadcastChannel.instances) {
      if (instance.name === this.name && !instance.closed) {
        const event = { data } as MessageEvent<unknown>;
        for (const listener of instance.listeners) {
          listener(event);
        }
      }
    }
  }

  close(): void {
    this.closed = true;
    this.listeners.clear();
  }
}

describe('TabSyncService', () => {
  const originalBroadcastChannel = globalThis.BroadcastChannel;

  beforeEach(() => {
    vi.useFakeTimers();
    MockBroadcastChannel.instances = [];
    vi.stubGlobal('BroadcastChannel', MockBroadcastChannel);
    TestBed.configureTestingModule({
      providers: [TabSyncService],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    if (originalBroadcastChannel) {
      vi.stubGlobal('BroadcastChannel', originalBroadcastChannel);
    } else {
      vi.unstubAllGlobals();
    }
  });

  it('publishes typed events and filters out self-echoed messages', () => {
    const service = TestBed.inject(TabSyncService);
    const handler = vi.fn();
    service.onRemoteChange('books', handler);

    service.notify('books');
    vi.advanceTimersByTime(150);

    expect(handler).not.toHaveBeenCalled();

    const remoteChannel = new MockBroadcastChannel('bookstack-sync');
    const remoteEvent: TabSyncEvent = {
      sourceTabId: 'remote-tab-1',
      scope: 'books',
      timestamp: Date.now(),
    };
    remoteChannel.postMessage(remoteEvent);
    vi.advanceTimersByTime(100);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(remoteEvent);
  });

  it('coalesces burst events within the 100ms debounce window', () => {
    const service = TestBed.inject(TabSyncService);
    const handler = vi.fn();
    service.onRemoteChange(['books', 'factoryReset'], handler);

    const remoteChannel = new MockBroadcastChannel('bookstack-sync');
    remoteChannel.postMessage({ sourceTabId: 'tab-b', scope: 'books', timestamp: 1 });
    vi.advanceTimersByTime(50);
    remoteChannel.postMessage({ sourceTabId: 'tab-b', scope: 'books', timestamp: 2 });
    vi.advanceTimersByTime(50);
    remoteChannel.postMessage({ sourceTabId: 'tab-b', scope: 'factoryReset', timestamp: 3 });

    expect(handler).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({
      sourceTabId: 'tab-b',
      scope: 'factoryReset',
      timestamp: 3,
    });
  });

  it('ignores malformed payloads and safely no-ops when BroadcastChannel is unavailable', () => {
    const service = TestBed.inject(TabSyncService);
    const handler = vi.fn();
    service.onRemoteChange('preferences', handler);

    const remoteChannel = new MockBroadcastChannel('bookstack-sync');
    remoteChannel.postMessage(null);
    remoteChannel.postMessage(['not', 'an', 'object']);
    remoteChannel.postMessage({ sourceTabId: '   ', scope: 'preferences', timestamp: 1 });
    remoteChannel.postMessage({
      sourceTabId: 'x'.repeat(129),
      scope: 'preferences',
      timestamp: 1,
    });
    remoteChannel.postMessage({ sourceTabId: 'tab-b', scope: 'unknown', timestamp: 1 });
    remoteChannel.postMessage({ sourceTabId: 'tab-b', scope: 'preferences', timestamp: 0 });
    remoteChannel.postMessage({
      sourceTabId: 'tab-b',
      scope: 'preferences',
      timestamp: Number.NaN,
    });
    vi.advanceTimersByTime(150);
    expect(handler).not.toHaveBeenCalled();

    TestBed.resetTestingModule();
    vi.stubGlobal('BroadcastChannel', undefined);
    TestBed.configureTestingModule({ providers: [TabSyncService] });
    const unsupportedService = TestBed.inject(TabSyncService);
    expect(() => unsupportedService.notify('books')).not.toThrow();
  });

  it('closes BroadcastChannel on destroy', () => {
    TestBed.inject(TabSyncService);
    expect(MockBroadcastChannel.instances.length).toBe(1);
    expect(MockBroadcastChannel.instances[0].closed).toBe(false);

    TestBed.resetTestingModule();
    expect(MockBroadcastChannel.instances[0].closed).toBe(true);
  });
});
