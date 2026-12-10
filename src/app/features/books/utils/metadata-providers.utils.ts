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
  parseWikidataSparqlResponse,
} from '../schemas/book-metadata.schema';
import { areIsbnsEquivalent } from './isbn.utils';
import { hasAllKeyFields, mergeCandidates, ParsedSearchHint } from './metadata-fusion.utils';

export const DEFAULT_METADATA_TIMEOUT_MS = 6500;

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
  ?item wdt:P31/wdt:P279* wd:Q571 .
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
  timeoutMs = DEFAULT_METADATA_TIMEOUT_MS
): Promise<unknown> {
  const controller = new AbortController();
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
  }
}

export async function fetchOpenLibraryIsbnCandidate(
  normalizedIsbn: string
): Promise<BookMetadataCandidate | null> {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${normalizedIsbn}&format=json&jscmd=data`;
  const payload = await fetchJsonWithTimeout(url);
  return parseOpenLibraryBibkeyResponse(payload, normalizedIsbn);
}

export async function fetchOpenLibraryIsbnBatch(
  chunk: readonly string[]
): Promise<Map<string, BookMetadataCandidate>> {
  const bibkeys = chunk.map((isbn) => `ISBN:${isbn}`).join(',');
  const url = `https://openlibrary.org/api/books?bibkeys=${bibkeys}&format=json&jscmd=data`;
  const payload = await fetchJsonWithTimeout(url);
  return parseOpenLibraryBibkeyBatchResponse(payload, [...chunk]);
}

export async function fetchGoogleBooksIsbnCandidate(
  normalizedIsbn: string
): Promise<BookMetadataCandidate | null> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${normalizedIsbn}&maxResults=3`;
  const payload = await fetchJsonWithTimeout(url);
  const gbCandidates = parseGoogleBooksVolumesResponse(payload);
  return (
    gbCandidates.find((item) => areIsbnsEquivalent(item.isbn, normalizedIsbn)) ??
    gbCandidates[0] ??
    null
  );
}

export async function fetchOpenLibraryWorkEditions(
  workKey: string,
  fallbackWorkInfo?: { title?: string; author?: string }
): Promise<BookMetadataCandidate[]> {
  const normalizedWorkKey = workKey.startsWith('/') ? workKey : `/works/${workKey}`;
  const url = `https://openlibrary.org${normalizedWorkKey}/editions.json?limit=10`;
  const payload = await fetchJsonWithTimeout(url);
  return parseOpenLibraryWorkEditionsResponse(payload, fallbackWorkInfo);
}

export async function fetchOpenLibrarySearchCandidates(
  hint: ParsedSearchHint
): Promise<BookMetadataCandidate[]> {
  const fields =
    'key,title,author_name,isbn,publisher,first_publish_year,number_of_pages_median,cover_i';
  let candidates: BookMetadataCandidate[] = [];

  if (hint.title && hint.author) {
    const structuredUrl =
      `https://openlibrary.org/search.json?title=${encodeURIComponent(hint.title)}` +
      `&author=${encodeURIComponent(hint.author)}&limit=8&fields=${fields}`;
    const structuredPayload = await fetchJsonWithTimeout(structuredUrl);
    candidates = parseOpenLibrarySearchResponse(structuredPayload);
  }

  if (candidates.length === 0) {
    const broadUrl =
      `https://openlibrary.org/search.json?q=${encodeURIComponent(hint.query)}` +
      `&limit=8&fields=${fields}`;
    const broadPayload = await fetchJsonWithTimeout(broadUrl);
    candidates = parseOpenLibrarySearchResponse(broadPayload);
  }

  const top = candidates[0];
  if (top && top.workKey && (!top.totalPages || !top.coverUrl)) {
    try {
      const editions = await fetchOpenLibraryWorkEditions(top.workKey, {
        title: top.title,
        author: top.author,
      });
      if (editions.length > 0) {
        let enrichedTop = top;
        for (const edition of editions) {
          enrichedTop = mergeCandidates(enrichedTop, edition);
          if (hasAllKeyFields(enrichedTop)) break;
        }
        candidates[0] = enrichedTop;
      }
    } catch {
      // Ignore work editions enrichment failure so base Open Library hits remain available
    }
  }

  return candidates;
}

export async function fetchGoogleBooksSearchCandidates(
  hint: ParsedSearchHint
): Promise<BookMetadataCandidate[]> {
  if (hint.title && hint.author) {
    const structuredQ = `intitle:"${hint.title}" inauthor:"${hint.author}"`;
    const structuredUrl =
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(structuredQ)}` +
      '&maxResults=8&printType=books';
    const structuredPayload = await fetchJsonWithTimeout(structuredUrl);
    const structuredCandidates = parseGoogleBooksVolumesResponse(structuredPayload);
    if (structuredCandidates.length > 0) return structuredCandidates;
  }

  const broadUrl =
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(hint.query)}` +
    '&maxResults=8&printType=books';
  const broadPayload = await fetchJsonWithTimeout(broadUrl);
  return parseGoogleBooksVolumesResponse(broadPayload);
}

export async function fetchAppleBooksSearchCandidates(
  query: string
): Promise<BookMetadataCandidate[]> {
  const url =
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}` +
    '&media=ebook&entity=ebook&country=ES&limit=5';
  const payload = await fetchJsonWithTimeout(url);
  return parseAppleBooksSearchResponse(payload);
}

export async function fetchWikidataSearchCandidates(
  query: string
): Promise<BookMetadataCandidate[]> {
  const sparql = buildWikidataTitleSearchSparql(query);
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const payload = await fetchJsonWithTimeout(url);
  return parseWikidataSparqlResponse(payload);
}

export async function fetchWikidataIsbnCandidates(
  normalizedIsbn: string
): Promise<BookMetadataCandidate[]> {
  const sparql = buildWikidataIsbnSparql(normalizedIsbn);
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const payload = await fetchJsonWithTimeout(url);
  return parseWikidataSparqlResponse(payload);
}

export async function fetchCrossrefIsbnCandidates(
  normalizedIsbn: string
): Promise<BookMetadataCandidate[]> {
  const url = `https://api.crossref.org/works?filter=isbn:${encodeURIComponent(normalizedIsbn)}&rows=3`;
  const payload = await fetchJsonWithTimeout(url);
  return parseCrossrefWorksResponse(payload);
}

export async function fetchArchiveAndCrossrefCandidates(
  query: string
): Promise<BookMetadataCandidate[]> {
  const archiveUrl =
    `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}` +
    '&fl[]=identifier,title,creator,publisher,year,isbn,subject&rows=5&output=json';
  const crossrefUrl = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(query)}&rows=5`;

  const [archiveResult, crossrefResult] = await Promise.allSettled([
    fetchJsonWithTimeout(archiveUrl).then((payload) => parseInternetArchiveSearchResponse(payload)),
    fetchJsonWithTimeout(crossrefUrl).then((payload) => parseCrossrefWorksResponse(payload)),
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
  timeoutMs = DEFAULT_METADATA_TIMEOUT_MS
): Promise<string | undefined> {
  const probeUrl = `https://covers.openlibrary.org/b/isbn/${normalizedIsbn}-L.jpg?default=false`;
  const controller = new AbortController();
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
  }
}
