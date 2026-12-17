import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import {
  LucideBookmark,
  LucideCheck,
  LucideDynamicIcon,
  LucidePencil,
  LucideQuote,
  LucideX,
} from '@core/icons/lucide-icons';
import { ReaderTextSelection } from '../../models/reader.model';

export interface ReaderSelectionNoteSubmit {
  selection: ReaderTextSelection;
  note: string;
}

@Component({
  selector: 'app-reader-selection-popover',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reader-selection-popover.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .reader-selection-popover {
        transition:
          opacity 150ms ease-out,
          transform 150ms ease-out;
      }

      :host-context(html[data-reduced-motion='reduce']) .reader-selection-popover {
        animation: none !important;
        transition: none !important;
      }

      @media (prefers-reduced-motion: reduce) {
        .reader-selection-popover {
          animation: none !important;
          transition: none !important;
        }
      }
    `,
  ],
  host: {
    class: 'contents',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class ReaderSelectionPopoverComponent {
  protected readonly i18n = inject(I18nService);
  private readonly noteInputRef = viewChild<ElementRef<HTMLTextAreaElement>>('noteInput');

  protected readonly QuoteIcon = LucideQuote;
  protected readonly PencilIcon = LucidePencil;
  protected readonly BookmarkIcon = LucideBookmark;
  protected readonly CheckIcon = LucideCheck;
  protected readonly CloseIcon = LucideX;

  readonly selection = input<ReaderTextSelection | null>(null);
  readonly reducedMotion = input<boolean>(false);

  readonly saveQuote = output<ReaderTextSelection>();
  readonly saveNote = output<ReaderSelectionNoteSubmit>();
  readonly saveBookmark = output<ReaderTextSelection>();
  readonly dismissed = output<void>();

  readonly isNoteMode = signal<boolean>(false);
  readonly noteDraft = signal<string>('');

  protected readonly popoverLayout = computed(() => {
    const sel = this.selection();
    if (!sel) {
      return null;
    }

    const viewportW =
      typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 360;
    const viewportH =
      typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 640;

    const noteOpen = this.isNoteMode();
    const cardWidth = Math.min(noteOpen ? 320 : 284, Math.max(220, viewportW - 24));
    const estimatedHeight = noteOpen ? 196 : 56;
    const edgePadding = 12;

    const centerX = sel.anchorRect.left + sel.anchorRect.width / 2;
    const left = Math.min(
      viewportW - cardWidth - edgePadding,
      Math.max(edgePadding, centerX - cardWidth / 2)
    );

    const spaceAbove = sel.anchorRect.top - edgePadding;
    const placeBelow = spaceAbove < estimatedHeight + 10;

    const rawTop = placeBelow
      ? sel.anchorRect.top + sel.anchorRect.height + 10
      : sel.anchorRect.top - estimatedHeight - 10;

    const top = Math.min(
      Math.max(edgePadding, viewportH - estimatedHeight - edgePadding),
      Math.max(edgePadding, rawTop)
    );

    return {
      left,
      top,
      width: cardWidth,
      placeBelow,
    };
  });

  constructor() {
    effect(() => {
      this.selection();
      this.isNoteMode.set(false);
      this.noteDraft.set('');
    });
  }

  protected onQuoteClick(): void {
    const sel = this.selection();
    if (!sel) {
      return;
    }
    this.saveQuote.emit(sel);
  }

  protected onBookmarkClick(): void {
    const sel = this.selection();
    if (!sel) {
      return;
    }
    this.saveBookmark.emit(sel);
  }

  protected openNoteMode(): void {
    this.isNoteMode.set(true);
    queueMicrotask(() => {
      this.noteInputRef()?.nativeElement?.focus();
    });
  }

  protected cancelNoteMode(): void {
    this.isNoteMode.set(false);
    this.noteDraft.set('');
  }

  protected onNoteInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    this.noteDraft.set(target?.value ?? '');
  }

  protected submitNote(): void {
    const sel = this.selection();
    if (!sel) {
      return;
    }
    this.saveNote.emit({
      selection: sel,
      note: this.noteDraft().trim(),
    });
  }

  protected onBackdropClick(): void {
    this.dismissed.emit();
  }

  protected onEscape(event: Event): void {
    if (!this.selection()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (this.isNoteMode()) {
      this.cancelNoteMode();
      return;
    }
    this.dismissed.emit();
  }
}
