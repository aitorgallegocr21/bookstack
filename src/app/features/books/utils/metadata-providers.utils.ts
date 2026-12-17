import { BookMetadataCandidate } from '../models/book-metadata.model';
import {
  parseAppleBooksSearchResponse,
  parseCrossrefWorksResponse,
  parseGoogleBooksVolumesResponse,
  parseInternetArchiveSearchResponse,
  parseOpenLibraryBibkeyBatchResponse,
  parseOpenLibraryBibkeyResponse,
  parseOpenLibrarySearchResponse,
  parseOpenLibraryWorkEditionsResponse,
  parseOpenLibraryWorkResponse,
  parseWikidataSparqlResponse,
} from '../schemas/book-metadata.schema';
import { areIsbnsEquivalent } from './isbn.utils';
import { ParsedSearchHint } from './metadata-fusion.utils';

export const DEFAULT_METADATA_TIMEOUT_MS = 6500;
export const PRIMARY_METADATA_TIMEOUT_MS = 4500;
export const SECONDARY_METADATA_TIMEOUT_MS = 3500;

function createAbortError(): Error {
  const error = new Error('The operation was aborted.');
  error.name = 'AbortError';
  return error;
}

function escapeSparqlLiteral(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim();
}

export function buildWikidataTitleSearchSparql(query: string): string {
  const escaped = escapeSparqlLiteral(query);
  return `
SELECT DISTINCT ?item ?itemLabel ?authorLabel ?pages ?pubDate ?publisherLabel ?isbn13 ?isbn10 ?seriesLabel ?seriesOrdinal ?image WHERE {
  SERVICE wikibase:mwapi {
    bd:serviceParam wikibase:api "EntitySearch";
                    wikibase:endpoint "www.wikidata.org";
                    mwapi:search "${escaped}";
                    mwapi:language "es".
    ?item wikibase:apiOutputItem mwapi:item.
  }
  VALUES ?bookType { wd:Q571 wd:Q7725634 wd:Q47461344 wd:Q3331189 }
  ?item wdt:P31 ?bookType .
  OPTIONAL { ?item wdt:P50 ?author . }
  OPTIONAL { ?item wdt:P1104 ?pages . }
  OPTIONAL { ?item wdt:P577 ?pubDate . }
  OPTIONAL { ?item wdt:P123 ?publisher . }
  OPTIONAL { ?item wdt:P212 ?isbn13 . }
  OPTIONAL { ?item wdt:P957 ?isbn10 . }
  OPTIONAL {
    ?item p:P179 ?seriesStmt .
    ?seriesStmt ps:P179 ?series .
    OPTIONAL { ?seriesStmt pq:P1545 ?seriesOrdinal . }
  }
  OPTIONAL { ?item wdt:P18 ?image . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
}
LIMIT 6`.trim();
}

export function buildWikidataIsbnSparql(normalizedIsbn: string): string {
  return `
SELECT DISTINCT ?item ?itemLabel ?authorLabel ?pages ?pubDate ?publisherLabel ?isbn13 ?isbn10 ?seriesLabel ?seriesOrdinal ?image WHERE {
  {
    ?item wdt:P212 ?isbnRaw .
  } UNION {
    ?item wdt:P957 ?isbnRaw .
  }
  FILTER(REPLACE(STR(?isbnRaw), "-", "") = "${normalizedIsbn}")
  OPTIONAL { ?item wdt:P50 ?author . }
  OPTIONAL { ?item wdt:P1104 ?pages . }
  OPTIONAL { ?item wdt:P577 ?pubDate . }
  OPTIONAL { ?item wdt:P123 ?publisher . }
  OPTIONAL { ?item wdt:P212 ?isbn13 . }
  OPTIONAL { ?item wdt:P957 ?isbn10 . }
  OPTIONAL {
    ?item p:P179 ?seriesStmt .
    ?seriesStmt ps:P179 ?series .
    OPTIONAL { ?seriesStmt pq:P1545 ?seriesOrdinal . }
  }
  OPTIONAL { ?item wdt:P18 ?image . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
}
LIMIT 3`.trim();
}

export async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = DEFAULT_METADATA_TIMEOUT_MS,
  externalSignal?: AbortSignal
): Promise<unknown> {
  if (externalSignal?.aborted) {
    throw createAbortError();
  }

  const controller = new AbortController();
  const onExternalAbort = (): void => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Metadata request failed with status ${response.status}`);
    }

    return await response.json();
  } finally {
    globalThis.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchOpenLibraryIsbnCandidate(
  normalizedIsbn: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate | null> {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${normalizedIsbn}&format=json&jscmd=data`;
  const payload = await fetchJsonWithTimeout(url, PRIMARY_METADATA_TIMEOUT_MS, signal);
  return parseOpenLibraryBibkeyResponse(payload, normalizedIsbn);
}

export async function fetchOpenLibraryIsbnBatch(
  chunk: readonly string[],
  signal?: AbortSignal
): Promise<Map<string, BookMetadataCandidate>> {
  const bibkeys = chunk.map((isbn) => `ISBN:${isbn}`).join(',');
  const url = `https://openlibrary.org/api/books?bibkeys=${bibkeys}&format=json&jscmd=data`;
  const payload = await fetchJsonWithTimeout(url, DEFAULT_METADATA_TIMEOUT_MS, signal);
  return parseOpenLibraryBibkeyBatchResponse(payload, [...chunk]);
}

export async function fetchGoogleBooksIsbnCandidate(
  normalizedIsbn: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate | null> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${normalizedIsbn}&maxResults=3`;
  const payload = await fetchJsonWithTimeout(url, PRIMARY_METADATA_TIMEOUT_MS, signal);
  const gbCandidates = parseGoogleBooksVolumesResponse(payload);
  return (
    gbCandidates.find((item) => areIsbnsEquivalent(item.isbn, normalizedIsbn)) ??
    gbCandidates[0] ??
    null
  );
}

export async function fetchOpenLibraryWorkEditions(
  workKey: string,
  fallbackWorkInfo?: { title?: string; author?: string },
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const normalizedWorkKey = workKey.startsWith('/') ? workKey : `/works/${workKey}`;
  const url = `https://openlibrary.org${normalizedWorkKey}/editions.json?limit=10`;
  const payload = await fetchJsonWithTimeout(url, SECONDARY_METADATA_TIMEOUT_MS, signal);
  return parseOpenLibraryWorkEditionsResponse(payload, fallbackWorkInfo);
}

/**
 * Fetches an Open Library work document (`/works/{key}.json`) for fallback description/subjects.
 */
export async function fetchOpenLibraryWorkDetails(
  workKey: string,
  signal?: AbortSignal
): Promise<{ synopsis?: string; genre?: string[] } | null> {
  const normalizedWorkKey = workKey.startsWith('/') ? workKey : `/works/${workKey}`;
  const cleanWorkKey = normalizedWorkKey.replace(/\.json$/i, '');
  const url = `https://openlibrary.org${cleanWorkKey}.json`;
  const payload = await fetchJsonWithTimeout(url, SECONDARY_METADATA_TIMEOUT_MS, signal);
  return parseOpenLibraryWorkResponse(payload);
}

export async function fetchOpenLibrarySearchCandidates(
  hint: ParsedSearchHint,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const fields =
    'key,title,author_name,isbn,publisher,first_publish_year,number_of_pages_median,cover_i,language';
  let candidates: BookMetadataCandidate[] = [];

  if (hint.title && hint.author) {
    const structuredUrl =
      `https://openlibrary.org/search.json?title=${encodeURIComponent(hint.title)}` +
      `&author=${encodeURIComponent(hint.author)}&limit=8&fields=${fields}`;
    const structuredPayload = await fetchJsonWithTimeout(
      structuredUrl,
      PRIMARY_METADATA_TIMEOUT_MS,
      signal
    );
    candidates = parseOpenLibrarySearchResponse(structuredPayload);
  }

  if (candidates.length === 0) {
    const broadUrl =
      `https://openlibrary.org/search.json?q=${encodeURIComponent(hint.query)}` +
      `&limit=8&fields=${fields}`;
    const broadPayload = await fetchJsonWithTimeout(broadUrl, PRIMARY_METADATA_TIMEOUT_MS, signal);
    candidates = parseOpenLibrarySearchResponse(broadPayload);
  }

  return candidates;
}

export async function fetchGoogleBooksSearchCandidates(
  hint: ParsedSearchHint,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  if (hint.title && hint.author) {
    const structuredQ = `intitle:"${hint.title}" inauthor:"${hint.author}"`;
    const structuredUrl =
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(structuredQ)}` +
      '&maxResults=8&printType=books';
    const structuredPayload = await fetchJsonWithTimeout(
      structuredUrl,
      PRIMARY_METADATA_TIMEOUT_MS,
      signal
    );
    const structuredCandidates = parseGoogleBooksVolumesResponse(structuredPayload);
    if (structuredCandidates.length > 0) return structuredCandidates;
  }

  const broadUrl =
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(hint.query)}` +
    '&maxResults=8&printType=books';
  const broadPayload = await fetchJsonWithTimeout(broadUrl, PRIMARY_METADATA_TIMEOUT_MS, signal);
  return parseGoogleBooksVolumesResponse(broadPayload);
}

export async function fetchAppleBooksSearchCandidates(
  query: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const url =
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}` +
    '&media=ebook&entity=ebook&country=ES&limit=5';
  const payload = await fetchJsonWithTimeout(url, PRIMARY_METADATA_TIMEOUT_MS, signal);
  return parseAppleBooksSearchResponse(payload, 'es');
}

export async function fetchWikidataSearchCandidates(
  query: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const sparql = buildWikidataTitleSearchSparql(query);
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const payload = await fetchJsonWithTimeout(url, SECONDARY_METADATA_TIMEOUT_MS, signal);
  return parseWikidataSparqlResponse(payload);
}

export async function fetchWikidataIsbnCandidates(
  normalizedIsbn: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const sparql = buildWikidataIsbnSparql(normalizedIsbn);
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const payload = await fetchJsonWithTimeout(url, SECONDARY_METADATA_TIMEOUT_MS, signal);
  return parseWikidataSparqlResponse(payload);
}

export async function fetchCrossrefIsbnCandidates(
  normalizedIsbn: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const url = `https://api.crossref.org/works?filter=isbn:${encodeURIComponent(normalizedIsbn)}&rows=3`;
  const payload = await fetchJsonWithTimeout(url, SECONDARY_METADATA_TIMEOUT_MS, signal);
  return parseCrossrefWorksResponse(payload);
}

export async function fetchArchiveAndCrossrefCandidates(
  query: string,
  signal?: AbortSignal
): Promise<BookMetadataCandidate[]> {
  const archiveUrl =
    `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}` +
    '&fl[]=identifier,title,creator,publisher,year,isbn,subject&rows=5&output=json';
  const crossrefUrl = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(query)}&rows=5`;

  const [archiveResult, crossrefResult] = await Promise.allSettled([
    fetchJsonWithTimeout(archiveUrl, SECONDARY_METADATA_TIMEOUT_MS, signal).then((payload) =>
      parseInternetArchiveSearchResponse(payload)
    ),
    fetchJsonWithTimeout(crossrefUrl, SECONDARY_METADATA_TIMEOUT_MS, signal).then((payload) =>
      parseCrossrefWorksResponse(payload)
    ),
  ]);

  if (archiveResult.status === 'rejected' && crossrefResult.status === 'rejected') {
    throw new Error('Both Internet Archive and Crossref failed.');
  }

  return [
    ...(archiveResult.status === 'fulfilled' ? archiveResult.value : []),
    ...(crossrefResult.status === 'fulfilled' ? crossrefResult.value : []),
  ];
}

export async function probeOpenLibraryIsbnCover(
  normalizedIsbn: string,
  timeoutMs = DEFAULT_METADATA_TIMEOUT_MS,
  externalSignal?: AbortSignal
): Promise<string | undefined> {
  if (externalSignal?.aborted) {
    return undefined;
  }

  const probeUrl = `https://covers.openlibrary.org/b/isbn/${normalizedIsbn}-L.jpg?default=false`;
  const controller = new AbortController();
  const onExternalAbort = (): void => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(probeUrl, {
      method: 'HEAD',
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });
    return response.ok ? probeUrl : undefined;
  } catch {
    return undefined;
  } finally {
    globalThis.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
