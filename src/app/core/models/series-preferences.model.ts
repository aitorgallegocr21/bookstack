export type SagaSortOption =
  | 'recent'
  | 'completed-first'
  | 'progress-desc'
  | 'volumes-desc'
  | 'volumes-asc'
  | 'missing-desc'
  | 'pages-desc'
  | 'rating-desc'
  | 'title-asc'
  | 'title-desc';

export const SAGA_SORT_OPTIONS: readonly SagaSortOption[] = [
  'recent',
  'completed-first',
  'progress-desc',
  'volumes-desc',
  'volumes-asc',
  'missing-desc',
  'pages-desc',
  'rating-desc',
  'title-asc',
  'title-desc',
];

export const DEFAULT_SAGA_SORT: SagaSortOption = 'recent';

export function isSagaSortOption(value: unknown): value is SagaSortOption {
  return typeof value === 'string' && (SAGA_SORT_OPTIONS as readonly string[]).includes(value);
}
