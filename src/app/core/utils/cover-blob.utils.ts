export const IDB_COVER_PREFIX = 'idb-cover://';

export function isIdbCoverUrl(url?: string | null): boolean {
  return Boolean(url && url.trim().startsWith(IDB_COVER_PREFIX));
}

export function extractIdbCoverBookId(url?: string | null): string | null {
  if (!url) {
    return null;
  }
  const trimmed = url.trim();
  if (!trimmed.startsWith(IDB_COVER_PREFIX)) {
    return null;
  }
  const bookId = trimmed.slice(IDB_COVER_PREFIX.length).trim();
  return bookId || null;
}

export function buildIdbCoverUrl(bookId: string): string {
  return `${IDB_COVER_PREFIX}${bookId}`;
}

export function dataUrlToCoverBlob(dataUrl: string): { blob: Blob; mimeType: string } | null {
  const match = /^data:(image\/(?:webp|jpeg|jpg|png|gif|avif));base64,([a-z0-9+/=\s]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) {
    return null;
  }

  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const base64 = match[2].replace(/\s+/g, '');

  try {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return {
      blob: new Blob([bytes], { type: mimeType }),
      mimeType,
    };
  } catch {
    return null;
  }
}

export async function readCoverBlobBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        reject(new Error('Failed to read cover blob bytes.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read cover blob bytes.'));
    reader.readAsArrayBuffer(blob);
  });
}

export async function coverBlobToDataUrl(blob: Blob, mimeType?: string): Promise<string> {
  const resolvedMime = (mimeType || blob.type || 'image/webp').toLowerCase();
  const bytes = await readCoverBlobBytes(blob);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return `data:${resolvedMime};base64,${btoa(binary)}`;
}

export function mimeTypeToCoverExtension(mimeType: string): string {
  const normalized = mimeType.toLowerCase();
  if (normalized === 'image/png') return 'png';
  if (normalized === 'image/jpeg' || normalized === 'image/jpg') return 'jpg';
  if (normalized === 'image/gif') return 'gif';
  if (normalized === 'image/avif') return 'avif';
  return 'webp';
}
