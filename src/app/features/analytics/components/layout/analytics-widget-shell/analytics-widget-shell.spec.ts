import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  AnalyticsWidgetId,
  AnalyticsWidgetSpan,
} from '../../../../../core/models/analytics-layout.model';
import { AnalyticsWidgetShellComponent } from './analytics-widget-shell';

@Component({
  standalone: true,
  imports: [AnalyticsWidgetShellComponent],
  template: `
    <app-analytics-widget-shell
      [widgetId]="widgetId()"
      [title]="title()"
      [span]="span()"
      [allowSpanToggle]="allowSpanToggle()"
      [editMode]="editMode()"
      [canMoveUp]="canMoveUp()"
      [canMoveDown]="canMoveDown()"
      [isDragOver]="isDragOver()"
      (moveUp)="onMoveUp()"
      (moveDown)="onMoveDown()"
      (toggleSpan)="onToggleSpan()"
      (hide)="onHide()"
      (dragStartWidget)="onDragStart($event)"
      (dropOnWidget)="onDrop($event)"
    >
      <div data-testid="projected-content">Widget Content</div>
    </app-analytics-widget-shell>
  `,
})
class TestHostComponent {
  readonly widgetId = signal<AnalyticsWidgetId>('reading-velocity');
  readonly title = signal('Velocidad de lectura');
  readonly span = signal<AnalyticsWidgetSpan>('full');
  readonly allowSpanToggle = signal(true);
  readonly editMode = signal(false);
  readonly canMoveUp = signal(true);
  readonly canMoveDown = signal(true);
  readonly isDragOver = signal(false);

  onMoveUp = vi.fn();
  onMoveDown = vi.fn();
  onToggleSpan = vi.fn();
  onHide = vi.fn();
  onDragStart = vi.fn();
  onDrop = vi.fn();
}

describe('AnalyticsWidgetShellComponent', () => {
  async function setup(): Promise<{
    fixture: ComponentFixture<TestHostComponent>;
    host: TestHostComponent;
    el: HTMLElement;
  }> {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return {
      fixture,
      host: fixture.componentInstance,
      el: fixture.nativeElement as HTMLElement,
    };
  }

  it('renders clean projected content with host span classes when editMode is false', async () => {
    const { fixture, host, el } = await setup();
    const shell = el.querySelector('app-analytics-widget-shell') as HTMLElement;

    expect(el.querySelector('[data-testid="projected-content"]')?.textContent).toBe(
      'Widget Content'
    );
    expect(el.querySelector('[data-testid="widget-edit-frame-reading-velocity"]')).toBeNull();
    expect(shell.classList.contains('xl:col-span-2')).toBe(true);

    host.span.set('compact');
    fixture.detectChanges();
    expect(shell.classList.contains('xl:col-span-1')).toBe(true);
  });

  it('renders edit controls and emits move, span toggle, hide, and drag events when editMode is true', async () => {
    const { fixture, host, el } = await setup();

    host.editMode.set(true);
    fixture.detectChanges();

    const frame = el.querySelector(
      '[data-testid="widget-edit-frame-reading-velocity"]'
    ) as HTMLElement;
    expect(frame).not.toBeNull();
    expect(frame.getAttribute('draggable')).toBe('true');

    (
      el.querySelector('[data-testid="widget-move-up-reading-velocity"]') as HTMLButtonElement
    ).click();
    (
      el.querySelector('[data-testid="widget-move-down-reading-velocity"]') as HTMLButtonElement
    ).click();
    (
      el.querySelector('[data-testid="widget-toggle-span-reading-velocity"]') as HTMLButtonElement
    ).click();
    (el.querySelector('[data-testid="widget-hide-reading-velocity"]') as HTMLButtonElement).click();

    expect(host.onMoveUp).toHaveBeenCalledTimes(1);
    expect(host.onMoveDown).toHaveBeenCalledTimes(1);
    expect(host.onToggleSpan).toHaveBeenCalledTimes(1);
    expect(host.onHide).toHaveBeenCalledTimes(1);

    frame.dispatchEvent(new Event('dragstart'));
    frame.dispatchEvent(new Event('drop'));
    expect(host.onDragStart).toHaveBeenCalledWith('reading-velocity');
    expect(host.onDrop).toHaveBeenCalledWith('reading-velocity');
  });

  it('disables move buttons at list bounds and hides span toggle when allowSpanToggle is false', async () => {
    const { fixture, host, el } = await setup();

    host.editMode.set(true);
    host.canMoveUp.set(false);
    host.canMoveDown.set(false);
    host.allowSpanToggle.set(false);
    fixture.detectChanges();

    const upBtn = el.querySelector(
      '[data-testid="widget-move-up-reading-velocity"]'
    ) as HTMLButtonElement;
    const downBtn = el.querySelector(
      '[data-testid="widget-move-down-reading-velocity"]'
    ) as HTMLButtonElement;

    expect(upBtn.disabled).toBe(true);
    expect(downBtn.disabled).toBe(true);
    expect(el.querySelector('[data-testid="widget-toggle-span-reading-velocity"]')).toBeNull();
  });
});
