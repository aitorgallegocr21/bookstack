import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { ExistingSeriesOption, SeriesService } from '@domain/series/services/series.service';
import { createBookFormGroup } from '../../../utils/book-form.utils';
import { BookFormFieldsComponent } from './book-form-fields';

@Component({
  standalone: true,
  imports: [BookFormFieldsComponent],
  template: `
    <app-book-form-fields
      [form]="form"
      [mode]="mode()"
      [idPrefix]="idPrefix()"
      [(selectedGenres)]="genres"
      (scanRequested)="onScan()"
    >
      <div bookFormBeforeNotes data-testid="projected-before-notes">Projected Slot</div>
    </app-book-form-fields>
  `,
})
class TestHostComponent {
  private readonly fb = new FormBuilder();
  readonly form = createBookFormGroup(this.fb, { initialTotalPages: 250 });
  readonly mode = signal<'create' | 'edit'>('create');
  readonly idPrefix = signal<'create' | 'edit'>('create');
  readonly genres = signal<string[]>([]);
  readonly onScan = vi.fn();
}

describe('BookFormFieldsComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const seriesOptionsSignal = signal<ExistingSeriesOption[]>([
    {
      id: 'series-1',
      name: 'Cosmere',
      normalizedKey: 'cosmere',
      count: 2,
      nextVolumeNumber: 3,
    },
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        {
          provide: SeriesService,
          useValue: {
            existingSeriesOptions: seriesOptionsSignal.asReadonly(),
          },
        },
      ],
    }).compileComponents();

    const i18n = TestBed.inject(I18nService);
    await i18n.setLocale('en');

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render all form controls with idPrefix-scoped id and explicit name attributes', () => {
    const el = fixture.nativeElement as HTMLElement;
    const controls = Array.from(el.querySelectorAll('input, select, textarea'));
    expect(controls.length).toBeGreaterThan(0);

    for (const ctrl of controls) {
      const id = ctrl.getAttribute('id')?.trim();
      const name = ctrl.getAttribute('name')?.trim();
      expect(id || name).toBeTruthy();
    }

    const notes = el.querySelector<HTMLTextAreaElement>('textarea[formControlName="notes"]');
    expect(notes?.getAttribute('id')).toBe('create-book-notes');
    expect(notes?.getAttribute('name')).toBe('notes');
  });

  it('should project content into bookFormBeforeNotes slot', () => {
    const el = fixture.nativeElement as HTMLElement;
    const projected = el.querySelector('[data-testid="projected-before-notes"]');
    expect(projected?.textContent).toContain('Projected Slot');
  });

  it('should autofill currentPage and endDate when status changes to completed', () => {
    const el = fixture.nativeElement as HTMLElement;
    const statusTrigger = el.querySelector<HTMLButtonElement>('#create-book-status')!;
    statusTrigger.click();
    fixture.detectChanges();

    const completedOpt = el.querySelector<HTMLButtonElement>(
      '#create-book-status-listbox [role="option"][data-value="completed"]'
    )!;
    completedOpt.click();
    fixture.detectChanges();

    expect(host.form.controls.currentPage.value).toBe(250);
    expect(host.form.controls.endDate.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('should populate seriesName and nextVolumeNumber when clicking a quick-pick series chip', () => {
    host.form.patchValue({ seriesEnabled: true });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const chip = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cosmere')
    );
    expect(chip).toBeTruthy();
    chip!.click();
    fixture.detectChanges();

    expect(host.form.controls.seriesName.value).toBe('Cosmere');
    expect(host.form.controls.seriesVolumeNumber.value).toBe(3);
  });

  it('should render balanced 2-column desktop bands for identity, organization, and editorial text', () => {
    const el = fixture.nativeElement as HTMLElement;
    const identityBand = el.querySelector('[data-testid="form-identity-band"]');
    const organizationBand = el.querySelector('[data-testid="form-organization-band"]');
    const editorialBand = el.querySelector('[data-testid="form-editorial-band"]');

    expect(identityBand?.className).toContain('lg:grid-cols-[240px_minmax(0,1fr)]');
    expect(organizationBand?.className).toContain('lg:grid-cols-2');
    expect(editorialBand?.className).toContain('lg:grid-cols-2');
    expect(identityBand?.querySelector('app-cover-picker')).not.toBeNull();
    expect(identityBand?.querySelector('#create-book-title')).not.toBeNull();
  });
});
