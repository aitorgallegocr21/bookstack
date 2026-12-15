import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { getDateTimeFormatter } from '../../../../../core/utils/date-formatter';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { ResolveCoverPipe } from '@shared/pipes/resolve-cover.pipe';
import {
  AllTimeRecordsScope,
  AnalyticsDrilldownFilter,
  BookPagesRecord,
  BookPublicationRecord,
  BookRatingRecord,
} from '../../../models/analytics.model';
import { AnalyticsService } from '../../../services/analytics.service';

const EDITORIAL_TINT_PALETTE: readonly string[] = [
  '#8c5a3c',
  '#5b7065',
  '#4c5b7a',
  '#946b3b',
  '#755269',
  '#3f6b72',
  '#6c6257',
  '#4f6f52',
  '#844c54',
  '#556b82',
];

@Component({
  selector: 'app-personal-records-widget',
  standalone: true,
  imports: [ResolveCoverPipe],
  templateUrl: './personal-records-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class PersonalRecordsWidgetComponent {
  private readonly analyticsService = inject(AnalyticsService);
  private readonly appPreferences = inject(AppPreferencesService);
  protected readonly i18n = inject(I18nService);

  readonly bookSelected = output<string>();
  readonly drilldown = output<AnalyticsDrilldownFilter>();

  protected readonly records = this.analyticsService.allTimeRecords;
  protected readonly recordsScope = this.analyticsService.recordsScope;

  protected readonly hasAnyRecord = computed<boolean>(() => {
    const r = this.records();
    return Boolean(
      r.longestBook ||
      r.shortestCompletedBook ||
      r.highestRatedBook ||
      r.bestSingleDay ||
      r.highestVolumeMonth ||
      r.longestStreakAllTime > 0 ||
      r.oldestPublicationBook ||
      r.mostProlificYear
    );
  });

  protected getBookTint(
    record: BookPagesRecord | BookRatingRecord | BookPublicationRecord | null
  ): string | null {
    if (!record || !this.appPreferences.adaptiveCoverTint()) {
      return null;
    }
    const seed = `${record.bookId}:${record.title}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    return EDITORIAL_TINT_PALETTE[hash % EDITORIAL_TINT_PALETTE.length];
  }

  protected formatMonthKey(monthKey: string): string {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
      return monthKey;
    }
    const date = new Date(year, month - 1, 1);
    return getDateTimeFormatter(this.i18n.intlLocale(), {
      month: 'short',
      year: 'numeric',
    }).format(date);
  }

  protected selectBook(bookId: string): void {
    this.bookSelected.emit(bookId);
  }

  protected setRecordsScope(scope: AllTimeRecordsScope): void {
    this.analyticsService.setRecordsScope(scope);
  }

  protected openTiedBooks(
    record: BookPagesRecord | BookRatingRecord | BookPublicationRecord,
    title: string
  ): void {
    if (record.tiedBookIds.length <= 1) {
      return;
    }
    this.drilldown.emit({
      kind: 'book-ids',
      bookIds: record.tiedBookIds,
      title,
    });
  }
}
