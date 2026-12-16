import { SeriesPublicationStatus } from '@domain/series/models/series.model';

export type SagaMetadataProvider = 'wikidata' | 'openlibrary';

export interface SagaVolumeReference {
  title: string;
  volumeNumber?: number;
  publicationYear?: number;
}

export interface SagaMetadataCandidate {
  id: string;
  source: SagaMetadataProvider;
  title: string;
  authors: string[];
  description?: string;
  expectedVolumes?: number;
  publicationStatus?: SeriesPublicationStatus;
  volumes: SagaVolumeReference[];
  matchScore: number;
  externalUrl?: string;
}

export type SagaMetadataLookupStatus = 'idle' | 'success' | 'empty' | 'offline' | 'error';

export interface SagaMetadataLookupResult {
  status: SagaMetadataLookupStatus;
  candidates: SagaMetadataCandidate[];
  errorMessage?: string;
}
