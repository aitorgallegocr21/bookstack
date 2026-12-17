import '@core/zod-config';
import * as z from 'zod';
import { cleanIsbnInput, isValidIsbn13, normalizeIsbn } from '../../utils/isbn.utils';
import { isSafeCoverUrl } from '@domain/books/schemas/book.schema';

export const MAX_API_ITEMS = 100;
export const MAX_API_ARRAY = 50;
export const MAX_API_STRING = 2_000;
export const MAX_API_DESCRIPTION = 15_000;
export const MAX_SYNOPSIS_LENGTH = 10_000;
export const MAX_API_PAGES = 100_000;

export const boundedString = z.string().max(MAX_API_STRING);
export const boundedDescription = z.string().max(MAX_API_DESCRIPTION);

const HTML_ENTITY_MAP: Readonly<Record<string, string>> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
};

const ISO_639_MAP: Readonly<Record<string, string>> = {
  spa: 'es',
  eng: 'en',
  fra: 'fr',
  fre: 'fr',
  deu: 'de',
  ger: 'de',
  ita: 'it',
  por: 'pt',
  cat: 'ca',
  glg: 'gl',
  eus: 'eu',
  baq: 'eu',
};

export function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips HTML markup, decodes common entities safely, normalizes whitespace,
 * and truncates to `maxLength` without leaving raw HTML in editorial synopses.
 */
export function sanitizeSynopsisText(
  raw?: string | null,
  maxLength = MAX_SYNOPSIS_LENGTH
): string | undefined {
  if (!raw) {
    return undefined;
  }

  let text = raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|blockquote|h[1-6])>/gi, '\n')
    .replace(/<[^>]*>/g, ' ');

  text = text
    .replace(/&(nbsp|amp|lt|gt|quot|apos|mdash|ndash|hellip);|&#39;/gi, (entity) => {
      return HTML_ENTITY_MAP[entity.toLowerCase()] ?? entity;
    })
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const code = Number(dec);
      return Number.isInteger(code) && code >= 32 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([\da-f]+);/gi, (_match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isInteger(code) && code >= 32 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]+\)/g, '$1')
    .replace(/^\s*\[[^\]]+\]:\s*(?:https?:\/\/|\/)\S+.*$/gm, '');

  const normalized = text
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!normalized) {
    return undefined;
  }

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return normalized.slice(0, maxLength).trimEnd();
}

/**
 * Normalizes ISO-639-1/2/BCP-47 language codes or Open Library `/languages/...` URIs
 * into a lowercase 2-letter code when known (`es`, `en`, etc.).
 */
export function normalizeLanguageCode(raw?: string | null): string | undefined {
  if (!raw) {
    return undefined;
  }

  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return undefined;
  }

  const withoutPrefix = trimmed.replace(/^\/languages\//, '');
  const primary = withoutPrefix.split(/[-_]/)[0]?.trim() ?? '';
  if (!/^[a-z]{2,3}$/.test(primary)) {
    return undefined;
  }

  return ISO_639_MAP[primary] ?? primary;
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
