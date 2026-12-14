import { EncryptedBackupEnvelope, EncryptedBackupPayloadType } from './backup-crypto.model';
import { ZipEntryInput } from '../utils/zip-archive.utils';

export type PortabilityWorkerAction = 'createZip' | 'readZip' | 'encryptBackup' | 'decryptBackup';

export type PortabilityWorkerRequest =
  | {
      id: number;
      action: 'createZip';
      entries: readonly ZipEntryInput[];
    }
  | {
      id: number;
      action: 'readZip';
      zipBytes: Uint8Array;
    }
  | {
      id: number;
      action: 'encryptBackup';
      plaintext: string | Uint8Array;
      password: string;
      payloadType: EncryptedBackupPayloadType;
    }
  | {
      id: number;
      action: 'decryptBackup';
      envelope: EncryptedBackupEnvelope;
      password: string;
    };

export type PortabilityWorkerSuccessResponse =
  | {
      id: number;
      ok: true;
      action: 'createZip';
      result: Uint8Array;
    }
  | {
      id: number;
      ok: true;
      action: 'readZip';
      result: Array<[string, Uint8Array]>;
    }
  | {
      id: number;
      ok: true;
      action: 'encryptBackup';
      result: EncryptedBackupEnvelope;
    }
  | {
      id: number;
      ok: true;
      action: 'decryptBackup';
      result: {
        payloadType: EncryptedBackupPayloadType;
        bytes: Uint8Array;
        text: string | null;
      };
    };

export interface PortabilityWorkerErrorResponse {
  id: number;
  ok: false;
  error: {
    name: string;
    message: string;
    code?: string;
  };
}

export type PortabilityWorkerResponse =
  PortabilityWorkerSuccessResponse | PortabilityWorkerErrorResponse;

/**
 * Collects unique, non-empty standalone ArrayBuffers from Uint8Array values for zero-copy transfer.
 */
export function collectTransferableBuffers(values: readonly unknown[]): Transferable[] {
  const unique = new Set<ArrayBuffer>();
  for (const value of values) {
    if (
      value instanceof Uint8Array &&
      value.byteLength > 0 &&
      value.byteOffset === 0 &&
      value.byteLength === value.buffer.byteLength &&
      value.buffer instanceof ArrayBuffer
    ) {
      unique.add(value.buffer);
    }
  }
  return Array.from(unique);
}
