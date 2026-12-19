import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  DEFAULT_SHORTCUT_BINDINGS,
  EffectiveKeyboardShortcuts,
} from '../models/keyboard-shortcuts.model';
import { AppPreferencesService } from './app-preferences.service';
import { ConfirmDialogService } from './confirm-dialog.service';
import { KeyboardShortcutsService } from './keyboard-shortcuts.service';
import { UiStateService } from './ui-state.service';

describe('KeyboardShortcutsService', () => {
  let service: KeyboardShortcutsService;
  let keyboardShortcutsEnabled: ReturnType<typeof signal<boolean>>;
  let effectiveKeyboardShortcuts: ReturnType<typeof signal<EffectiveKeyboardShortcuts>>;
  let isCreateModalOpen: ReturnType<typeof signal<boolean>>;
  let isConfirmOpen: ReturnType<typeof signal<boolean>>;
  let routerUrl: string;
  let navigateMock: ReturnType<typeof vi.fn>;
  let openCreateModalMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Isolate from any unremoved modal elements left in document by prior specs in the same worker
    document.querySelectorAll('[role="dialog"][aria-modal="true"]').forEach((el) => el.remove());

    keyboardShortcutsEnabled = signal(true);
    effectiveKeyboardShortcuts = signal<EffectiveKeyboardShortcuts>({
      ...DEFAULT_SHORTCUT_BINDINGS,
    });
    isCreateModalOpen = signal(false);
    isConfirmOpen = signal(false);
    routerUrl = '/';
    navigateMock = vi.fn().mockResolvedValue(true);
    openCreateModalMock = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        KeyboardShortcutsService,
        {
          provide: AppPreferencesService,
          useValue: {
            keyboardShortcutsEnabled: keyboardShortcutsEnabled.asReadonly(),
            effectiveKeyboardShortcuts: effectiveKeyboardShortcuts.asReadonly(),
          },
        },
        {
          provide: UiStateService,
          useValue: {
            isCreateModalOpen: isCreateModalOpen.asReadonly(),
            openCreateModal: openCreateModalMock,
            acquireScrollLock: vi.fn(),
            releaseScrollLock: vi.fn(),
          },
        },
        {
          provide: ConfirmDialogService,
          useValue: {
            activeDialog: () => (isConfirmOpen() ? {} : null),
          },
        },
        {
          provide: Router,
          useValue: {
            get url() {
              return routerUrl;
            },
            navigate: navigateMock,
          },
        },
      ],
    });

    service = TestBed.inject(KeyboardShortcutsService);
  });

  afterEach(() => {
    service.closeCommandPalette();
  });

  it('toggles command palette on Ctrl+K and Cmd+K and closes on Escape', () => {
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(service.isCommandPaletteOpen()).toBe(true);
    expect(service.commandPaletteMode()).toBe('search');

    service.handleKeydown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(service.isCommandPaletteOpen()).toBe(false);

    service.handleKeydown(new KeyboardEvent('keydown', { key: 'K', metaKey: true }));
    expect(service.isCommandPaletteOpen()).toBe(true);
  });

  it('opens Create Book modal on N and shortcuts view on ?', () => {
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'n' }));
    expect(openCreateModalMock).toHaveBeenCalledTimes(1);

    service.handleKeydown(new KeyboardEvent('keydown', { key: '?' }));
    expect(service.isCommandPaletteOpen()).toBe(true);
    expect(service.commandPaletteMode()).toBe('shortcuts');
  });

  it('navigates to /books and focuses #catalog-search-input on /', async () => {
    const input = document.createElement('input');
    input.id = 'catalog-search-input';
    document.body.appendChild(input);
    const focusSpy = vi.spyOn(input, 'focus');

    service.handleKeydown(new KeyboardEvent('keydown', { key: '/' }));
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 80));

    expect(navigateMock).toHaveBeenCalledWith(['/books']);
    expect(focusSpy).toHaveBeenCalled();

    input.remove();
  });

  it('ignores shortcuts inside editable elements, open modals, /reader/:id, or when disabled', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    const inputEvent = new KeyboardEvent('keydown', { key: 'n' });
    Object.defineProperty(inputEvent, 'target', { value: input });
    service.handleKeydown(inputEvent);
    expect(openCreateModalMock).not.toHaveBeenCalled();
    input.remove();

    isCreateModalOpen.set(true);
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'n' }));
    expect(openCreateModalMock).not.toHaveBeenCalled();
    isCreateModalOpen.set(false);

    routerUrl = '/reader/book-1';
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'n' }));
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(openCreateModalMock).not.toHaveBeenCalled();
    expect(service.isCommandPaletteOpen()).toBe(false);

    routerUrl = '/';
    keyboardShortcutsEnabled.set(false);
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'n' }));
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(openCreateModalMock).not.toHaveBeenCalled();
    expect(service.isCommandPaletteOpen()).toBe(false);
  });

  it('executes custom remapped global bindings and ignores old defaults', () => {
    effectiveKeyboardShortcuts.set({
      ...DEFAULT_SHORTCUT_BINDINGS,
      newBook: { key: 'b', alt: true },
      commandPalette: { key: 'p', ctrlOrMeta: true },
    });

    // Old defaults should no longer trigger
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'n' }));
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(openCreateModalMock).not.toHaveBeenCalled();
    expect(service.isCommandPaletteOpen()).toBe(false);

    // Custom bindings trigger their actions
    service.handleKeydown(new KeyboardEvent('keydown', { key: 'b', altKey: true }));
    expect(openCreateModalMock).toHaveBeenCalledTimes(1);

    service.handleKeydown(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true }));
    expect(service.isCommandPaletteOpen()).toBe(true);
  });
});
