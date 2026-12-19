import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppPreferencesService } from '../../../core/services/app-preferences.service';
import { I18nService } from '../../../core/i18n/i18n.service';
import { UiStateService } from '../../../core/services/ui-state.service';
import { ReadingSpeedTestModalComponent } from './reading-speed-test-modal';

describe('ReadingSpeedTestModalComponent', () => {
  let fixture: ComponentFixture<ReadingSpeedTestModalComponent>;
  let appPreferences: AppPreferencesService;
  let i18n: I18nService;
  let uiState: UiStateService;

  beforeEach(async () => {
    vi.useFakeTimers();
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ReadingSpeedTestModalComponent],
    }).compileComponents();

    appPreferences = TestBed.inject(AppPreferencesService);
    i18n = TestBed.inject(I18nService);
    uiState = TestBed.inject(UiStateService);
    i18n.setLocale('es');

    fixture = TestBed.createComponent(ReadingSpeedTestModalComponent);
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('transitions intro -> reading -> quiz and calculates WPM accurately', () => {
    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-step-intro"]')
    ).not.toBeNull();

    const startBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="reading-speed-start-btn"]'
    );
    startBtn.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-step-reading"]')
    ).not.toBeNull();

    vi.advanceTimersByTime(60_000);
    fixture.detectChanges();

    const finishBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="reading-speed-finish-btn"]'
    );
    finishBtn.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-step-quiz"]')
    ).not.toBeNull();
    const wpmText =
      fixture.nativeElement.querySelector('[data-testid="reading-speed-result-wpm"]')
        ?.textContent ?? '';
    expect(Number.parseInt(wpmText.trim(), 10)).toBeGreaterThanOrEqual(80);
  });

  it('shows non-blocking warning when comprehension score < 2/3 and still allows saving', () => {
    const toastSpy = vi.spyOn(uiState, 'showToast');
    const savedSpy = vi.fn();
    fixture.componentInstance.wpmSaved.subscribe(savedSpy);

    fixture.nativeElement.querySelector('[data-testid="reading-speed-start-btn"]').click();
    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('[data-testid="reading-speed-finish-btn"]').click();
    fixture.detectChanges();

    // Select wrong answers (option 0 for q1, q2; option 1 for q3) on es-lighthouse-library
    const q1Wrong: HTMLInputElement = fixture.nativeElement.querySelector('#speed-q-es-ll-q1-0');
    const q2Wrong: HTMLInputElement = fixture.nativeElement.querySelector('#speed-q-es-ll-q2-0');
    const q3Wrong: HTMLInputElement = fixture.nativeElement.querySelector('#speed-q-es-ll-q3-1');
    q1Wrong.click();
    q2Wrong.click();
    q3Wrong.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-low-comprehension-warning"]')
    ).not.toBeNull();

    const saveBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="reading-speed-save-btn"]'
    );
    expect(saveBtn.disabled).toBe(false);
    saveBtn.click();
    fixture.detectChanges();

    expect(savedSpy).toHaveBeenCalledTimes(1);
    expect(appPreferences.readingSpeedWpm()).toBe(savedSpy.mock.calls[0][0]);
    expect(toastSpy).toHaveBeenCalled();
  });

  it('shows positive feedback when comprehension score >= 2/3', () => {
    fixture.nativeElement.querySelector('[data-testid="reading-speed-start-btn"]').click();
    vi.advanceTimersByTime(45_000);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('[data-testid="reading-speed-finish-btn"]').click();
    fixture.detectChanges();

    // Correct answers on es-lighthouse-library: q1=1, q2=2, q3=0
    fixture.nativeElement.querySelector('#speed-q-es-ll-q1-1').click();
    fixture.nativeElement.querySelector('#speed-q-es-ll-q2-2').click();
    fixture.nativeElement.querySelector('#speed-q-es-ll-q3-0').click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-good-comprehension"]')
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="reading-speed-low-comprehension-warning"]')
    ).toBeNull();
  });
});
