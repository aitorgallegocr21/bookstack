import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideDynamicIcon,
  LucideEyeOff,
  LucideGripVertical,
  LucideMaximize2,
  LucideMinimize2,
} from '../../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import {
  AnalyticsWidgetId,
  AnalyticsWidgetSpan,
} from '../../../../../core/models/analytics-layout.model';

/**
 * Modular Bento grid wrapper for analytics widgets.
 * Renders clean projected content in normal mode and an accessible
 * drag-and-drop / reorder / span / hide frame when editMode is active.
 */
@Component({
  selector: 'app-analytics-widget-shell',
  standalone: true,
  imports: [NgTemplateOutlet, LucideDynamicIcon],
  templateUrl: './analytics-widget-shell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full min-w-0',
    '[class.xl:col-span-2]': "span() === 'full'",
    '[class.xl:col-span-1]': "span() === 'compact'",
    '[attr.data-widget-id]': 'widgetId()',
    '[attr.data-widget-span]': 'span()',
  },
})
export class AnalyticsWidgetShellComponent {
  protected readonly i18n = inject(I18nService);

  protected readonly GripVertical = LucideGripVertical;
  protected readonly ArrowUp = LucideArrowUp;
  protected readonly ArrowDown = LucideArrowDown;
  protected readonly EyeOff = LucideEyeOff;
  protected readonly Maximize2 = LucideMaximize2;
  protected readonly Minimize2 = LucideMinimize2;

  readonly widgetId = input.required<AnalyticsWidgetId>();
  readonly title = input.required<string>();
  readonly span = input.required<AnalyticsWidgetSpan>();
  readonly allowSpanToggle = input<boolean>(true);
  readonly editMode = input<boolean>(false);
  readonly canMoveUp = input<boolean>(false);
  readonly canMoveDown = input<boolean>(false);
  readonly isDragging = input<boolean>(false);
  readonly isDragOver = input<boolean>(false);

  readonly moveUp = output<void>();
  readonly moveDown = output<void>();
  readonly toggleSpan = output<void>();
  readonly hide = output<void>();
  readonly dragStartWidget = output<AnalyticsWidgetId>();
  readonly dragEnterWidget = output<AnalyticsWidgetId>();
  readonly dragOverWidget = output<AnalyticsWidgetId>();
  readonly dropOnWidget = output<AnalyticsWidgetId>();
  readonly dragEndWidget = output<void>();

  protected onDragStart(event: DragEvent): void {
    if (!this.editMode()) {
      return;
    }
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', this.widgetId());
    }
    this.dragStartWidget.emit(this.widgetId());
  }

  protected onDragEnter(event: DragEvent): void {
    if (!this.editMode()) {
      return;
    }
    event.preventDefault();
    this.dragEnterWidget.emit(this.widgetId());
  }

  protected onDragOver(event: DragEvent): void {
    if (!this.editMode()) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverWidget.emit(this.widgetId());
  }

  protected onDrop(event: DragEvent): void {
    if (!this.editMode()) {
      return;
    }
    event.preventDefault();
    this.dropOnWidget.emit(this.widgetId());
  }

  protected onDragEnd(): void {
    if (!this.editMode()) {
      return;
    }
    this.dragEndWidget.emit();
  }
}
