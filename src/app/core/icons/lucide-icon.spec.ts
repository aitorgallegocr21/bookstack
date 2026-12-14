import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideIconComponent } from '@core/icons/lucide-icon';
import { LucideBook, LucidePlus } from './lucide-icons';

@Component({
  standalone: true,
  imports: [LucideIconComponent],
  template: `<svg [lucideIcon]="icon()" [size]="size()" stroke-width="2.5"></svg>`,
})
class HostComponent {
  readonly icon = signal(LucidePlus);
  readonly size = signal(20);
}

describe('LucideIconComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders SVG attributes and child nodes for the initial icon', () => {
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
    expect(svg.getAttribute('stroke-width')).toBe('2.5');
    expect(svg.getAttribute('data-lucide')).toBe('plus');
    expect(svg.querySelectorAll('path').length).toBe(LucidePlus.node.length);
  });

  it('replaces child SVG nodes reactively when icon signal changes', () => {
    host.icon.set(LucideBook);
    host.size.set(16);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('data-lucide')).toBe('book');
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('height')).toBe('16');
    expect(svg.querySelectorAll('path').length).toBe(LucideBook.node.length);
  });

  it('clones cached SVG fragments independently across multiple instances', () => {
    const secondFixture = TestBed.createComponent(HostComponent);
    secondFixture.detectChanges();

    const firstSvg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    const secondSvg = secondFixture.nativeElement.querySelector('svg') as SVGSVGElement;

    expect(firstSvg.querySelectorAll('path').length).toBe(LucidePlus.node.length);
    expect(secondSvg.querySelectorAll('path').length).toBe(LucidePlus.node.length);

    // Changing one instance must not affect the other's cloned children
    host.icon.set(LucideBook);
    fixture.detectChanges();

    expect(firstSvg.querySelectorAll('path').length).toBe(LucideBook.node.length);
    expect(secondSvg.querySelectorAll('path').length).toBe(LucidePlus.node.length);
    secondFixture.destroy();
  });
});
