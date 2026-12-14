import { DestroyRef, Injectable, inject } from '@angular/core';
import {
  EncryptedBackupEnvelope,
  EncryptedBackupPayloadType,
} from '../models/data-portability.model';
import {
  collectTransferableBuffers,
  PortabilityWorkerErrorResponse,
  PortabilityWorkerRequest,
  PortabilityWorkerResponse,
  PortabilityWorkerSuccessResponse,
} from '../models/portability-worker.model';
import {
  BackupCryptoError,
  BackupCryptoErrorCode,
  decryptBackupPayload,
  encryptBackupPayload,
} from '../utils/backup-crypto.utils';
import {
  createZipArchive,
  readZipArchive,
  ZipArchiveError,
  ZipArchiveErrorCode,
  ZipEntryInput,
} from '../utils/zip-archive.utils';

const WORKER_IDLE_TIMEOUT_MS = 60_000;

interface PendingWorkerRequest {
  resolve: (response: PortabilityWorkerSuccessResponse) => void;
  reject: (reason: unknown) => void;
}

/**
 * Offloads CPU-intensive ZIP and PBKDF2/AES-GCM operations to a dedicated Web Worker
 * with transparent main-thread fallback when Workers are unavailable.
 */
@Injectable({ providedIn: 'root' })
export class PortabilityWorkerService {
  private readonly destroyRef = inject(DestroyRef);

  private worker: Worker | null = null;
  private workerDisabled = false;
  private nextRequestId = 1;
  private readonly pending = new Map<number, PendingWorkerRequest>();
  private idleTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.terminateWorker();
    });
  }

  /**
   * Creates a PKZIP archive off the main thread when Web Workers are available.
   */
  async createZip(entries: readonly ZipEntryInput[]): Promise<Uint8Array> {
    const worker = this.getOrCreateWorker();
    if (!worker) {
      return createZipArchive(entries);
    }

    const transfer = collectTransferableBuffers(entries.map((entry) => entry.data));
    const response = await this.dispatch(
      worker,
      {
        id: this.nextRequestId++,
        action: 'createZip',
        entries,
      },
      transfer
    );
    if (response.action !== 'createZip') {
      throw new Error(`Unexpected worker response action: ${response.action}`);
    }
    return response.result;
  }

  /**
   * Unpacks a PKZIP archive off the main thread when Web Workers are available.
   */
  async readZip(zipBytes: Uint8Array): Promise<Map<string, Uint8Array>> {
    const worker = this.getOrCreateWorker();
    if (!worker) {
      return readZipArchive(zipBytes);
    }

    const transfer = collectTransferableBuffers([zipBytes]);
    const response = await this.dispatch(
      worker,
      {
        id: this.nextRequestId++,
        action: 'readZip',
        zipBytes,
      },
      transfer
    );
    if (response.action !== 'readZip') {
      throw new Error(`Unexpected worker response action: ${response.action}`);
    }
    return new Map(response.result);
  }

  /**
   * Encrypts a backup payload off the main thread when Web Workers are available.
   */
  async encryptBackup(
    plaintext: string | Uint8Array,
    password: string,
    payloadType: EncryptedBackupPayloadType
  ): Promise<EncryptedBackupEnvelope> {
    const worker = this.getOrCreateWorker();
    if (!worker) {
      return encryptBackupPayload(plaintext, password, payloadType);
    }

    const transfer = collectTransferableBuffers([plaintext]);
    const response = await this.dispatch(
      worker,
      {
        id: this.nextRequestId++,
        action: 'encryptBackup',
        plaintext,
        password,
        payloadType,
      },
      transfer
    );
    if (response.action !== 'encryptBackup') {
      throw new Error(`Unexpected worker response action: ${response.action}`);
    }
    return response.result;
  }

  /**
   * Decrypts an encrypted backup envelope off the main thread when Web Workers are available.
   */
  async decryptBackup(
    envelope: EncryptedBackupEnvelope,
    password: string
  ): Promise<{ payloadType: EncryptedBackupPayloadType; bytes: Uint8Array; text: string | null }> {
    const worker = this.getOrCreateWorker();
    if (!worker) {
      return decryptBackupPayload(envelope, password);
    }

    const response = await this.dispatch(
      worker,
      {
        id: this.nextRequestId++,
        action: 'decryptBackup',
        envelope,
        password,
      },
      []
    );
    if (response.action !== 'decryptBackup') {
      throw new Error(`Unexpected worker response action: ${response.action}`);
    }
    return response.result;
  }

  /**
   * Immediately terminates the active worker (if any) and clears pending timers.
   */
  terminateWorker(): void {
    this.clearIdleTimer();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.pending.size > 0) {
      const error = new Error('Portability worker was terminated before completing the operation.');
      for (const entry of this.pending.values()) {
        entry.reject(error);
      }
      this.pending.clear();
    }
  }

  private getOrCreateWorker(): Worker | null {
    if (this.worker) {
      return this.worker;
    }
    if (this.workerDisabled || typeof Worker === 'undefined') {
      return null;
    }

    try {
      const worker = new Worker(new URL('../workers/portability.worker', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<PortabilityWorkerResponse>) => {
        this.handleWorkerMessage(event.data);
      };
      worker.onerror = (event: ErrorEvent) => {
        const message = event.message || 'Portability worker encountered an unexpected error.';
        this.handleWorkerFailure(new Error(message));
      };
      worker.onmessageerror = () => {
        this.handleWorkerFailure(new Error('Portability worker failed to deserialize a message.'));
      };
      this.worker = worker;
      return worker;
    } catch {
      this.workerDisabled = true;
      return null;
    }
  }

  private dispatch(
    worker: Worker,
    request: PortabilityWorkerRequest,
    transfer: Transferable[]
  ): Promise<PortabilityWorkerSuccessResponse> {
    this.clearIdleTimer();

    return new Promise<PortabilityWorkerSuccessResponse>((resolve, reject) => {
      this.pending.set(request.id, { resolve, reject });
      try {
        worker.postMessage(request, transfer);
      } catch (err) {
        this.pending.delete(request.id);
        this.scheduleIdleTermination();
        reject(err);
      }
    });
  }

  private handleWorkerMessage(message: PortabilityWorkerResponse): void {
    const pending = this.pending.get(message.id);
    if (!pending) {
      return;
    }
    this.pending.delete(message.id);
    this.scheduleIdleTermination();

    if (message.ok) {
      pending.resolve(message);
    } else {
      pending.reject(this.reconstructWorkerError(message));
    }
  }

  private handleWorkerFailure(error: Error): void {
    this.clearIdleTimer();
    const pendingEntries = Array.from(this.pending.values());
    this.pending.clear();

    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }

    for (const entry of pendingEntries) {
      entry.reject(error);
    }
  }

  private reconstructWorkerError(message: PortabilityWorkerErrorResponse): Error {
    const { name, message: text, code } = message.error;
    if (name === 'BackupCryptoError' && code) {
      return new BackupCryptoError(code as BackupCryptoErrorCode, text);
    }
    if (name === 'ZipArchiveError' && code) {
      return new ZipArchiveError(code as ZipArchiveErrorCode, text);
    }
    return new Error(text);
  }

  private scheduleIdleTermination(): void {
    if (this.pending.size > 0 || !this.worker) {
      return;
    }
    this.clearIdleTimer();
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      if (this.pending.size === 0) {
        this.terminateWorker();
      }
    }, WORKER_IDLE_TIMEOUT_MS);
  }

  private clearIdleTimer(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }
}
