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

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICON_FRAGMENT_CACHE = new WeakMap<Document, WeakMap<LucideIconData, DocumentFragment>>();

function getCachedIconFragment(doc: Document, icon: LucideIconData): DocumentFragment {
  let docCache = ICON_FRAGMENT_CACHE.get(doc);
  if (!docCache) {
    docCache = new WeakMap<LucideIconData, DocumentFragment>();
    ICON_FRAGMENT_CACHE.set(doc, docCache);
  }
  let fragment = docCache.get(icon);
  if (!fragment) {
    fragment = doc.createDocumentFragment();
    for (const [tag, attrs] of icon.node) {
      const child = doc.createElementNS(SVG_NS, tag);
      for (const key in attrs) {
        child.setAttribute(key, attrs[key]);
      }
      fragment.appendChild(child);
    }
    docCache.set(icon, fragment);
  }
  return fragment;
}

/**
 * Lightweight zero-dependency SVG renderer for pure `LucideIconData` definitions.
 * Replaces `@lucide/angular`'s per-icon component classes to eliminate ~340 kB of bundle bloat
 * and caches parsed SVG fragments per `(Document, LucideIconData)` for fast `cloneNode(true)` mounts.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[lucideIcon]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: {
    xmlns: SVG_NS,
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
  private lastIcon: LucideIconData | null = null;

  readonly lucideIcon = input.required<LucideIconData>();
  readonly size = input<number | string>(24);
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly strokeWidth = input<number | string>(2, { alias: 'stroke-width' });

  constructor() {
    effect(() => {
      const icon = this.lucideIcon();
      if (icon === this.lastIcon) {
        return;
      }
      this.lastIcon = icon;

      const svg = this.el.nativeElement;
      if (!icon?.node) {
        svg.replaceChildren();
        return;
      }

      const cloned = getCachedIconFragment(this.doc, icon).cloneNode(true);
      if (svg.firstChild) {
        svg.replaceChildren(cloned);
      } else {
        svg.appendChild(cloned);
      }
    });
  }
}
