import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import {
  LucideBookmark,
  LucideBookOpen,
  LucideDynamicIcon,
  LucideImage,
  LucideQuote,
  LucideRefreshCw,
  LucideScrollText,
  LucideStar,
} from '../../../../core/icons/lucide-icons';
import { CoverColorService } from '../../../../core/services/cover-color.service';
import { Book } from '@domain/books/models/book.model';
import {
  ReadingAnnotation,
  ReadingAnnotationType,
} from '@domain/books/models/reading-annotation.model';
import { ResolveCoverPipe } from '../../../../shared/pipes/resolve-cover.pipe';

export interface RecallEntry {
  readonly annotation: ReadingAnnotation;
  readonly book: Book;
}

const LONG_CONTENT_THRESHOLD = 200;

@Component({
  selector: 'app-quote-recall-widget',
  standalone: true,
  imports: [LucideDynamicIcon, ResolveCoverPipe],
  templateUrl: './quote-recall-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .recall-action-btn {
        transition:
          background-color 150ms ease,
          border-color 150ms ease,
          color 150ms ease,
          transform 150ms ease;
      }

      :host-context(html[data-reduced-motion='reduce']) .recall-action-btn {
        transition: none !important;
        transform: none !important;
      }

      @media (prefers-reduced-motion: reduce) {
        .recall-action-btn {
          transition: none !important;
          transform: none !important;
        }
      }
    `,
  ],
})
export class QuoteRecallWidgetComponent {
  protected readonly i18n = inject(I18nService);
  private readonly coverColorService = inject(CoverColorService);

  readonly candidates = input.required<readonly ReadingAnnotation[]>();
  readonly books = input.required<readonly Book[]>();

  readonly openBook = output<Book>();
  readonly openInReader = output<{ book: Book; cfi: string }>();
  readonly exportQuoteCard = output<RecallEntry>();

  protected readonly QuoteIcon = LucideQuote;
  protected readonly NoteIcon = LucideScrollText;
  protected readonly BookmarkIcon = LucideBookmark;
  protected readonly ShuffleIcon = LucideRefreshCw;
  protected readonly BookOpenIcon = LucideBookOpen;
  protected readonly ShareIcon = LucideImage;
  protected readonly StarIcon = LucideStar;

  private readonly selectedId = signal<string | null>(null);
  protected readonly isExpanded = signal(false);

  private readonly bookById = computed(() => {
    const map = new Map<string, Book>();
    for (const book of this.books()) {
      map.set(book.id, book);
    }
    return map;
  });

  protected readonly validEntries = computed<readonly RecallEntry[]>(() => {
    const books = this.bookById();
    const entries: RecallEntry[] = [];
    for (const annotation of this.candidates()) {
      const book = books.get(annotation.bookId);
      if (book) {
        entries.push({ annotation, book });
      }
    }
    return entries;
  });

  protected readonly activeEntry = computed<RecallEntry | null>(() => {
    const entries = this.validEntries();
    if (entries.length === 0) {
      return null;
    }
    const id = this.selectedId();
    if (id) {
      const found = entries.find((entry) => entry.annotation.id === id);
      if (found) {
        return found;
      }
    }
    return entries[0];
  });

  protected readonly bookTint = computed<string | null>(() => {
    const entry = this.activeEntry();
    return entry ? this.coverColorService.getTint(entry.book) : null;
  });

  protected readonly canExpand = computed<boolean>(() => {
    const entry = this.activeEntry();
    if (!entry) {
      return false;
    }
    return (
      entry.annotation.content.length > LONG_CONTENT_THRESHOLD ||
      entry.annotation.content.split('\n').length > 4
    );
  });

  protected readonly locationLabel = computed<string | null>(() => {
    const entry = this.activeEntry();
    if (!entry) {
      return null;
    }
    const { annotation } = entry;
    const parts: string[] = [];
    if (typeof annotation.pageNumber === 'number' && annotation.pageNumber > 0) {
      parts.push(`${this.i18n.t().dashboard.quoteRecall.pageBadgePrefix} ${annotation.pageNumber}`);
    }
    if (annotation.chapter?.trim()) {
      parts.push(annotation.chapter.trim());
    }
    if (
      typeof annotation.progressFraction === 'number' &&
      Number.isFinite(annotation.progressFraction)
    ) {
      const pct = Math.round(Math.min(1, Math.max(0, annotation.progressFraction)) * 100);
      parts.push(`${pct}%`);
    }
    return parts.length > 0 ? parts.join(' · ') : null;
  });

  constructor() {
    effect(() => {
      const entries = this.validEntries();
      const currentId = untracked(() => this.selectedId());
      if (entries.length === 0) {
        if (currentId !== null) {
          this.selectedId.set(null);
        }
        return;
      }
      if (!currentId || !entries.some((entry) => entry.annotation.id === currentId)) {
        const picked = this.pickWeightedRandom(entries);
        this.selectedId.set(picked.annotation.id);
        this.isExpanded.set(false);
      }
    });
  }

  protected shuffle(): void {
    const entries = this.validEntries();
    if (entries.length <= 1) {
      return;
    }
    const currentId = this.activeEntry()?.annotation.id;
    const others = currentId
      ? entries.filter((entry) => entry.annotation.id !== currentId)
      : entries;
    const pool = others.length > 0 ? others : entries;
    const next = this.pickWeightedRandom(pool);
    this.selectedId.set(next.annotation.id);
    this.isExpanded.set(false);
  }

  protected toggleExpanded(): void {
    this.isExpanded.update((prev) => !prev);
  }

  protected handleOpenBook(): void {
    const entry = this.activeEntry();
    if (!entry) {
      return;
    }
    this.openBook.emit(entry.book);
  }

  protected handleOpenInReader(): void {
    const entry = this.activeEntry();
    if (!entry?.annotation.cfi || !entry.book.ebook) {
      return;
    }
    this.openInReader.emit({ book: entry.book, cfi: entry.annotation.cfi });
  }

  protected handleExportQuoteCard(): void {
    const entry = this.activeEntry();
    if (!entry) {
      return;
    }
    this.exportQuoteCard.emit(entry);
  }

  protected getTypeIcon(type: ReadingAnnotationType): typeof LucideQuote {
    switch (type) {
      case 'quote':
        return this.QuoteIcon;
      case 'note':
        return this.NoteIcon;
      case 'bookmark':
        return this.BookmarkIcon;
    }
  }

  protected getTypeLabel(type: ReadingAnnotationType): string {
    const t = this.i18n.t().dashboard.quoteRecall;
    switch (type) {
      case 'quote':
        return t.typeQuote;
      case 'note':
        return t.typeNote;
      case 'bookmark':
        return t.typeBookmark;
    }
  }

  private pickWeightedRandom(entries: readonly RecallEntry[]): RecallEntry {
    let totalWeight = 0;
    const weights = entries.map((entry) => {
      let weight = 1;
      if (entry.annotation.type === 'quote') {
        weight += 2;
      }
      if (entry.annotation.favorite) {
        weight += 2;
      }
      totalWeight += weight;
      return weight;
    });

    let target = Math.random() * totalWeight;
    for (let i = 0; i < entries.length; i += 1) {
      target -= weights[i];
      if (target <= 0) {
        return entries[i];
      }
    }
    return entries[entries.length - 1];
  }
}
