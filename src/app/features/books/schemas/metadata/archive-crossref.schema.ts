import '@core/zod-config';
import * as z from 'zod';
import { BookMetadataCandidate } from '../../models/book-metadata.model';
import {
  MAX_API_ITEMS,
  MAX_API_ARRAY,
  boundedString,
  stripHtmlTags,
  parsePositiveInt,
  toStringArray,
  sanitizeExternalCoverUrl,
  extractPublicationYear,
  pickBestNormalizedIsbn,
} from './metadata-common.schema';

// ==========================================
// Internet Archive Advanced Search API (archive.org/advancedsearch.php)
// ==========================================

const InternetArchiveDocSchema = z
  .object({
    identifier: boundedString.optional(),
    title: z.union([boundedString, z.array(boundedString).max(MAX_API_ARRAY)]).optional(),
    creator: z.union([boundedString, z.array(boundedString).max(MAX_API_ARRAY)]).optional(),
    publisher: z.union([boundedString, z.array(boundedString).max(MAX_API_ARRAY)]).optional(),
    year: z
      .union([
        boundedString,
        z.number(),
        z.array(z.union([boundedString, z.number()])).max(MAX_API_ARRAY),
      ])
      .optional(),
    date: z.union([boundedString, z.array(boundedString).max(MAX_API_ARRAY)]).optional(),
    imagecount: z.union([z.number(), boundedString]).optional(),
    number_of_pages: z.union([z.number(), boundedString]).optional(),
    isbn: z.union([boundedString, z.array(boundedString).max(MAX_API_ARRAY)]).optional(),
  })
  .passthrough();

const InternetArchiveSearchResponseSchema = z
  .object({
    response: z
      .object({
        docs: z.array(InternetArchiveDocSchema).max(MAX_API_ITEMS),
      })
      .passthrough(),
  })
  .passthrough();

/**
 * Validates and maps an Internet Archive `/advancedsearch.php` payload into `BookMetadataCandidate[]`.
 */
export function parseInternetArchiveSearchResponse(payload: unknown): BookMetadataCandidate[] {
  const parsed = InternetArchiveSearchResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return [];
  }

  const candidates: BookMetadataCandidate[] = [];

  for (let index = 0; index < parsed.data.response.docs.length; index++) {
    const doc = parsed.data.response.docs[index];
    const rawTitle = toStringArray(doc.title)[0];
    if (!rawTitle) {
      continue;
    }

    const title = stripHtmlTags(rawTitle);
    if (!title) {
      continue;
    }

    const author = toStringArray(doc.creator)
      .map((c) => stripHtmlTags(c))
      .filter(Boolean)
      .join(', ');

    const publisherRaw = toStringArray(doc.publisher).find((p) => p.trim().length > 0);
    const publisher = publisherRaw ? stripHtmlTags(publisherRaw) : undefined;

    const rawYear = Array.isArray(doc.year) ? doc.year[0] : doc.year;
    const rawDate = toStringArray(doc.date)[0];
    const publicationYear = extractPublicationYear(rawYear ?? rawDate);

    const totalPages = parsePositiveInt(doc.number_of_pages ?? doc.imagecount);
    const isbn = pickBestNormalizedIsbn(toStringArray(doc.isbn));

    const identifier = doc.identifier?.trim();
    const coverUrl = identifier
      ? sanitizeExternalCoverUrl(
          `https://archive.org/services/img/${encodeURIComponent(identifier)}`
        )
      : undefined;

    candidates.push({
      id: `archive:${identifier || isbn || index}`,
      title,
      author,
      isbn,
      publisher: publisher || undefined,
      publicationYear,
      totalPages,
      coverUrl,
      source: 'archive',
    });
  }

  return candidates;
}

// ==========================================
// Crossref Works API (api.crossref.org/works)
// ==========================================

const CrossrefAuthorSchema = z
  .object({
    given: boundedString.optional(),
    family: boundedString.optional(),
    name: boundedString.optional(),
  })
  .passthrough();

const CrossrefDateSchema = z
  .object({
    'date-parts': z.array(z.array(z.number()).max(MAX_API_ARRAY)).max(MAX_API_ARRAY).optional(),
  })
  .passthrough();

const CrossrefWorkItemSchema = z
  .object({
    DOI: boundedString.optional(),
    title: z.array(boundedString).max(MAX_API_ARRAY).optional(),
    author: z.array(CrossrefAuthorSchema).max(MAX_API_ARRAY).optional(),
    publisher: boundedString.optional(),
    'published-print': CrossrefDateSchema.optional(),
    'published-online': CrossrefDateSchema.optional(),
    ISBN: z.array(boundedString).max(MAX_API_ARRAY).optional(),
    page: z.union([boundedString, z.number()]).optional(),
  })
  .passthrough();

const CrossrefWorksResponseSchema = z
  .object({
    message: z
      .object({
        items: z.array(CrossrefWorkItemSchema).max(MAX_API_ITEMS),
      })
      .passthrough(),
  })
  .passthrough();

/**
 * Validates and maps a Crossref `/works` JSON payload into `BookMetadataCandidate[]`.
 */
export function parseCrossrefWorksResponse(payload: unknown): BookMetadataCandidate[] {
  const parsed = CrossrefWorksResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return [];
  }

  const candidates: BookMetadataCandidate[] = [];

  for (let index = 0; index < parsed.data.message.items.length; index++) {
    const item = parsed.data.message.items[index];
    const rawTitle = item.title?.[0];
    if (!rawTitle) {
      continue;
    }

    const title = stripHtmlTags(rawTitle);
    if (!title) {
      continue;
    }

    const author = (item.author ?? [])
      .map((a) => {
        const fullName = [a.given, a.family].filter(Boolean).join(' ').trim();
        return stripHtmlTags(fullName || a.name || '');
      })
      .filter(Boolean)
      .join(', ');

    const publisher = item.publisher ? stripHtmlTags(item.publisher) : undefined;
    const rawYear =
      item['published-print']?.['date-parts']?.[0]?.[0] ??
      item['published-online']?.['date-parts']?.[0]?.[0];
    const publicationYear = extractPublicationYear(rawYear);
    const isbn = pickBestNormalizedIsbn(item.ISBN ?? []);
    const totalPages = parsePositiveInt(item.page);

    candidates.push({
      id: `crossref:${item.DOI ?? isbn ?? index}`,
      title,
      author,
      isbn,
      publisher: publisher || undefined,
      publicationYear,
      totalPages,
      source: 'crossref',
    });
  }

  return candidates;
}
