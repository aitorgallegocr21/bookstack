import '@core/zod-config';
import * as z from 'zod';
import { BookMetadataCandidate } from '../../models/book-metadata.model';
import {
  MAX_API_ITEMS,
  MAX_API_ARRAY,
  boundedString,
  boundedDescription,
  stripHtmlTags,
  sanitizeSynopsisText,
  normalizeLanguageCode,
  sanitizeExternalCoverUrl,
  extractPublicationYear,
} from './metadata-common.schema';

// ==========================================
// Apple Books / iTunes Search API (itunes.apple.com/search)
// ==========================================

const AppleBooksItemSchema = z
  .object({
    trackId: z.union([z.number(), boundedString]).optional(),
    trackName: boundedString.optional(),
    artistName: boundedString.optional(),
    releaseDate: boundedString.optional(),
    description: boundedDescription.optional(),
    language: boundedString.optional(),
    genres: z.array(boundedString).max(MAX_API_ARRAY).optional(),
    artworkUrl100: boundedString.optional(),
    artworkUrl60: boundedString.optional(),
  })
  .passthrough();

const AppleBooksSearchResponseSchema = z
  .object({
    results: z.array(AppleBooksItemSchema).max(MAX_API_ITEMS),
  })
  .passthrough();

function upgradeAppleArtworkUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) {
    return undefined;
  }
  const upgraded = rawUrl.trim().replace(/\/\d+x\d+bb[^/]*$/i, '/600x600bb.jpg');
  return sanitizeExternalCoverUrl(upgraded);
}

/**
 * Validates and maps an Apple Books / iTunes Search API payload into `BookMetadataCandidate[]`.
 */
export function parseAppleBooksSearchResponse(
  payload: unknown,
  defaultLanguage?: string
): BookMetadataCandidate[] {
  const parsed = AppleBooksSearchResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return [];
  }

  const candidates: BookMetadataCandidate[] = [];

  for (let index = 0; index < parsed.data.results.length; index++) {
    const item = parsed.data.results[index];
    if (!item.trackName) {
      continue;
    }

    const title = stripHtmlTags(item.trackName);
    if (!title) {
      continue;
    }

    const author = item.artistName ? stripHtmlTags(item.artistName) : '';
    const publicationYear = extractPublicationYear(item.releaseDate);
    const genreList = Array.from(
      new Set((item.genres ?? []).map((g) => stripHtmlTags(g)).filter(Boolean))
    );
    const coverUrl = upgradeAppleArtworkUrl(item.artworkUrl100 ?? item.artworkUrl60);
    const synopsis = sanitizeSynopsisText(item.description);
    const language = normalizeLanguageCode(item.language) ?? normalizeLanguageCode(defaultLanguage);

    candidates.push({
      id: `applebooks:${item.trackId ?? index}`,
      title,
      author,
      publicationYear,
      coverUrl,
      ...(genreList.length > 0 ? { genre: genreList } : {}),
      ...(synopsis ? { synopsis } : {}),
      ...(language ? { language } : {}),
      source: 'applebooks',
    });
  }

  return candidates;
}
