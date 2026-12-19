import { SETTINGS_SEARCH_ENTRIES_CORE } from './settings-search-entries-core.data';
import { SETTINGS_SEARCH_ENTRIES_DATA } from './settings-search-entries-data.data';

export type SettingsTabId = 'general' | 'catalog' | 'data' | 'privacy' | 'advanced';

export type SettingsTabIconKey =
  'palette' | 'book-open' | 'database' | 'shield-check' | 'sliders-horizontal';

export interface SettingsTabDefinition {
  readonly id: SettingsTabId;
  readonly icon: SettingsTabIconKey;
  readonly isDangerTone?: boolean;
}

export interface SettingsSearchEntry {
  readonly id: string;
  readonly tab: SettingsTabId;
  readonly settingId: string;
  readonly titleEs: string;
  readonly titleEn: string;
  readonly descriptionEs: string;
  readonly descriptionEn: string;
  readonly keywords: readonly string[];
}

export const SETTINGS_TAB_IDS: readonly SettingsTabId[] = [
  'general',
  'catalog',
  'data',
  'privacy',
  'advanced',
] as const;

export const SETTINGS_TABS: readonly SettingsTabDefinition[] = [
  { id: 'general', icon: 'palette' },
  { id: 'catalog', icon: 'book-open' },
  { id: 'data', icon: 'database' },
  { id: 'privacy', icon: 'shield-check' },
  { id: 'advanced', icon: 'sliders-horizontal', isDangerTone: true },
] as const;

export const SETTINGS_SEARCH_ENTRIES: readonly SettingsSearchEntry[] = [
  ...SETTINGS_SEARCH_ENTRIES_CORE,
  ...SETTINGS_SEARCH_ENTRIES_DATA,
] as const;

export function isSettingsTabId(value: string | null): value is SettingsTabId {
  return value !== null && (SETTINGS_TAB_IDS as readonly string[]).includes(value);
}

export function normalizeSettingsSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterSettingsSearchEntries(
  entries: readonly SettingsSearchEntry[],
  rawQuery: string
): readonly SettingsSearchEntry[] {
  const normalizedQuery = normalizeSettingsSearchText(rawQuery);
  if (!normalizedQuery) {
    return [];
  }

  return entries.filter((entry) => {
    const searchableText = normalizeSettingsSearchText(
      [
        entry.titleEs,
        entry.titleEn,
        entry.descriptionEs,
        entry.descriptionEn,
        ...entry.keywords,
      ].join(' ')
    );
    return searchableText.includes(normalizedQuery);
  });
}
