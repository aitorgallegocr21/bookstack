import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
} from '@angular/core';

export type LucideIconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>];

export interface LucideIconData {
  readonly name: string;
  readonly size: number;
  readonly node: readonly LucideIconNode[];
}

/**
 * Lightweight zero-dependency SVG renderer for pure `LucideIconData` definitions.
 * Replaces `@lucide/angular`'s per-icon component classes to eliminate ~340 kB of bundle bloat.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[lucideIcon]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[attr.stroke-width]': 'strokeWidth()',
    '[attr.data-lucide]': 'lucideIcon().name',
  },
})
export class LucideIconComponent {
  private readonly el = inject(ElementRef<SVGSVGElement>);
  private readonly doc = inject(DOCUMENT);

  readonly lucideIcon = input.required<LucideIconData>();
  readonly size = input<number | string>(24);
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly strokeWidth = input<number | string>(2, { alias: 'stroke-width' });

  constructor() {
    effect(() => {
      const icon = this.lucideIcon();
      const svg = this.el.nativeElement;
      while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
      }
      if (!icon?.node) {
        return;
      }
      for (const [tag, attrs] of icon.node) {
        const child = this.doc.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [key, value] of Object.entries(attrs)) {
          child.setAttribute(key, value);
        }
        svg.appendChild(child);
      }
    });
  }
}
