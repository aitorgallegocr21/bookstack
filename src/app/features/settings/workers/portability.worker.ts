/// <reference lib="webworker" />

import {
  collectTransferableBuffers,
  PortabilityWorkerErrorResponse,
  PortabilityWorkerRequest,
  PortabilityWorkerSuccessResponse,
} from '../models/portability-worker.model';
import {
  BackupCryptoError,
  decryptBackupPayload,
  encryptBackupPayload,
} from '../utils/backup-crypto.utils';
import { createZipArchive, readZipArchive, ZipArchiveError } from '../utils/zip-archive.utils';

function serializeWorkerError(id: number, err: unknown): PortabilityWorkerErrorResponse {
  if (err instanceof BackupCryptoError) {
    return {
      id,
      ok: false,
      error: {
        name: err.name,
        message: err.message,
        code: err.code,
      },
    };
  }

  if (err instanceof ZipArchiveError) {
    return {
      id,
      ok: false,
      error: {
        name: err.name,
        message: err.message,
        code: err.code,
      },
    };
  }

  if (err instanceof Error) {
    return {
      id,
      ok: false,
      error: {
        name: err.name,
        message: err.message,
      },
    };
  }

  return {
    id,
    ok: false,
    error: {
      name: 'Error',
      message: String(err),
    },
  };
}

async function handleRequest(
  request: PortabilityWorkerRequest
): Promise<{ response: PortabilityWorkerSuccessResponse; transfer: Transferable[] }> {
  switch (request.action) {
    case 'createZip': {
      const result = createZipArchive(request.entries);
      return {
        response: { id: request.id, ok: true, action: 'createZip', result },
        transfer: collectTransferableBuffers([result]),
      };
    }
    case 'readZip': {
      const entriesMap = await readZipArchive(request.zipBytes);
      const result = Array.from(entriesMap.entries());
      return {
        response: { id: request.id, ok: true, action: 'readZip', result },
        transfer: collectTransferableBuffers(result.map(([, bytes]) => bytes)),
      };
    }
    case 'encryptBackup': {
      const result = await encryptBackupPayload(
        request.plaintext,
        request.password,
        request.payloadType
      );
      return {
        response: { id: request.id, ok: true, action: 'encryptBackup', result },
        transfer: [],
      };
    }
    case 'decryptBackup': {
      const result = await decryptBackupPayload(request.envelope, request.password);
      return {
        response: { id: request.id, ok: true, action: 'decryptBackup', result },
        transfer: collectTransferableBuffers([result.bytes]),
      };
    }
  }
}

addEventListener('message', async ({ data }: MessageEvent<PortabilityWorkerRequest>) => {
  try {
    const { response, transfer } = await handleRequest(data);
    postMessage(response, transfer);
  } catch (err) {
    postMessage(serializeWorkerError(data.id, err));
  }
});
