import { describe, it, expect } from 'vitest';
import { DEFAULT_APP_PREFERENCES } from '../models/app-preferences.model';
import { AppPreferencesSchema, parseAppPreferences } from './app-preferences.schema';

describe('app-preferences.schema', () => {
  it('returns default preferences when raw input is null, primitive, or array', () => {
    expect(parseAppPreferences(null)).toEqual(DEFAULT_APP_PREFERENCES);
    expect(parseAppPreferences('invalid')).toEqual(DEFAULT_APP_PREFERENCES);
    expect(parseAppPreferences(['a'])).toEqual(DEFAULT_APP_PREFERENCES);
  });

  it('clamps coverQuality and rejects oversized lastBackupExportedAt via catch fallback', () => {
    const parsed = parseAppPreferences({
      coverQuality: 99,
      lastBackupExportedAt: 'x'.repeat(65),
      offlineMode: true,
    });

    expect(parsed.coverQuality).toBe(0.95);
    expect(parsed.lastBackupExportedAt).toBeNull();
    expect(parsed.offlineMode).toBe(true);
  });

  it('caps metadataProviders parsing at 64 entries and backfills missing providers', () => {
    const targetProviderId = DEFAULT_APP_PREFERENCES.metadataProviders[0].id;
    const oversized = Array.from({ length: 120 }, (_, i) => ({
      id: i === 0 ? targetProviderId : `unknown-${i}`,
      enabled: false,
    }));

    const parsed = AppPreferencesSchema.parse({ metadataProviders: oversized });
    expect(parsed.metadataProviders.length).toBe(DEFAULT_APP_PREFERENCES.metadataProviders.length);
    const target = parsed.metadataProviders.find((p) => p.id === targetProviderId);
    expect(target?.enabled).toBe(false);
  });
});
