import { Injectable, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import {
  CommandPaletteItem,
  CommandPaletteSource,
} from '../../../core/models/command-palette.model';
import { SETTINGS_SEARCH_ENTRIES } from '../../settings/models/settings-navigation.model';
import { BooksService } from '@domain/books/services/books.service';

@Injectable({
  providedIn: 'root',
})
export class CommandPaletteDataService implements CommandPaletteSource {
  private readonly booksService = inject(BooksService);
  private readonly i18n = inject(I18nService);

  getItems(): readonly CommandPaletteItem[] {
    const items: CommandPaletteItem[] = [];
    const locale = this.i18n.locale();
    const books = this.booksService.books();

    for (const book of books) {
      items.push({
        id: `book:${book.id}`,
        category: 'books',
        title: book.title,
        subtitle: book.author || undefined,
        keywords: [book.title, book.author, book.series?.name ?? '', book.isbn ?? ''].filter(
          Boolean
        ),
        route: '/books',
        queryParams: { bookId: book.id },
      });
    }

    const seenSeries = new Set<string>();
    for (const book of books) {
      const seriesName = book.series?.name?.trim();
      if (!seriesName) {
        continue;
      }
      const key = seriesName.toLocaleLowerCase();
      if (seenSeries.has(key)) {
        continue;
      }
      seenSeries.add(key);
      items.push({
        id: `series:${key}`,
        category: 'series',
        title: seriesName,
        keywords: [seriesName],
        route: '/series',
        queryParams: { series: seriesName },
      });
    }

    for (const entry of SETTINGS_SEARCH_ENTRIES) {
      items.push({
        id: `setting:${entry.id}`,
        category: 'settings',
        title: locale === 'en' ? entry.titleEn : entry.titleEs,
        subtitle: locale === 'en' ? entry.descriptionEn : entry.descriptionEs,
        keywords: entry.keywords,
        route: '/settings',
        queryParams: { tab: entry.tab, setting: entry.settingId },
      });
    }

    return items;
  }
}
