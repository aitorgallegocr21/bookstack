import { SupportedLocale } from '../../i18n.types';
import { ShortcutActionId } from '../../../models/keyboard-shortcuts.model';

export interface SettingsShortcutsCopy {
  toggleLabel: string;
  toggleDescription: string;
  expand: string;
  collapse: string;
  scopeGlobal: string;
  scopeReader: string;
  captureHint: string;
  pressKeyPrompt: string;
  pressModifierPrompt: string;
  cancelCapture: string;
  customBadge: string;
  resetOne: string;
  resetAll: string;
  reservedKeyError: string;
  conflictErrorPrefix: string;
  conflictErrorSuffix: string;
  actions: Record<ShortcutActionId, string>;
}

const ES: SettingsShortcutsCopy = {
  toggleLabel: 'Personalizar atajos de teclado',
  toggleDescription: 'Reasigna teclas para la biblioteca global y el lector de eBooks.',
  expand: 'Configurar',
  collapse: 'Ocultar',
  scopeGlobal: 'Global / Biblioteca',
  scopeReader: 'Lector de eBooks',
  captureHint: 'Pulsa un atajo para capturar una nueva tecla. Pulsa Esc para cancelar.',
  pressKeyPrompt: 'Pulsa una tecla…',
  pressModifierPrompt: 'Mantén el modificador y pulsa otra tecla…',
  cancelCapture: 'Cancelar captura',
  customBadge: 'Personalizado',
  resetOne: 'Restablecer atajo',
  resetAll: 'Restablecer todos',
  reservedKeyError: 'Esa tecla está reservada por el sistema y no puede asignarse.',
  conflictErrorPrefix: 'Esa combinación ya está asignada a:',
  conflictErrorSuffix: 'Elige otra tecla o cancela.',
  actions: {
    commandPalette: 'Abrir paleta de comandos',
    newBook: 'Añadir nuevo libro',
    focusSearch: 'Enfocar búsqueda del catálogo',
    shortcutsHelp: 'Abrir ayuda de atajos',
    readerNextPage: 'Página siguiente',
    readerPrevPage: 'Página anterior',
    readerToggleHud: 'Mostrar u ocultar controles (HUD)',
    readerToggleToc: 'Abrir índice de capítulos',
    readerToggleSearch: 'Buscar en el libro',
    readerToggleBookmarks: 'Abrir marcadores',
    readerToggleAppearance: 'Abrir panel de apariencia',
    readerToggleFullscreen: 'Pantalla completa',
  },
};

const EN: SettingsShortcutsCopy = {
  toggleLabel: 'Customize keyboard shortcuts',
  toggleDescription: 'Remap keys for the global library and the built-in eBook reader.',
  expand: 'Customize',
  collapse: 'Hide',
  scopeGlobal: 'Global / Library',
  scopeReader: 'eBook Reader',
  captureHint: 'Click any shortcut to capture a new key combination. Press Esc to cancel.',
  pressKeyPrompt: 'Press a key…',
  pressModifierPrompt: 'Hold the modifier and press another key…',
  cancelCapture: 'Cancel capture',
  customBadge: 'Custom',
  resetOne: 'Reset shortcut',
  resetAll: 'Reset all to defaults',
  reservedKeyError: 'That key is reserved by the browser and cannot be assigned.',
  conflictErrorPrefix: 'That key is already assigned to:',
  conflictErrorSuffix: 'Choose another key or cancel.',
  actions: {
    commandPalette: 'Open command palette',
    newBook: 'Add new book',
    focusSearch: 'Focus catalog search',
    shortcutsHelp: 'Open shortcuts help',
    readerNextPage: 'Next page',
    readerPrevPage: 'Previous page',
    readerToggleHud: 'Toggle reader HUD',
    readerToggleToc: 'Toggle table of contents',
    readerToggleSearch: 'Search inside book',
    readerToggleBookmarks: 'Toggle bookmarks drawer',
    readerToggleAppearance: 'Toggle appearance drawer',
    readerToggleFullscreen: 'Toggle fullscreen',
  },
};

export function getSettingsShortcutsCopy(locale: SupportedLocale): SettingsShortcutsCopy {
  return locale === 'en' ? EN : ES;
}
