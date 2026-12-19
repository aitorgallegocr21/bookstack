import '@core/zod-config';
import * as z from 'zod';
import { ZipIntegrityStatus } from '../models/data-portability.model';
import { ZipEntryInput } from './zip-archive.utils';

export const ZIP_INTEGRITY_MANIFEST_PATH = 'integrity.json';
const MAX_INTEGRITY_ENTRIES = 10_000;

export interface ZipIntegrityManifest {
  algorithm: 'SHA-256';
  version: 1;
  generatedAt: string;
  entries: Record<string, string>;
}

const ZipIntegrityManifestSchema = z.object({
  algorithm: z.literal('SHA-256'),
  version: z.literal(1),
  generatedAt: z.string().min(1).max(64),
  entries: z
    .record(z.string().min(1).max(512), z.string().regex(/^[a-f0-9]{64}$/i))
    .refine(
      (record) => Object.keys(record).length <= MAX_INTEGRITY_ENTRIES,
      'Too many integrity entries'
    ),
});

export function isSafeRelativeZipPath(rawPath: string): boolean {
  if (!rawPath || rawPath.includes('\0')) {
    return false;
  }
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\.?\//, '');
  if (!normalized || normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized)) {
    return false;
  }
  return !normalized.split('/').some((segment) => segment === '..');
}

export function findZipEntryByRelativePath(
  entries: ReadonlyMap<string, Uint8Array>,
  relativePath: string
): Uint8Array | null {
  const exact = entries.get(relativePath);
  if (exact) return exact;

  const lowerTarget = relativePath.toLowerCase();
  for (const [path, data] of entries.entries()) {
    const normalizedEntry = path
      .replace(/\\/g, '/')
      .replace(/^\.?\//, '')
      .toLowerCase();
    if (normalizedEntry === lowerTarget || normalizedEntry.endsWith(`/${lowerTarget}`)) return data;
  }
  return null;
}

export async function computeSha256Hex(data: Uint8Array | string): Promise<string | null> {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle?.digest) {
    return null;
  }
  const rawBytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const copy = new Uint8Array(rawBytes.byteLength);
  copy.set(rawBytes);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function buildZipIntegrityManifest(
  entries: readonly ZipEntryInput[]
): Promise<ZipIntegrityManifest | null> {
  const digestMap: Record<string, string> = {};
  for (const entry of entries) {
    if (entry.path === ZIP_INTEGRITY_MANIFEST_PATH) {
      continue;
    }
    const hex = await computeSha256Hex(entry.data);
    if (!hex) {
      return null;
    }
    digestMap[entry.path] = hex;
  }
  return {
    algorithm: 'SHA-256',
    version: 1,
    generatedAt: new Date().toISOString(),
    entries: digestMap,
  };
}

export async function verifyZipIntegrityManifest(
  entries: ReadonlyMap<string, Uint8Array>
): Promise<{ status: ZipIntegrityStatus; mismatchPaths: string[] }> {
  const manifestBytes = findZipEntryByRelativePath(entries, ZIP_INTEGRITY_MANIFEST_PATH);
  if (!manifestBytes) {
    return { status: 'legacy', mismatchPaths: [] };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(new TextDecoder('utf-8').decode(manifestBytes));
  } catch {
    return { status: 'corrupted', mismatchPaths: [ZIP_INTEGRITY_MANIFEST_PATH] };
  }

  const parsed = ZipIntegrityManifestSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return { status: 'corrupted', mismatchPaths: [ZIP_INTEGRITY_MANIFEST_PATH] };
  }

  const mismatchPaths: string[] = [];
  for (const [entryPath, expectedHex] of Object.entries(parsed.data.entries)) {
    const entryBytes = findZipEntryByRelativePath(entries, entryPath);
    if (!entryBytes) {
      mismatchPaths.push(entryPath);
      continue;
    }
    const actualHex = await computeSha256Hex(entryBytes);
    if (actualHex && actualHex.toLowerCase() !== expectedHex.toLowerCase()) {
      mismatchPaths.push(entryPath);
    }
  }

  return mismatchPaths.length > 0
    ? { status: 'corrupted', mismatchPaths }
    : { status: 'verified', mismatchPaths: [] };
}
