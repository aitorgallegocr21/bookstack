import '@core/zod-config';
import * as z from 'zod';
import { cleanIsbnInput, isValidIsbn13, normalizeIsbn } from '../../utils/isbn.utils';
import { isSafeCoverUrl } from '@domain/books/schemas/book.schema';

export const MAX_API_ITEMS = 100;
export const MAX_API_ARRAY = 50;
export const MAX_API_STRING = 2_000;
export const MAX_API_PAGES = 100_000;

export const boundedString = z.string().max(MAX_API_STRING);

export function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parsePositiveInt(raw: unknown): number | undefined {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.min(MAX_API_PAGES, Math.round(raw)) : undefined;
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) {
      return undefined;
    }

    const rangeMatch = trimmed.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (Number.isFinite(start) && Number.isFinite(end) && end >= start && start > 0) {
        return Math.min(MAX_API_PAGES, end - start + 1);
      }
    }

    const numeric = Number(trimmed);
    return Number.isFinite(numeric) && numeric > 0
      ? Math.min(MAX_API_PAGES, Math.round(numeric))
      : undefined;
  }

  return undefined;
}

export function toStringArray(raw: string | string[] | undefined): string[] {
  if (!raw) {
    return [];
  }
  return Array.isArray(raw) ? raw : [raw];
}

/**
 * Sanitizes an external cover URL: trims whitespace, upgrades http:// to https://,
 * strips Google Books `&edge=curl` parameter, and validates safety with `isSafeCoverUrl`.
 */
export function sanitizeExternalCoverUrl(rawUrl?: string | null): string | undefined {
  if (!rawUrl) {
    return undefined;
  }

  let url = rawUrl.trim();
  if (!url) {
    return undefined;
  }

  if (url.startsWith('http://')) {
    url = `https://${url.slice(7)}`;
  }

  url = url.replace(/([?&])edge=curl(&|$)/gi, (_match, prefix: string, suffix: string) => {
    if (prefix === '?' && suffix === '&') {
      return '?';
    }
    return suffix === '&' ? '&' : '';
  });

  if (!isSafeCoverUrl(url)) {
    return undefined;
  }

  return url;
}

/**
 * Extracts a valid 4-digit publication year (1000..2100) from a date string or number.
 */
export function extractPublicationYear(rawDate?: string | number | null): number | undefined {
  if (rawDate === null || rawDate === undefined) {
    return undefined;
  }

  if (typeof rawDate === 'number') {
    return Number.isInteger(rawDate) && rawDate >= 1000 && rawDate <= 2100 ? rawDate : undefined;
  }

  const match = rawDate.match(/(?:^|\D)(\d{4})(?:\D|$)/);
  if (!match) {
    return undefined;
  }

  const year = Number(match[1]);
  return year >= 1000 && year <= 2100 ? year : undefined;
}

export function pickBestNormalizedIsbn(
  candidates: readonly (string | undefined)[]
): string | undefined {
  let fallback: string | undefined;

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    const cleaned = cleanIsbnInput(candidate);
    if (isValidIsbn13(cleaned)) {
      return cleaned;
    }

    if (!fallback) {
      fallback = normalizeIsbn(cleaned) ?? undefined;
    }
  }

  return fallback;
}
