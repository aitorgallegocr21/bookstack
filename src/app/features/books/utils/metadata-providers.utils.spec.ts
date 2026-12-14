import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildWikidataTitleSearchSparql,
  DEFAULT_METADATA_TIMEOUT_MS,
  fetchArchiveAndCrossrefCandidates,
  fetchGoogleBooksSearchCandidates,
  fetchJsonWithTimeout,
  fetchOpenLibrarySearchCandidates,
  fetchWikidataSearchCandidates,
  PRIMARY_METADATA_TIMEOUT_MS,
  probeOpenLibraryIsbnCover,
  SECONDARY_METADATA_TIMEOUT_MS,
} from './metadata-providers.utils';

function jsonResponse(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('metadata-providers.utils', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('defines tiered metadata timeouts with primary > secondary and keeps default exported', () => {
    expect(PRIMARY_METADATA_TIMEOUT_MS).toBe(4500);
    expect(SECONDARY_METADATA_TIMEOUT_MS).toBe(3500);
    expect(DEFAULT_METADATA_TIMEOUT_MS).toBe(6500);
  });

  it('builds Wikidata title SPARQL with bounded VALUES ?bookType and without wdt:P279* traversal', () => {
    const sparql = buildWikidataTitleSearchSparql('El camino de los reyes');
    expect(sparql).toContain('VALUES ?bookType { wd:Q571 wd:Q7725634 wd:Q47461344 wd:Q3331189 }');
    expect(sparql).toContain('?item wdt:P31 ?bookType .');
    expect(sparql).not.toContain('wdt:P279*');
  });

  it('fetchJsonWithTimeout rejects immediately with AbortError when external signal is already aborted', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchJsonWithTimeout('https://example.com/books.json', 4500, controller.signal)
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetchJsonWithTimeout aborts an in-flight fetch when external signal aborts', async () => {
    const fetchSpy = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        })
    );
    vi.stubGlobal('fetch', fetchSpy);

    const controller = new AbortController();
    const pending = fetchJsonWithTimeout('https://example.com/books.json', 4500, controller.signal);
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('fetchOpenLibrarySearchCandidates returns base candidates without blocking on /editions.json and forwards signal', async () => {
    const fetchSpy = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('openlibrary.org/search.json')) {
        return jsonResponse({
          docs: [
            {
              key: '/works/OL82563W',
              title: 'Dune',
              author_name: ['Frank Herbert'],
              first_publish_year: 1965,
            },
          ],
        });
      }
      return jsonResponse({});
    });
    vi.stubGlobal('fetch', fetchSpy);

    const controller = new AbortController();
    const candidates = await fetchOpenLibrarySearchCandidates(
      { query: 'Dune', title: 'Dune', author: 'Frank Herbert' },
      controller.signal
    );

    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      title: 'Dune',
      author: 'Frank Herbert',
      workKey: '/works/OL82563W',
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).not.toContain('/editions.json');
  });

  it('wires primary and secondary timeouts across provider fetchers', async () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({
          items: [],
          results: [],
          docs: [],
          response: { docs: [] },
          message: { items: [] },
        })
      )
    );

    await fetchGoogleBooksSearchCandidates({ query: 'Dune' });
    await fetchWikidataSearchCandidates('Dune');
    await fetchArchiveAndCrossrefCandidates('Dune');

    const recordedDelays = setTimeoutSpy.mock.calls.map((call) => call[1]);
    expect(recordedDelays).toContain(PRIMARY_METADATA_TIMEOUT_MS);
    expect(recordedDelays).toContain(SECONDARY_METADATA_TIMEOUT_MS);
  });

  it('probeOpenLibraryIsbnCover returns undefined immediately when external signal is already aborted', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const controller = new AbortController();
    controller.abort();

    const result = await probeOpenLibraryIsbnCover('9780441172719', 4500, controller.signal);
    expect(result).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
