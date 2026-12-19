export interface SettingsCatalogI18n {
  catalogReading: {
    displayCardTitle: string;
    displayCardDescription: string;
    defaultViewLabel: string;
    viewGrid: string;
    viewDetailed: string;
    viewCompact: string;
    defaultSortLabel: string;
    showCardActionsLabel: string;
    showCardActionsDescription: string;
    showCardProgressLabel: string;
    showCardProgressDescription: string;
    readingCardTitle: string;
    readingCardDescription: string;
    defaultFormatLabel: string;
    defaultStatusLabel: string;
    trackReadingTimeLabel: string;
    trackReadingTimeDescription: string;
    readingSpeedLabel: string;
    readingSpeedDescription: string;
    readingSpeedUnit: string;
    readingSpeedTestAction: string;
    readingSpeedResetAction: string;
    readingSpeedSavedToast: string;
    confirmationsCardTitle: string;
    confirmationsCardDescription: string;
    confirmDeleteReadingLogLabel: string;
    confirmUnlinkSagaBookLabel: string;
    confirmManualAntiqueYearLabel: string;
    restoreAllConfirmations: string;
    analyticsLayoutCardTitle: string;
    analyticsLayoutCardDescription: string;
    analyticsPresetLabel: string;
    analyticsPresetEditorial: string;
    analyticsPresetMinimalist: string;
    analyticsPresetDeepData: string;
    analyticsPresetCustom: string;
    analyticsResetLayoutAction: string;
    analyticsOpenStudioLink: string;
    ebookReaderCardTitle: string;
    ebookReaderCardDescription: string;
    ebookMergePolicyLabel: string;
    ebookMergePolicyDescription: string;
    ebookMergePolicyAsk: string;
    ebookMergePolicyFillEmpty: string;
    ebookMergePolicyNever: string;
    ebookPreservePhysicalPagesLabel: string;
    ebookPreservePhysicalPagesDescription: string;
    ebookAutoLogSessionsLabel: string;
    ebookAutoLogSessionsDescription: string;
    readerDefaultsHeading: string;
    readerThemeLabel: string;
    readerThemeAuto: string;
    readerThemePaper: string;
    readerThemeSepia: string;
    readerThemeNight: string;
    readerThemeMidnight: string;
    readerLayoutLabel: string;
    readerLayoutPaginated: string;
    readerLayoutScrolled: string;
    readerFontFamilyLabel: string;
    readerFontSerif: string;
    readerFontSans: string;
    readerFontMono: string;
    readerFontDyslexic: string;
    readerFontSizeLabel: string;
    readerLineHeightLabel: string;
    readerMarginLabel: string;
    readerAlignLabel: string;
    readerAlignLeft: string;
    readerAlignJustify: string;
    readerAutoHideHudLabel: string;
    readerAutoHideHudDescription: string;
    readerResetDefaultsAction: string;
    annualGoalsCardTitle: string;
    annualGoalsCardDescription: string;
    annualGoalsBooksLabel: string;
    annualGoalsPagesLabel: string;
    annualGoalsSaveAction: string;
    annualGoalsSavedToast: string;
  };
}

export const ES_SETTINGS_CATALOG: SettingsCatalogI18n = {
  catalogReading: {
    displayCardTitle: 'Catálogo y tarjetas',
    displayCardDescription:
      'Configura la vista predeterminada, el orden inicial y los elementos visibles en las tarjetas.',
    defaultViewLabel: 'Vista predeterminada',
    viewGrid: 'Cuadrícula',
    viewDetailed: 'Detallada',
    viewCompact: 'Compacta',
    defaultSortLabel: 'Orden predeterminado',
    showCardActionsLabel: 'Acciones rápidas en tarjetas',
    showCardActionsDescription:
      'Muestra los botones de registrar lectura, ver, editar y eliminar en cada tarjeta.',
    showCardProgressLabel: 'Barra de progreso en cuadrícula',
    showCardProgressDescription:
      'Muestra la barra de progreso inferior sobre las portadas en la vista en cuadrícula.',
    readingCardTitle: 'Nuevo libro y sesiones de lectura',
    readingCardDescription:
      'Agiliza el alta de libros y el registro rápido de páginas desde el panel principal.',
    defaultFormatLabel: 'Formato por defecto',
    defaultStatusLabel: 'Estado inicial',
    trackReadingTimeLabel: 'Registrar tiempo de lectura (minutos)',
    trackReadingTimeDescription:
      'Incluye el campo de duración en minutos al registrar sesiones (prepara analíticas de ritmo lector).',
    readingSpeedLabel: 'Velocidad de lectura (PPM)',
    readingSpeedDescription:
      'Se usa para calcular tiempos estimados en el lector y en tu cola de pendientes cuando no hay sesiones con duración.',
    readingSpeedUnit: 'PPM',
    readingSpeedTestAction: 'Hacer test de velocidad',
    readingSpeedResetAction: 'Restablecer (250)',
    readingSpeedSavedToast: 'Velocidad de lectura actualizada.',
    confirmationsCardTitle: 'Diálogos de confirmación',
    confirmationsCardDescription:
      'Activa o silencia avisos individuales antes de realizar acciones destructivas o especiales.',
    confirmDeleteReadingLogLabel: 'Preguntar antes de eliminar una sesión de lectura',
    confirmUnlinkSagaBookLabel: 'Preguntar antes de desvincular un libro de una saga',
    confirmManualAntiqueYearLabel:
      'Preguntar antes de guardar un año de publicación antiguo (< 1900)',
    restoreAllConfirmations: 'Restablecer todas las confirmaciones',
    analyticsLayoutCardTitle: 'Diseño del Estudio de Analíticas',
    analyticsLayoutCardDescription:
      'Elige un preset de distribución para /stats o restablece el orden y visibilidad de tus widgets.',
    analyticsPresetLabel: 'Preset del panel',
    analyticsPresetEditorial: 'Editorial equilibrado (por defecto)',
    analyticsPresetMinimalist: 'Enfoque minimalista (4 widgets clave)',
    analyticsPresetDeepData: 'Biblioteca profunda y datos',
    analyticsPresetCustom: 'Personalizado',
    analyticsResetLayoutAction: 'Restablecer diseño',
    analyticsOpenStudioLink: 'Abrir Estudio en /stats',
    ebookReaderCardTitle: 'eBooks y Lector',
    ebookReaderCardDescription:
      'Configura cómo se fusionan los metadatos al adjuntar archivos digitales y la apariencia por defecto del lector.',
    ebookMergePolicyLabel: 'Política de fusión de metadatos',
    ebookMergePolicyDescription:
      'Define qué hacer con título, autor, sinopsis o portada al adjuntar un EPUB/PDF.',
    ebookMergePolicyAsk: 'Preguntar cada vez',
    ebookMergePolicyFillEmpty: 'Completar solo campos vacíos',
    ebookMergePolicyNever: 'No sobrescribir metadatos',
    ebookPreservePhysicalPagesLabel: 'Conservar siempre las páginas físicas existentes',
    ebookPreservePhysicalPagesDescription:
      'Evita que el conteo estimado del eBook reemplace las páginas de tu edición en papel.',
    ebookAutoLogSessionsLabel: 'Registrar sesiones de lectura automáticamente desde el lector',
    ebookAutoLogSessionsDescription:
      'Guarda el tiempo y páginas leídas en tu historial al cerrar o pausar el lector integrado.',
    readerDefaultsHeading: 'Apariencia predeterminada del lector',
    readerThemeLabel: 'Tema del lector',
    readerThemeAuto: 'Seguir a Pawlum',
    readerThemePaper: 'Papel',
    readerThemeSepia: 'Sepia',
    readerThemeNight: 'Noche',
    readerThemeMidnight: 'Medianoche',
    readerLayoutLabel: 'Modo de lectura',
    readerLayoutPaginated: 'Paginado',
    readerLayoutScrolled: 'Desplazamiento vertical',
    readerFontFamilyLabel: 'Tipografía',
    readerFontSerif: 'Serif editorial',
    readerFontSans: 'Sans moderna',
    readerFontMono: 'Monoespaciada',
    readerFontDyslexic: 'Alta legibilidad (OpenDyslexic)',
    readerFontSizeLabel: 'Tamaño de fuente',
    readerLineHeightLabel: 'Interlineado',
    readerMarginLabel: 'Márgenes laterales',
    readerAlignLabel: 'Alineación',
    readerAlignLeft: 'Izquierda',
    readerAlignJustify: 'Justificado',
    readerAutoHideHudLabel: 'Ocultar controles al leer',
    readerAutoHideHudDescription:
      'Oculta automáticamente las barras superior e inferior al pasar de página o hacer scroll.',
    readerResetDefaultsAction: 'Restablecer apariencia del lector',
    annualGoalsCardTitle: 'Metas anuales de lectura',
    annualGoalsCardDescription:
      'Define tus objetivos anuales de libros completados y páginas leídas. Se sincronizan con el panel principal y las estadísticas.',
    annualGoalsBooksLabel: 'Objetivo de libros',
    annualGoalsPagesLabel: 'Objetivo de páginas',
    annualGoalsSaveAction: 'Guardar metas',
    annualGoalsSavedToast: 'Metas anuales guardadas.',
  },
};

export const EN_SETTINGS_CATALOG: SettingsCatalogI18n = {
  catalogReading: {
    displayCardTitle: 'Catalog & cards',
    displayCardDescription:
      'Configure default view, initial sort order, and visible card elements.',
    defaultViewLabel: 'Default catalog view',
    viewGrid: 'Grid',
    viewDetailed: 'Detailed',
    viewCompact: 'Compact',
    defaultSortLabel: 'Default catalog sort',
    showCardActionsLabel: 'Quick actions on cards',
    showCardActionsDescription:
      'Show log reading, view, edit, and delete buttons on each book card.',
    showCardProgressLabel: 'Progress bar on grid cards',
    showCardProgressDescription: 'Show the bottom progress bar overlay on covers in grid view.',
    readingCardTitle: 'New book & reading session defaults',
    readingCardDescription: 'Speed up book creation and quick page logging from the dashboard.',
    defaultFormatLabel: 'Default format',
    defaultStatusLabel: 'Default initial status',
    trackReadingTimeLabel: 'Track reading time (minutes)',
    trackReadingTimeDescription:
      'Include the minutes duration field when logging sessions (prepares reading pace analytics).',
    readingSpeedLabel: 'Reading speed (WPM)',
    readingSpeedDescription:
      'Used for reader ETAs and backlog reading hour projections when session duration logs are unavailable.',
    readingSpeedUnit: 'WPM',
    readingSpeedTestAction: 'Take speed test',
    readingSpeedResetAction: 'Reset (250)',
    readingSpeedSavedToast: 'Reading speed updated.',
    confirmationsCardTitle: 'Confirmation dialogs',
    confirmationsCardDescription:
      'Enable or silence individual prompts before destructive or special actions.',
    confirmDeleteReadingLogLabel: 'Ask before deleting a reading session',
    confirmUnlinkSagaBookLabel: 'Ask before unlinking a book from a saga',
    confirmManualAntiqueYearLabel: 'Ask before saving an antique publication year (< 1900)',
    restoreAllConfirmations: 'Restore all confirmations',
    analyticsLayoutCardTitle: 'Analytics Studio Layout',
    analyticsLayoutCardDescription:
      'Choose a layout preset for /stats or reset your widget order and visibility.',
    analyticsPresetLabel: 'Dashboard preset',
    analyticsPresetEditorial: 'Editorial balanced (default)',
    analyticsPresetMinimalist: 'Minimalist focus (4 core widgets)',
    analyticsPresetDeepData: 'Deep library & data',
    analyticsPresetCustom: 'Custom',
    analyticsResetLayoutAction: 'Reset layout',
    analyticsOpenStudioLink: 'Open Studio at /stats',
    ebookReaderCardTitle: 'eBooks & Reader',
    ebookReaderCardDescription:
      'Configure how metadata is merged when attaching digital files and your default reader appearance.',
    ebookMergePolicyLabel: 'Metadata merge policy',
    ebookMergePolicyDescription:
      'Choose how to handle title, author, synopsis, or cover when attaching an EPUB/PDF.',
    ebookMergePolicyAsk: 'Ask every time',
    ebookMergePolicyFillEmpty: 'Auto-fill empty fields only',
    ebookMergePolicyNever: 'Never overwrite metadata',
    ebookPreservePhysicalPagesLabel: 'Always preserve existing physical page count',
    ebookPreservePhysicalPagesDescription:
      'Prevents estimated eBook page counts from replacing your physical edition page count.',
    ebookAutoLogSessionsLabel: 'Automatically log reading sessions from the reader',
    ebookAutoLogSessionsDescription:
      'Saves reading time and pages read to your log when closing or pausing the built-in reader.',
    readerDefaultsHeading: 'Default reader appearance',
    readerThemeLabel: 'Reader theme',
    readerThemeAuto: 'Follow Pawlum',
    readerThemePaper: 'Paper',
    readerThemeSepia: 'Sepia',
    readerThemeNight: 'Night',
    readerThemeMidnight: 'Midnight',
    readerLayoutLabel: 'Layout mode',
    readerLayoutPaginated: 'Paginated',
    readerLayoutScrolled: 'Scrolled',
    readerFontFamilyLabel: 'Font family',
    readerFontSerif: 'Editorial serif',
    readerFontSans: 'Modern sans',
    readerFontMono: 'Monospace',
    readerFontDyslexic: 'High legibility (OpenDyslexic)',
    readerFontSizeLabel: 'Font size',
    readerLineHeightLabel: 'Line height',
    readerMarginLabel: 'Side margins',
    readerAlignLabel: 'Text alignment',
    readerAlignLeft: 'Left',
    readerAlignJustify: 'Justified',
    readerAutoHideHudLabel: 'Auto-hide controls while reading',
    readerAutoHideHudDescription:
      'Automatically hides the top and bottom reader toolbars when turning pages or scrolling.',
    readerResetDefaultsAction: 'Reset reader appearance',
    annualGoalsCardTitle: 'Annual reading goals',
    annualGoalsCardDescription:
      'Set your yearly targets for completed books and pages read. Synced automatically with Dashboard and Analytics.',
    annualGoalsBooksLabel: 'Target books',
    annualGoalsPagesLabel: 'Target pages',
    annualGoalsSaveAction: 'Save goals',
    annualGoalsSavedToast: 'Annual goals saved.',
  },
};
