import { Injectable, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import { ES_TRANSLATIONS } from './es';
import { SupportedLocale, TranslationDictionary } from './i18n.types';

const LOCALE_STORAGE_KEY = 'bookstack_locale_v1';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private pendingLoads = new Map<SupportedLocale, Promise<void>>();

  private readonly dictionaries = signal<Partial<Record<SupportedLocale, TranslationDictionary>>>({
    es: ES_TRANSLATIONS,
  });

  readonly locale = signal<SupportedLocale>(this.getInitialLocale());
  readonly t = computed<TranslationDictionary>(
    () => this.dictionaries()[this.locale()] ?? ES_TRANSLATIONS
  );
  readonly intlLocale = computed<string>(() => (this.locale() === 'en' ? 'en-US' : 'es-ES'));

  constructor() {
    effect(() => {
      const activeLocale = this.locale();
      this.document.documentElement.lang = activeLocale;
      this.persistLocale(activeLocale);
    });
  }

  /**
   * Ensures the persisted initial locale dictionary is loaded before app bootstrap
   * renders, preventing flash-of-untranslated-content for non-default locales.
   */
  async preloadInitialLocale(): Promise<void> {
    const initial = this.locale();
    if (initial !== 'es') {
      await this.loadLocale(initial);
    }
  }

  async setLocale(locale: SupportedLocale): Promise<void> {
    if (!this.dictionaries()[locale]) {
      await this.loadLocale(locale);
    }
    this.locale.set(locale);
  }

  private async loadLocale(locale: SupportedLocale): Promise<void> {
    if (this.dictionaries()[locale]) {
      return;
    }
    const existing = this.pendingLoads.get(locale);
    if (existing) {
      return existing;
    }

    const loadPromise = (async () => {
      try {
        if (locale === 'en') {
          const { EN_TRANSLATIONS } = await import('./en');
          this.dictionaries.update((current) => ({
            ...current,
            en: EN_TRANSLATIONS,
          }));
        }
      } catch (error) {
        console.warn(`[I18nService] Failed to lazy-load "${locale}" dictionary:`, error);
      } finally {
        this.pendingLoads.delete(locale);
      }
    })();

    this.pendingLoads.set(locale, loadPromise);
    return loadPromise;
  }

  private getInitialLocale(): SupportedLocale {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      return saved === 'es' || saved === 'en' ? saved : 'es';
    } catch {
      return 'es';
    }
  }

  private persistLocale(locale: SupportedLocale): void {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch (error) {
      console.warn('[I18nService] Failed to persist locale preference:', error);
    }
  }
}
