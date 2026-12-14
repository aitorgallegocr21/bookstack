import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideDownload, LucideDynamicIcon, LucideX } from '../../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { UiStateService } from '../../../../../core/services/ui-state.service';
import {
  READING_CARD_STYLE_IDS,
  ReadingCardPayload,
  ReadingCardStyleId,
  exportReadingCardPng,
  renderReadingCardToCanvas,
  resolveReadingCardPalette,
} from '../../../utils/reading-card-export.utils';

@Component({
  selector: 'app-reading-card-preview-modal',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './reading-card-preview-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class ReadingCardPreviewModalComponent implements OnDestroy {
  private readonly uiState = inject(UiStateService);
  private readonly document = inject(DOCUMENT);
  protected readonly i18n = inject(I18nService);

  readonly payload = input.required<ReadingCardPayload>();
  readonly initialStyle = input<ReadingCardStyleId>('editorial-light');
  readonly closed = output<void>();

  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');
  private readonly previewCanvas = viewChild<ElementRef<HTMLCanvasElement>>('previewCanvas');

  protected readonly X = LucideX;
  protected readonly Download = LucideDownload;

  protected readonly selectedStyle = linkedSignal<ReadingCardStyleId>(() => this.initialStyle());
  protected readonly isDownloading = signal(false);

  protected readonly effectivePayload = computed<ReadingCardPayload>(() => ({
    ...this.payload(),
    styleId: this.selectedStyle(),
  }));

  protected readonly styleOptions = computed(() => {
    const labels = this.i18n.t().stats.readingCard.styles;
    const accent = this.payload().accentColor;
    return READING_CARD_STYLE_IDS.map((id) => {
      const palette = resolveReadingCardPalette(id, accent);
      return {
        id,
        label: labels[id],
        background: palette.background,
        ink: palette.inkColor,
        accent: palette.accentBarColor,
      };
    });
  });

  constructor() {
    this.uiState.acquireScrollLock();
    queueMicrotask(() => {
      this.closeButton()?.nativeElement.focus();
    });

    effect(() => {
      const canvas = this.previewCanvas()?.nativeElement;
      const currentPayload = this.effectivePayload();
      if (canvas) {
        renderReadingCardToCanvas(canvas, currentPayload);
      }
    });
  }

  ngOnDestroy(): void {
    this.uiState.releaseScrollLock();
  }

  protected selectStyle(styleId: ReadingCardStyleId): void {
    this.selectedStyle.set(styleId);
  }

  protected async downloadPng(): Promise<void> {
    if (this.isDownloading()) {
      return;
    }
    this.isDownloading.set(true);
    try {
      await exportReadingCardPng(this.effectivePayload(), this.document);
    } finally {
      this.isDownloading.set(false);
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onEscape(): void {
    this.closed.emit();
  }

  protected close(): void {
    this.closed.emit();
  }
}
