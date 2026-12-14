import {
  EN_SETTINGS_SHELL,
  ES_SETTINGS_SHELL,
  SettingsShellI18n,
} from './settings/settings-shell.i18n';
import {
  EN_SETTINGS_CATALOG,
  ES_SETTINGS_CATALOG,
  SettingsCatalogI18n,
} from './settings/settings-catalog.i18n';
import {
  EN_SETTINGS_STORAGE,
  ES_SETTINGS_STORAGE,
  SettingsStorageI18n,
} from './settings/settings-storage.i18n';
import {
  EN_SETTINGS_PORTABILITY,
  ES_SETTINGS_PORTABILITY,
  SettingsPortabilityI18n,
} from './settings/settings-portability.i18n';
import {
  EN_SETTINGS_MAINTENANCE,
  ES_SETTINGS_MAINTENANCE,
  SettingsMaintenanceI18n,
} from './settings/settings-maintenance.i18n';
import {
  EN_SETTINGS_SYSTEM,
  ES_SETTINGS_SYSTEM,
  SettingsSystemI18n,
} from './settings/settings-system.i18n';

export interface SettingsI18n {
  settings: SettingsShellI18n &
    SettingsCatalogI18n &
    SettingsStorageI18n &
    SettingsPortabilityI18n &
    SettingsMaintenanceI18n &
    SettingsSystemI18n;
}

export const ES_SETTINGS: SettingsI18n = {
  settings: {
    ...ES_SETTINGS_SHELL,
    ...ES_SETTINGS_CATALOG,
    ...ES_SETTINGS_STORAGE,
    ...ES_SETTINGS_PORTABILITY,
    ...ES_SETTINGS_MAINTENANCE,
    ...ES_SETTINGS_SYSTEM,
  },
};

export const EN_SETTINGS: SettingsI18n = {
  settings: {
    ...EN_SETTINGS_SHELL,
    ...EN_SETTINGS_CATALOG,
    ...EN_SETTINGS_STORAGE,
    ...EN_SETTINGS_PORTABILITY,
    ...EN_SETTINGS_MAINTENANCE,
    ...EN_SETTINGS_SYSTEM,
  },
};
