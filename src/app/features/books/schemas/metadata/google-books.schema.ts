import '@core/zod-config';
import * as z from 'zod';
import { BookMetadataCandidate } from '../../models/book-metadata.model';
import {
  MAX_API_ITEMS,
  MAX_API_ARRAY,
  MAX_API_PAGES,
  boundedString,
  boundedDescription,
  stripHtmlTags,
  sanitizeSynopsisText,
  normalizeLanguageCode,
  sanitizeExternalCoverUrl,
  extractPublicationYear,
  pickBestNormalizedIsbn,
} from './metadata-common.schema';

// ==========================================
// Google Books Volumes API (/books/v1/volumes)
// ==========================================

const GoogleBooksVolumeItemSchema = z
  .object({
    id: boundedString.optional(),
    volumeInfo: z
      .object({
        title: boundedString.optional(),
        subtitle: boundedString.optional(),
        authors: z.array(boundedString).max(MAX_API_ARRAY).optional(),
        publisher: boundedString.optional(),
        publishedDate: boundedString.optional(),
        pageCount: z.number().max(MAX_API_PAGES).optional(),
        description: boundedDescription.optional(),
        language: boundedString.optional(),
        categories: z.array(boundedString).max(MAX_API_ARRAY).optional(),
        industryIdentifiers: z
          .array(
            z
              .object({
                type: boundedString.optional(),
                identifier: boundedString.optional(),
              })
              .passthrough()
          )
          .max(MAX_API_ARRAY)
          .optional(),
        imageLinks: z
          .object({
            extraLarge: boundedString.optional(),
            large: boundedString.optional(),
            medium: boundedString.optional(),
            small: boundedString.optional(),
            thumbnail: boundedString.optional(),
            smallThumbnail: boundedString.optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough(),
  })
  .passthrough();

const GoogleBooksVolumesResponseSchema = z
  .object({
    items: z.array(GoogleBooksVolumeItemSchema).max(MAX_API_ITEMS).optional(),
  })
  .passthrough();

/**
 * Validates and maps a Google Books `/books/v1/volumes` payload into `BookMetadataCandidate[]`.
 */
export function parseGoogleBooksVolumesResponse(payload: unknown): BookMetadataCandidate[] {
  const parsed = GoogleBooksVolumesResponseSchema.safeParse(payload);
  if (!parsed.success || !parsed.data.items) {
    return [];
  }

  const candidates: BookMetadataCandidate[] = [];

  for (let index = 0; index < parsed.data.items.length; index++) {
    const item = parsed.data.items[index];
    const info = item.volumeInfo;
    if (!info.title) {
      continue;
    }

    const baseTitle = stripHtmlTags(info.title);
    if (!baseTitle) {
      continue;
    }

    const subtitle = info.subtitle ? stripHtmlTags(info.subtitle) : '';
    const title =
      subtitle && !baseTitle.toLowerCase().includes(subtitle.toLowerCase())
        ? `${baseTitle}: ${subtitle}`
        : baseTitle;

    const author = (info.authors ?? [])
      .map((a) => stripHtmlTags(a))
      .filter(Boolean)
      .join(', ');

    const identifiers = info.industryIdentifiers ?? [];
    const isbn13Ids = identifiers.filter((id) => id.type === 'ISBN_13').map((id) => id.identifier);
    const isbn10Ids = identifiers.filter((id) => id.type === 'ISBN_10').map((id) => id.identifier);
    const otherIds = identifiers.map((id) => id.identifier);

    const isbn = pickBestNormalizedIsbn([...isbn13Ids, ...isbn10Ids, ...otherIds]);
    const publisher = info.publisher ? stripHtmlTags(info.publisher) : undefined;

    const totalPages =
      typeof info.pageCount === 'number' && info.pageCount > 0
        ? Math.round(info.pageCount)
        : undefined;

    const genreList = Array.from(
      new Set((info.categories ?? []).map((cat) => stripHtmlTags(cat)).filter(Boolean))
    );

    const coverUrl = sanitizeExternalCoverUrl(
      info.imageLinks?.extraLarge ??
        info.imageLinks?.large ??
        info.imageLinks?.medium ??
        info.imageLinks?.thumbnail ??
        info.imageLinks?.small ??
        info.imageLinks?.smallThumbnail
    );

    const synopsis = sanitizeSynopsisText(info.description);
    const language = normalizeLanguageCode(info.language);

    candidates.push({
      id: `googlebooks:${item.id ?? isbn ?? index}`,
      title,
      author,
      isbn,
      publisher: publisher || undefined,
      publicationYear: extractPublicationYear(info.publishedDate),
      totalPages,
      coverUrl,
      ...(genreList.length > 0 ? { genre: genreList } : {}),
      ...(synopsis ? { synopsis } : {}),
      ...(language ? { language } : {}),
      source: 'googlebooks',
    });
  }

  return candidates;
}
