import '../../../core/zod-config';
import * as z from 'zod';
import {
  boundedDescription,
  boundedString,
  MAX_API_ARRAY,
  MAX_API_ITEMS,
} from '../../books/schemas/metadata/metadata-common.schema';

const SparqlValueSchema = z.object({
  type: z.string().max(32).optional(),
  value: boundedDescription,
});

export const WikidataSeriesBindingSchema = z.object({
  series: SparqlValueSchema.optional(),
  seriesLabel: SparqlValueSchema.optional(),
  seriesDescription: SparqlValueSchema.optional(),
  authorLabel: SparqlValueSchema.optional(),
  volumeCount: SparqlValueSchema.optional(),
  startTime: SparqlValueSchema.optional(),
  endTime: SparqlValueSchema.optional(),
  hasPartLabel: SparqlValueSchema.optional(),
  ordinal: SparqlValueSchema.optional(),
  partYear: SparqlValueSchema.optional(),
});

export const WikidataSeriesSparqlResponseSchema = z.object({
  results: z
    .object({
      bindings: z.array(WikidataSeriesBindingSchema).max(MAX_API_ITEMS),
    })
    .optional(),
});

export const OpenLibrarySeriesDocSchema = z.object({
  key: z.string().max(256).optional(),
  title: boundedString.optional(),
  author_name: z.array(z.string().max(200)).max(MAX_API_ARRAY).optional(),
  first_publish_year: z.number().int().min(0).max(3000).optional(),
});

export const OpenLibrarySeriesSearchResponseSchema = z.object({
  numFound: z.number().int().min(0).max(1_000_000).optional(),
  docs: z.array(OpenLibrarySeriesDocSchema).max(MAX_API_ITEMS).optional(),
});

export type WikidataSeriesBinding = z.infer<typeof WikidataSeriesBindingSchema>;
export type OpenLibrarySeriesDoc = z.infer<typeof OpenLibrarySeriesDocSchema>;
