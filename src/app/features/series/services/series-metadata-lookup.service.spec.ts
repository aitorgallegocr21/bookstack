import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nService } from '@core/i18n/i18n.service';
import { AppPreferencesService } from '@core/services/app-preferences.service';
import { MetadataCacheService } from '@core/services/metadata-cache.service';
import { SeriesMetadataLookupService } from './series-metadata-lookup.service';

describe('SeriesMetadataLookupService', () => {
  let service: SeriesMetadataLookupService;
  let metadataCache: MetadataCacheService;
  const offlineModeSig = signal(false);
  const languageSig = signal<'es' | 'en'>('es');
  const fetchSpy = vi.fn();

  beforeEach(() => {
    offlineModeSig.set(false);
    languageSig.set('es');
    fetchSpy.mockReset();
    vi.stubGlobal('fetch', fetchSpy);

    TestBed.configureTestingModule({
      providers: [
        SeriesMetadataLookupService,
        {
          provide: AppPreferencesService,
          useValue: { offlineMode: offlineModeSig.asReadonly() },
        },
        {
          provide: I18nService,
          useValue: { locale: languageSig.asReadonly() },
        },
      ],
    });

    service = TestBed.inject(SeriesMetadataLookupService);
    metadataCache = TestBed.inject(MetadataCacheService);
  });

  afterEach(async () => {
    await metadataCache.clearAll();
    vi.unstubAllGlobals();
  });

  it('blocks outbound fetch when offlineMode is enabled', async () => {
    offlineModeSig.set(true);

    const result = await service.lookupSeries('Nacidos de la bruma', 'Brandon Sanderson');

    expect(result.status).toBe('offline');
    expect(result.candidates).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('serves cached saga candidates even when offlineMode is enabled', async () => {
    const cachedCandidate = {
      id: 'wikidata:Q99',
      title: 'Nacidos de la bruma',
      author: 'Brandon Sanderson',
      description: 'Serie de fantasía épica.',
      totalVolumes: 7,
      startYear: 2006,
      source: 'wikidata' as const,
      matchScore: 95,
    };
    await metadataCache.set(
      'saga',
      'nacidos de la bruma|a:brandon sanderson',
      [cachedCandidate],
      'es'
    );
    offlineModeSig.set(true);

    const result = await service.lookupSeries('Nacidos de la bruma', 'Brandon Sanderson');

    expect(result.status).toBe('success');
    expect(result.candidates).toEqual([cachedCandidate]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('respects AbortSignal cancellation before issuing requests', async () => {
    const controller = new AbortController();
    controller.abort();

    const result = await service.lookupSeries('Dune', 'Frank Herbert', controller.signal);

    expect(result.status).toBe('empty');
    expect(result.candidates).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fuses and ranks candidates from Wikidata and Open Library', async () => {
    fetchSpy.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('query.wikidata.org/sparql')) {
        return new Response(
          JSON.stringify({
            results: {
              bindings: [
                {
                  series: { value: 'http://www.wikidata.org/entity/Q99' },
                  seriesLabel: { value: 'Nacidos de la bruma' },
                  seriesDescription: { value: 'Serie de fantasía épica.' },
                  authorLabel: { value: 'Brandon Sanderson' },
                  volumeCount: { value: '7' },
                  startTime: { value: '2006-01-01T00:00:00Z' },
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          numFound: 2,
          docs: [
            {
              key: '/works/OL1W',
              title: 'El imperio final',
              author_name: ['Brandon Sanderson'],
              first_publish_year: 2006,
            },
            {
              key: '/works/OL2W',
              title: 'El pozo de la ascensión',
              author_name: ['Brandon Sanderson'],
              first_publish_year: 2007,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await service.lookupSeries('Nacidos de la bruma', 'Brandon Sanderson');

    expect(result.status).toBe('success');
    expect(result.candidates.length).toBe(2);
    expect(result.candidates[0].source).toBe('wikidata');
    expect(result.candidates[0].description).toBe('Serie de fantasía épica.');
    expect(result.candidates[0].expectedVolumes).toBe(7);
    expect(result.candidates[0].publicationStatus).toBe('ongoing');
    expect(result.candidates[1].source).toBe('openlibrary');
  });

  it('returns error status when both providers fail', async () => {
    fetchSpy.mockRejectedValue(new Error('Network down'));

    const result = await service.lookupSeries('Dune');

    expect(result.status).toBe('error');
    expect(result.candidates).toEqual([]);
  });
});
