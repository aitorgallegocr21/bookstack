import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PortabilityWorkerRequest,
  PortabilityWorkerResponse,
} from '../models/portability-worker.model';
import { BackupCryptoError } from '../utils/backup-crypto.utils';
import { ZipArchiveError } from '../utils/zip-archive.utils';
import { PortabilityWorkerService } from './portability-worker.service';

class MockWorker {
  static instances: MockWorker[] = [];
  static nextHandler:
    | ((
        request: PortabilityWorkerRequest,
        transfer: Transferable[] | undefined,
        worker: MockWorker
      ) => void)
    | null = null;

  onmessage: ((event: MessageEvent<PortabilityWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: (() => void) | null = null;
  terminated = false;
  postedMessages: Array<{ data: PortabilityWorkerRequest; transfer?: Transferable[] }> = [];

  constructor(_url: string | URL, _options?: WorkerOptions) {
    MockWorker.instances.push(this);
  }

  postMessage(data: PortabilityWorkerRequest, transfer?: Transferable[]): void {
    this.postedMessages.push({ data, transfer });
    if (MockWorker.nextHandler) {
      MockWorker.nextHandler(data, transfer, this);
    }
  }

  emitMessage(response: PortabilityWorkerResponse): void {
    this.onmessage?.({ data: response } as MessageEvent<PortabilityWorkerResponse>);
  }

  terminate(): void {
    this.terminated = true;
  }
}

describe('PortabilityWorkerService', () => {
  const originalWorker = globalThis.Worker;

  beforeEach(() => {
    MockWorker.instances = [];
    MockWorker.nextHandler = null;
    TestBed.configureTestingModule({
      providers: [PortabilityWorkerService],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalWorker === undefined) {
      delete (globalThis as { Worker?: typeof Worker }).Worker;
    } else {
      globalThis.Worker = originalWorker;
    }
    TestBed.resetTestingModule();
  });

  it('falls back to main-thread execution when Worker is unavailable', async () => {
    delete (globalThis as { Worker?: typeof Worker }).Worker;
    const service = TestBed.inject(PortabilityWorkerService);

    const zipBytes = await service.createZip([{ path: 'hello.txt', data: 'world' }]);
    const entries = await service.readZip(zipBytes);
    expect(new TextDecoder().decode(entries.get('hello.txt'))).toBe('world');

    const envelope = await service.encryptBackup('{"ok":true}', 'StrongPass1!', 'json');
    const decrypted = await service.decryptBackup(envelope, 'StrongPass1!');
    expect(decrypted.payloadType).toBe('json');
    expect(decrypted.text).toBe('{"ok":true}');
  });

  it('falls back to main-thread execution when Worker constructor throws', async () => {
    globalThis.Worker = class ThrowingWorker {
      constructor() {
        throw new Error('Worker blocked by CSP');
      }
    } as unknown as typeof Worker;

    const service = TestBed.inject(PortabilityWorkerService);
    const zipBytes = await service.createZip([{ path: 'csp.txt', data: 'safe' }]);
    const entries = await service.readZip(zipBytes);

    expect(new TextDecoder().decode(entries.get('csp.txt'))).toBe('safe');
  });

  it('dispatches ZIP and crypto operations to Worker with Transferable ArrayBuffers', async () => {
    globalThis.Worker = MockWorker as unknown as typeof Worker;
    const service = TestBed.inject(PortabilityWorkerService);

    const samplePayload = new Uint8Array([10, 20, 30, 40]);
    const expectedZip = new Uint8Array([80, 75, 5, 6]);

    MockWorker.nextHandler = (request, transfer, worker) => {
      if (request.action === 'createZip') {
        expect(transfer).toHaveLength(1);
        expect(transfer?.[0]).toBe(samplePayload.buffer);
        worker.emitMessage({
          id: request.id,
          ok: true,
          action: 'createZip',
          result: expectedZip,
        });
        return;
      }

      if (request.action === 'readZip') {
        expect(transfer).toHaveLength(1);
        worker.emitMessage({
          id: request.id,
          ok: true,
          action: 'readZip',
          result: [['data.bin', new Uint8Array([1, 2, 3])]],
        });
        return;
      }

      if (request.action === 'encryptBackup') {
        worker.emitMessage({
          id: request.id,
          ok: true,
          action: 'encryptBackup',
          result: {
            format: 'bookstack-encrypted-backup',
            version: 2,
            payloadType: request.payloadType,
            kdf: 'PBKDF2-SHA256',
            iterations: 600_000,
            cipher: 'AES-GCM-256',
            salt: 'c2FsdA==',
            iv: 'aXY=',
            ciphertext: 'Y2lwaGVy',
            exportedAt: '2026-01-01T00:00:00.000Z',
          },
        });
        return;
      }

      if (request.action === 'decryptBackup') {
        worker.emitMessage({
          id: request.id,
          ok: true,
          action: 'decryptBackup',
          result: {
            payloadType: 'json',
            bytes: new Uint8Array([123, 125]),
            text: '{}',
          },
        });
      }
    };

    const zipResult = await service.createZip([{ path: 'data.bin', data: samplePayload }]);
    expect(zipResult).toEqual(expectedZip);

    const unpacked = await service.readZip(new Uint8Array([1, 2, 3, 4]));
    expect(unpacked.get('data.bin')).toEqual(new Uint8Array([1, 2, 3]));

    const envelope = await service.encryptBackup('{"hello":1}', 'Passw0rd!', 'json');
    expect(envelope.version).toBe(2);

    const decrypted = await service.decryptBackup(envelope, 'Passw0rd!');
    expect(decrypted.text).toBe('{}');

    expect(MockWorker.instances).toHaveLength(1);
    expect(MockWorker.instances[0].postedMessages).toHaveLength(4);
  });

  it('reconstructs BackupCryptoError and ZipArchiveError codes from worker failures', async () => {
    globalThis.Worker = MockWorker as unknown as typeof Worker;
    const service = TestBed.inject(PortabilityWorkerService);

    MockWorker.nextHandler = (request, _transfer, worker) => {
      if (request.action === 'decryptBackup') {
        worker.emitMessage({
          id: request.id,
          ok: false,
          error: {
            name: 'BackupCryptoError',
            code: 'INVALID_PASSWORD_OR_CORRUPTED',
            message: 'Invalid password or corrupted encrypted backup.',
          },
        });
        return;
      }

      worker.emitMessage({
        id: request.id,
        ok: false,
        error: {
          name: 'ZipArchiveError',
          code: 'PATH_TRAVERSAL',
          message: 'Path traversal is forbidden.',
        },
      });
    };

    await expect(
      service.decryptBackup(
        {
          format: 'bookstack-encrypted-backup',
          version: 2,
          payloadType: 'json',
          kdf: 'PBKDF2-SHA256',
          iterations: 600_000,
          cipher: 'AES-GCM-256',
          salt: 'c2FsdA==',
          iv: 'aXY=',
          ciphertext: 'Y2lwaGVy',
          exportedAt: '2026-01-01T00:00:00.000Z',
        },
        'WrongPass1!'
      )
    ).rejects.toSatisfy(
      (err) => err instanceof BackupCryptoError && err.code === 'INVALID_PASSWORD_OR_CORRUPTED'
    );

    await expect(service.readZip(new Uint8Array([1, 2]))).rejects.toSatisfy(
      (err) => err instanceof ZipArchiveError && err.code === 'PATH_TRAVERSAL'
    );
  });

  it('terminates the worker after idle timeout and on service destruction', async () => {
    vi.useFakeTimers();
    globalThis.Worker = MockWorker as unknown as typeof Worker;
    const service = TestBed.inject(PortabilityWorkerService);

    MockWorker.nextHandler = (request, _transfer, worker) => {
      worker.emitMessage({
        id: request.id,
        ok: true,
        action: 'createZip',
        result: new Uint8Array([1]),
      });
    };

    await service.createZip([{ path: 'a.txt', data: 'a' }]);
    const firstWorker = MockWorker.instances[0];
    expect(firstWorker.terminated).toBe(false);

    vi.advanceTimersByTime(60_000);
    expect(firstWorker.terminated).toBe(true);

    await service.createZip([{ path: 'b.txt', data: 'b' }]);
    const secondWorker = MockWorker.instances[1];
    expect(secondWorker).toBeDefined();
    expect(secondWorker.terminated).toBe(false);

    TestBed.resetTestingModule();
    expect(secondWorker.terminated).toBe(true);
  });
});
