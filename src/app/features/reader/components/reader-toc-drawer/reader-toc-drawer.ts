import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { LucideBookOpen, LucideDynamicIcon, LucideX } from '../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { ReaderTocItem } from '../../models/reader.model';

export interface FlattenedTocRow {
  label: string;
  href: string;
  depth: number;
}

@Component({
  selector: 'app-reader-toc-drawer',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reader-toc-drawer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host-context(html[data-reduced-motion='reduce']) .reader-drawer-panel {
        transition: none !important;
      }
    `,
  ],
})
export class ReaderTocDrawerComponent {
  protected readonly i18n = inject(I18nService);

  readonly isOpen = input<boolean>(false);
  readonly toc = input<ReaderTocItem[]>([]);
  readonly activeHref = input<string | undefined>(undefined);
  readonly activeLabel = input<string | undefined>(undefined);

  readonly chapterSelected = output<string>();
  readonly closed = output<void>();

  protected readonly BookOpen = LucideBookOpen;
  protected readonly CloseIcon = LucideX;

  protected readonly flattenedRows = computed<FlattenedTocRow[]>(() => {
    return this.flattenItems(this.toc(), 0);
  });

  protected isActive(row: FlattenedTocRow): boolean {
    const href = this.activeHref();
    if (href && row.href === href) {
      return true;
    }
    const label = this.activeLabel();
    return Boolean(!href && label && row.label === label);
  }

  protected selectChapter(href: string): void {
    this.chapterSelected.emit(href);
  }

  private flattenItems(items: ReaderTocItem[], depth: number): FlattenedTocRow[] {
    const rows: FlattenedTocRow[] = [];
    for (const item of items) {
      rows.push({
        label: item.label,
        href: item.href,
        depth: Math.min(4, depth),
      });
      if (item.subitems?.length) {
        rows.push(...this.flattenItems(item.subitems, depth + 1));
      }
    }
    return rows;
  }
}
