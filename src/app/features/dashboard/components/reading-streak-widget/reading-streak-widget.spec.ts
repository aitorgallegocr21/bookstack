import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StreakInfo } from '@domain/books/models/book.model';
import { AppPreferencesService } from '../../../../core/services/app-preferences.service';
import { ReadingStreakWidgetComponent } from './reading-streak-widget';

describe('ReadingStreakWidgetComponent', () => {
  let fixture: ComponentFixture<ReadingStreakWidgetComponent>;

  const sampleStreak: StreakInfo = {
    currentStreak: 4,
    longestStreak: 10,
    hasReadToday: true,
    weeklyActivity: [
      { dayIndex: 0, dayKey: 'mon', date: '2026-03-09', active: true, isToday: false },
      { dayIndex: 1, dayKey: 'tue', date: '2026-03-10', active: true, isToday: false },
      { dayIndex: 2, dayKey: 'wed', date: '2026-03-11', active: true, isToday: false },
      { dayIndex: 3, dayKey: 'thu', date: '2026-03-12', active: true, isToday: true },
      { dayIndex: 4, dayKey: 'fri', date: '2026-03-13', active: false, isToday: false },
      { dayIndex: 5, dayKey: 'sat', date: '2026-03-14', active: false, isToday: false },
      { dayIndex: 6, dayKey: 'sun', date: '2026-03-15', active: false, isToday: false },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReadingStreakWidgetComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadingStreakWidgetComponent);
  });

  it('should render current streak count and longest streak record', () => {
    fixture.componentRef.setInput('streakInfo', sampleStreak);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('4');
    expect(root.textContent).toContain('10');
    expect(root.textContent).toContain('Racha de lectura');
  });

  it('should indicate when today reading has been completed', () => {
    fixture.componentRef.setInput('streakInfo', sampleStreak);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('¡Lectura de hoy completada!');
  });

  it('should prompt user to read when today is pending', () => {
    const pendingStreak: StreakInfo = {
      ...sampleStreak,
      hasReadToday: false,
    };
    fixture.componentRef.setInput('streakInfo', pendingStreak);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Lee hoy para mantener la racha');
  });

  it('should render 7 weekly activity items', () => {
    fixture.componentRef.setInput('streakInfo', sampleStreak);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const days = root.querySelectorAll('.grid > div');
    expect(days).toHaveLength(7);
  });

  it.each([
    {
      days: 0,
      tier: 'dormant',
      expectedMessage: 'Hoy es un gran día para encender tu primera chispa.',
    },
    {
      days: 2,
      tier: 'spark',
      expectedMessage: 'Todo gran hábito comienza con una pequeña chispa.',
    },
    {
      days: 5,
      tier: 'small-flame',
      expectedMessage: 'Tu constancia empieza a tomar fuerza día a día.',
    },
    {
      days: 10,
      tier: 'growing-flame',
      expectedMessage: '¡Más de una semana! Tu hábito de lectura ya brilla.',
    },
    {
      days: 20,
      tier: 'intense-flame',
      expectedMessage: 'Dos semanas o más de impulso imparable.',
    },
    {
      days: 35,
      tier: 'bonfire',
      expectedMessage: '¡Un mes entero ardiendo con fuerza!',
    },
    {
      days: 75,
      tier: 'radiant-blaze',
      expectedMessage: 'Sesenta días o más: una disciplina admirable.',
    },
    {
      days: 120,
      tier: 'eternal-flame',
      expectedMessage: '¡Cien días o más! Tu llama eterna es imparable.',
    },
  ])(
    'should render tier "$tier" and motivational message for $days days',
    ({ days, tier, expectedMessage }) => {
      fixture.componentRef.setInput('streakInfo', {
        ...sampleStreak,
        currentStreak: days,
      });
      fixture.detectChanges();

      const root = fixture.nativeElement as HTMLElement;
      const badge = root.querySelector('[data-streak-tier]');
      const message = root.querySelector('[data-testid="streak-tier-message"]');

      expect(badge?.getAttribute('data-streak-tier')).toBe(tier);
      expect(message?.textContent?.trim()).toBe(expectedMessage);
    }
  );

  it('should disable flame animation classes when reducedMotion is reduce', () => {
    const prefs = TestBed.inject(AppPreferencesService);
    prefs.setPreference('reducedMotion', 'system');
    fixture.componentRef.setInput('streakInfo', sampleStreak);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.streak-flame-animated')).not.toBeNull();
    expect(root.querySelector('.streak-aura-animated')).not.toBeNull();

    prefs.setPreference('reducedMotion', 'reduce');
    fixture.detectChanges();

    expect(root.querySelector('.streak-flame-animated')).toBeNull();
    expect(root.querySelector('.streak-aura-animated')).toBeNull();
  });

  it('should show gentle keep-alive nudge only when currentStreak > 0 and hasReadToday is false', () => {
    fixture.componentRef.setInput('streakInfo', {
      ...sampleStreak,
      currentStreak: 5,
      hasReadToday: false,
    });
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const nudge = root.querySelector('[data-testid="streak-keep-alive-nudge"]');
    expect(nudge?.textContent).toContain('Lee unas páginas hoy para mantener viva tu llama.');

    fixture.componentRef.setInput('streakInfo', {
      ...sampleStreak,
      currentStreak: 0,
      hasReadToday: false,
    });
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="streak-keep-alive-nudge"]')).toBeNull();
  });
});
