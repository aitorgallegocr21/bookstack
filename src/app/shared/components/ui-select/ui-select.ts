import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideCheck, LucideChevronDown, LucideDynamicIcon } from '@core/icons/lucide-icons';

export interface UiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

interface IndexedOption {
  option: UiSelectOption;
  index: number;
  showGroupHeader: boolean;
}

let nextUniqueId = 0;

@Component({
  selector: 'app-ui-select',
  imports: [LucideDynamicIcon],
  templateUrl: './ui-select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block max-w-full align-middle',
    '[attr.id]': 'null',
    '(document:click)': 'onDocumentClick($event)',
    '(window:resize)': 'onWindowResize()',
  },
})
export class UiSelectComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly instanceId = ++nextUniqueId;

  readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  readonly listboxRef = viewChild<ElementRef<HTMLDivElement>>('listboxEl');

  readonly options = input.required<readonly UiSelectOption[]>();
  readonly value = input<string>('');
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly ariaLabelledBy = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly disabled = input<boolean>(false);
  readonly size = input<'sm' | 'md'>('md');
  readonly variant = input<'default' | 'subtle' | 'segment'>('default');
  readonly active = input<boolean>(false);
  readonly testId = input<string | undefined>(undefined);

  readonly valueChange = output<string>();

  protected readonly CheckIcon = LucideCheck;
  protected readonly ChevronDownIcon = LucideChevronDown;

  readonly isOpen = signal(false);
  readonly openUpward = signal(false);
  readonly listboxMaxHeightPx = signal<number>(384);
  readonly activeIndex = signal(-1);

  private typeAheadBuffer = '';
  private typeAheadTimer: ReturnType<typeof setTimeout> | null = null;

  readonly triggerId = computed(() => this.id() || `ui-select-${this.instanceId}`);
  readonly listboxId = computed(() => `${this.triggerId()}-listbox`);
  readonly hiddenInputId = computed(() => `${this.triggerId()}-hidden`);

  readonly selectedOption = computed(() => {
    const currentVal = this.value();
    return this.options().find((opt) => opt.value === currentVal) ?? null;
  });

  readonly displayLabel = computed(() => {
    const selected = this.selectedOption();
    if (selected) return selected.label;
    return this.placeholder() ?? '';
  });

  readonly isPlaceholderShown = computed(
    () => !this.selectedOption() && Boolean(this.placeholder())
  );

  readonly indexedOptions = computed<readonly IndexedOption[]>(() => {
    const opts = this.options();
    let lastGroup: string | undefined;
    return opts.map((option, index) => {
      const showGroupHeader = Boolean(option.group && option.group !== lastGroup);
      if (option.group) {
        lastGroup = option.group;
      }
      return { option, index, showGroupHeader };
    });
  });

  readonly activeOptionId = computed(() => {
    const idx = this.activeIndex();
    if (idx < 0 || idx >= this.options().length) return null;
    return `${this.triggerId()}-opt-${idx}`;
  });

  readonly triggerClasses = computed(() => {
    const isSegment = this.variant() === 'segment';
    const sizeClass = isSegment
      ? 'min-h-11 px-3.5 py-2 text-xs gap-1.5 sm:min-h-9 sm:text-sm'
      : this.size() === 'sm'
        ? 'min-h-[var(--control-height-sm)] px-2.5 py-1.5 text-xs gap-1.5'
        : 'min-h-[var(--control-height-md)] px-3 py-2 text-sm gap-2';

    const segmentClass = this.active()
      ? 'bg-accent text-white shadow-sm rounded-[var(--radius-control)] font-semibold border border-transparent'
      : 'bg-transparent text-ink-secondary hover:bg-surface/80 hover:text-ink rounded-[var(--radius-control)] font-semibold border border-transparent';

    const variantMap: Record<'default' | 'subtle' | 'segment', string> = {
      default:
        'bg-surface-elevated border border-subtle hover:border-ink-muted/40 text-ink rounded-[var(--radius-control)] shadow-xs',
      subtle:
        'bg-surface-subtle/75 border border-subtle hover:bg-surface-subtle hover:border-ink-muted/40 text-ink rounded-[var(--radius-control)]',
      segment: segmentClass,
    };

    const alignClass = isSegment ? 'justify-center' : 'justify-between text-left';

    const disabledClass = this.disabled()
      ? 'opacity-50 cursor-not-allowed pointer-events-none'
      : 'cursor-pointer';

    return `w-full inline-flex items-center ${alignClass} transition-colors duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:border-accent ${sizeClass} ${variantMap[this.variant()]} ${disabledClass}`;
  });

  readonly dropdownPositionClass = computed(() =>
    this.openUpward() ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.typeAheadTimer !== null) {
        clearTimeout(this.typeAheadTimer);
        this.typeAheadTimer = null;
      }
    });

    effect(() => {
      if (this.disabled() && this.isOpen()) {
        this.isOpen.set(false);
      }
    });
  }

  toggle(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this.close(true);
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.disabled() || this.isOpen()) return;
    this.computePlacement();
    this.isOpen.set(true);

    const opts = this.options();
    const selectedIdx = opts.findIndex((o) => o.value === this.value() && !o.disabled);
    if (selectedIdx >= 0) {
      this.activeIndex.set(selectedIdx);
    } else {
      this.activeIndex.set(opts.findIndex((o) => !o.disabled));
    }

    queueMicrotask(() => this.scrollActiveIntoView());
  }

  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    if (restoreFocus) {
      this.triggerRef()?.nativeElement.focus();
    }
  }

  selectOption(option: UiSelectOption): void {
    if (option.disabled) return;
    if (option.value !== this.value()) {
      this.valueChange.emit(option.value);
    }
    this.close(true);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;

    const opts = this.options();
    if (opts.length === 0) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!this.isOpen()) {
          this.open();
        } else {
          this.moveActive(1);
        }
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.isOpen()) {
          this.open();
        } else {
          this.moveActive(-1);
        }
        return;
      }
      case 'Home': {
        if (!this.isOpen()) return;
        event.preventDefault();
        const firstIdx = opts.findIndex((o) => !o.disabled);
        if (firstIdx >= 0) {
          this.activeIndex.set(firstIdx);
          this.scrollActiveIntoView();
        }
        return;
      }
      case 'End': {
        if (!this.isOpen()) return;
        event.preventDefault();
        for (let i = opts.length - 1; i >= 0; i--) {
          if (!opts[i].disabled) {
            this.activeIndex.set(i);
            this.scrollActiveIntoView();
            break;
          }
        }
        return;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!this.isOpen()) {
          this.open();
        } else {
          const idx = this.activeIndex();
          if (idx >= 0 && idx < opts.length && !opts[idx].disabled) {
            this.selectOption(opts[idx]);
          } else {
            this.close(true);
          }
        }
        return;
      }
      case 'Escape': {
        if (!this.isOpen()) return;
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
        return;
      }
      case 'Tab': {
        if (this.isOpen()) {
          this.close(false);
        }
        return;
      }
      default: {
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this.handleTypeAhead(event.key);
        }
      }
    }
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.close(false);
    }
  }

  onWindowResize(): void {
    if (this.isOpen()) {
      this.computePlacement();
    }
  }

  private computePlacement(): void {
    const trigger = this.triggerRef()?.nativeElement;
    if (!trigger || typeof window === 'undefined') {
      this.openUpward.set(false);
      this.listboxMaxHeightPx.set(384);
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const isMobile = window.innerWidth < 768;
    const bottomClearance = isMobile ? this.readCssLengthPx('--mobile-dock-clearance', 88) : 16;

    const availableBelow = Math.max(0, viewportHeight - bottomClearance - rect.bottom - 10);
    const availableAbove = Math.max(0, rect.top - 16 - 10);
    const desiredHeight = Math.min(384, this.options().length * 40 + 16);

    const shouldOpenUpward =
      availableBelow < Math.min(desiredHeight, 260) && availableAbove > availableBelow;
    const chosenSpace = shouldOpenUpward ? availableAbove : availableBelow;

    this.openUpward.set(shouldOpenUpward);
    this.listboxMaxHeightPx.set(Math.max(140, Math.min(384, Math.floor(chosenSpace))));
  }

  private readCssLengthPx(token: string, fallbackPx: number): number {
    if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
      return fallbackPx;
    }
    const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    if (!raw) return fallbackPx;
    const numeric = Number.parseFloat(raw);
    if (!Number.isFinite(numeric)) return fallbackPx;
    if (raw.endsWith('rem')) {
      const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      return numeric * rootSize;
    }
    return numeric;
  }

  private moveActive(delta: 1 | -1): void {
    const opts = this.options();
    if (opts.every((o) => o.disabled)) return;

    const len = opts.length;
    let idx = this.activeIndex();
    if (idx < 0 || idx >= len) {
      idx = delta === 1 ? -1 : len;
    }

    for (let step = 0; step < len; step++) {
      idx = (idx + delta + len) % len;
      if (!opts[idx].disabled) {
        this.activeIndex.set(idx);
        this.scrollActiveIntoView();
        return;
      }
    }
  }

  private handleTypeAhead(char: string): void {
    this.typeAheadBuffer += char.toLowerCase();
    if (this.typeAheadTimer !== null) {
      clearTimeout(this.typeAheadTimer);
    }
    this.typeAheadTimer = setTimeout(() => {
      this.typeAheadBuffer = '';
      this.typeAheadTimer = null;
    }, 500);

    const opts = this.options();
    const matchIdx = opts.findIndex(
      (o) => !o.disabled && o.label.toLowerCase().startsWith(this.typeAheadBuffer)
    );
    if (matchIdx >= 0) {
      if (!this.isOpen()) {
        this.valueChange.emit(opts[matchIdx].value);
      } else {
        this.activeIndex.set(matchIdx);
        this.scrollActiveIntoView();
      }
    }
  }

  private scrollActiveIntoView(): void {
    const activeId = this.activeOptionId();
    const listbox = this.listboxRef()?.nativeElement;
    if (!activeId || !listbox) return;
    const activeEl = listbox.querySelector<HTMLElement>(`#${CSS.escape(activeId)}`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }
}
