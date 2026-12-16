import { describe, expect, it } from 'vitest';
import {
  OpenLibrarySeriesSearchResponseSchema,
  WikidataSeriesSparqlResponseSchema,
} from '../schemas/series-metadata-lookup.schema';
import {
  buildWikidataSeriesSparqlQuery,
  mapOpenLibrarySeriesDocs,
  mapWikidataSeriesBindings,
} from './series-metadata-providers.utils';

describe('series-metadata-providers.utils', () => {
  it('builds a safe Wikidata SPARQL query with escaped series name and language preference', () => {
    const query = buildWikidataSeriesSparqlQuery('Nacidos de la "bruma"', 'es');
    expect(query).toContain('wd:Q277759 wd:Q1667921');
    expect(query).toContain('nacidos de la \\"bruma\\"');
    expect(query).toContain('bd:serviceParam wikibase:language "es,en"');
  });

  it('parses Wikidata SPARQL bindings, sorts volumes by ordinal, and detects completed status', () => {
    const rawPayload = {
      results: {
        bindings: [
          {
            series: { type: 'uri', value: 'http://www.wikidata.org/entity/Q12345' },
            seriesLabel: { value: 'Nacidos de la bruma' },
            seriesDescription: { value: '<p>Trilogía de fantasía épica.</p>' },
            authorLabel: { value: 'Brandon Sanderson' },
            volumeCount: { value: '3' },
            startTime: { value: '2006-07-17T00:00:00Z' },
            endTime: { value: '2008-10-14T00:00:00Z' },
            hasPartLabel: { value: 'El héroe de las eras' },
            ordinal: { value: '3' },
            partYear: { value: '2008-10-14T00:00:00Z' },
          },
          {
            series: { type: 'uri', value: 'http://www.wikidata.org/entity/Q12345' },
            seriesLabel: { value: 'Nacidos de la bruma' },
            hasPartLabel: { value: 'El imperio final' },
            ordinal: { value: '1' },
            partYear: { value: '2006-07-17T00:00:00Z' },
          },
          {
            series: { type: 'uri', value: 'http://www.wikidata.org/entity/Q12345' },
            seriesLabel: { value: 'Nacidos de la bruma' },
            hasPartLabel: { value: 'El pozo de la ascensión' },
            ordinal: { value: '2' },
            partYear: { value: '2007-08-21T00:00:00Z' },
          },
        ],
      },
    };

    const parsed = WikidataSeriesSparqlResponseSchema.safeParse(rawPayload);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const candidates = mapWikidataSeriesBindings(
      parsed.data.results?.bindings ?? [],
      'Nacidos de la bruma',
      'Brandon Sanderson'
    );

    expect(candidates).toHaveLength(1);
    const candidate = candidates[0];
    expect(candidate.id).toBe('wikidata:Q12345');
    expect(candidate.source).toBe('wikidata');
    expect(candidate.description).toBe('Trilogía de fantasía épica.');
    expect(candidate.expectedVolumes).toBe(3);
    expect(candidate.publicationStatus).toBe('completed');
    expect(candidate.authors).toEqual(['Brandon Sanderson']);
    expect(candidate.volumes.map((v) => v.volumeNumber)).toEqual([1, 2, 3]);
    expect(candidate.volumes.map((v) => v.title)).toEqual([
      'El imperio final',
      'El pozo de la ascensión',
      'El héroe de las eras',
    ]);
  });

  it('maps Open Library docs into a deduplicated series candidate', () => {
    const rawOl = {
      numFound: 2,
      docs: [
        {
          key: '/works/OL1W',
          title: 'The Final Empire',
          author_name: ['Brandon Sanderson'],
          first_publish_year: 2006,
        },
        {
          key: '/works/OL2W',
          title: 'The Well of Ascension',
          author_name: ['Brandon Sanderson'],
          first_publish_year: 2007,
        },
      ],
    };

    const parsed = OpenLibrarySeriesSearchResponseSchema.safeParse(rawOl);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const candidates = mapOpenLibrarySeriesDocs(
      parsed.data.docs ?? [],
      'Mistborn',
      'Brandon Sanderson'
    );

    expect(candidates).toHaveLength(1);
    expect(candidates[0].source).toBe('openlibrary');
    expect(candidates[0].expectedVolumes).toBe(2);
    expect(candidates[0].volumes).toHaveLength(2);
    expect(candidates[0].authors).toEqual(['Brandon Sanderson']);
  });
});
