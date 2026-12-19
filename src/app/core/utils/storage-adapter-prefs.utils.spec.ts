import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_VIEW_MODE,
} from '../models/catalog-preferences.model';
import { DEFAULT_SAGA_SORT } from '../models/series-preferences.model';
import {
  normalizeSuppressedConfirmKeys,
  resolveCatalogSort,
  resolveCatalogViewMode,
  resolveSagaSort,
  toggleSuppressedConfirmKey,
} from './storage-adapter-prefs.utils';

describe('storage-adapter-prefs.utils', () => {
  it('resolves valid catalog and saga preferences or falls back to defaults', () => {
    expect(resolveCatalogViewMode('compact')).toBe('compact');
    expect(resolveCatalogViewMode('invalid')).toBe(DEFAULT_CATALOG_VIEW_MODE);
    expect(resolveCatalogSort('title-asc')).toBe('title-asc');
    expect(resolveCatalogSort('invalid')).toBe(DEFAULT_CATALOG_SORT);
    expect(resolveSagaSort('title-asc')).toBe('title-asc');
    expect(resolveSagaSort('invalid')).toBe(DEFAULT_SAGA_SORT);
  });

  it('normalizes and deduplicates suppressed confirmation keys', () => {
    expect(normalizeSuppressedConfirmKeys('not-an-array')).toEqual([]);
    expect(
      normalizeSuppressedConfirmKeys(['deleteReadingLog', 'deleteReadingLog', 'unknownKey'])
    ).toEqual(['deleteReadingLog']);
  });

  it('toggles suppressed confirmation keys immutably', () => {
    const added = toggleSuppressedConfirmKey([], 'deleteReadingLog', true);
    expect(added).toEqual(['deleteReadingLog']);
    expect(toggleSuppressedConfirmKey(added, 'deleteReadingLog', true)).toEqual([
      'deleteReadingLog',
    ]);
    expect(toggleSuppressedConfirmKey(added, 'deleteReadingLog', false)).toEqual([]);
  });
});
