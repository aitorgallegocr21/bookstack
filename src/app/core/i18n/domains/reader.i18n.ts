export interface ReaderI18n {
  reader: {
    backToLibrary: string;
    backToLibraryAria: string;
    readNowAction: string;
    readNowAria: string;
    loadingBook: string;
    loadingFile: string;
    previousPage: string;
    nextPage: string;
    comicFitPage: string;
    comicFitWidth: string;
    untitledChapter: string;
    errorBookNotFoundTitle: string;
    errorBookNotFoundDesc: string;
    errorFileMissingTitle: string;
    errorFileMissingDesc: string;
    errorLoadFailedTitle: string;
    errorLoadFailedDesc: string;
    attachEbookAction: string;
    retryAction: string;
    viewportAria: string;
    tocTitle: string;
    tocOpenAria: string;
    tocCloseAria: string;
    tocEmpty: string;
    tocActiveChapter: string;
    searchTitle: string;
    searchOpenAria: string;
    searchCloseAria: string;
    searchPlaceholder: string;
    searchInputAria: string;
    searchClearAria: string;
    searchSearching: string;
    searchEmptyPrompt: string;
    searchNoResults: string;
    searchResultsCount: string;
    bookmarksOpenAria: string;
    appearanceOpenAria: string;
    fullscreenEnterAria: string;
    fullscreenExitAria: string;
    hideHudAria: string;
    showHudAria: string;
    minimalProgressAria: string;
    tapHintPaginated: string;
    tapHintScrolled: string;
    tapHintDismissAria: string;
    layoutPaginated: string;
    layoutScrolled: string;
    layoutToggleAria: string;
    columnsSingle: string;
    columnsSpread: string;
    columnsToggleAria: string;
    scrubberAria: string;
    pageProjection: string;
    pageProjectionTooltip: string;
    remainingMinutes: string;
    remainingHoursMinutes: string;
    remainingLessThanMinute: string;
    appearanceTitle: string;
    appearanceCloseAria: string;
    appearanceThemeLabel: string;
    themeAuto: string;
    themePaper: string;
    themeSepia: string;
    themeNight: string;
    themeMidnight: string;
    appearanceLayoutLabel: string;
    appearanceSpreadLabel: string;
    appearanceFontLabel: string;
    fontSerif: string;
    fontSans: string;
    fontMono: string;
    fontDyslexic: string;
    appearanceFontSizeLabel: string;
    appearanceDecreaseFontAria: string;
    appearanceIncreaseFontAria: string;
    appearanceLineHeightLabel: string;
    appearanceDecreaseLineHeightAria: string;
    appearanceIncreaseLineHeightAria: string;
    appearanceMarginsLabel: string;
    marginCompact: string;
    marginBalanced: string;
    marginWide: string;
    appearanceAlignLabel: string;
    alignJustify: string;
    alignLeft: string;
    appearanceAutoHideHudLabel: string;
    appearanceAutoHideHudHint: string;
    appearanceResetAction: string;
    bookmarksTitle: string;
    bookmarksCloseAria: string;
    bookmarksAddCurrent: string;
    bookmarksRemoveCurrent: string;
    bookmarksEmpty: string;
    bookmarksEmptyHint: string;
    bookmarksJumpAria: string;
    bookmarksDeleteAria: string;
    annotationsTabBookmarks: string;
    annotationsTabQuotes: string;
    annotationsTabNotes: string;
    annotationsQuickAddTitle: string;
    annotationsQuickTypeQuote: string;
    annotationsQuickTypeNote: string;
    annotationsQuickPlaceholder: string;
    annotationsQuickSave: string;
    annotationsSavedToast: string;
    selectionPopoverAria: string;
    selectionSaveQuote: string;
    selectionAddNote: string;
    selectionSaveBookmark: string;
    selectionNoteLabel: string;
    selectionNotePlaceholder: string;
    selectionNoteSave: string;
    selectionNoteCancel: string;
    selectionDismissAria: string;
    selectionBookmarkSavedToast: string;
    sessionSavedToast: string;
    sessionSavedPagesOnly: string;
    sessionSavedMinutesOnly: string;
    physicalSyncBanner: string;
    adjustPositionAction: string;
    adjustPositionActiveHint: string;
    confirmPositionAction: string;
    dismissSyncPillAria: string;
    calibrationAnchorsCountSingle: string;
    calibrationAnchorsCount: string;
    calibrationResetAction: string;
    calibrationResetAria: string;
    calibrationResetToast: string;
    speedTestTriggerLabel: string;
    speedTestCurrentWpm: string;
  };
}

export const ES_READER: ReaderI18n = {
  reader: {
    backToLibrary: 'Volver a la biblioteca',
    backToLibraryAria: 'Volver a la biblioteca de libros',
    readNowAction: 'Leer ahora',
    readNowAria: 'Abrir libro en el lector integrado',
    loadingBook: 'Preparando libro…',
    loadingFile: 'Abriendo archivo local…',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    comicFitPage: 'Ajustar al alto',
    comicFitWidth: 'Ajustar al ancho',
    untitledChapter: 'Inicio',
    errorBookNotFoundTitle: 'Libro no encontrado',
    errorBookNotFoundDesc:
      'No hemos encontrado este libro en tu biblioteca local. Es posible que haya sido eliminado.',
    errorFileMissingTitle: 'Archivo eBook no disponible',
    errorFileMissingDesc:
      'Este libro no tiene un archivo digital adjunto en este dispositivo (por ejemplo, tras restaurar una copia ligera). Adjunta el archivo para leerlo aquí.',
    errorLoadFailedTitle: 'No se pudo abrir el eBook',
    errorLoadFailedDesc:
      'El archivo digital parece estar dañado, protegido con DRM o no es compatible con el lector.',
    attachEbookAction: 'Adjuntar archivo eBook',
    retryAction: 'Reintentar',
    viewportAria: 'Visor de lectura de eBook',
    tocTitle: 'Índice',
    tocOpenAria: 'Abrir índice de capítulos',
    tocCloseAria: 'Cerrar índice de capítulos',
    tocEmpty: 'Este libro no incluye un índice de capítulos.',
    tocActiveChapter: 'Capítulo actual',
    searchTitle: 'Buscar en el libro',
    searchOpenAria: 'Buscar texto en el libro',
    searchCloseAria: 'Cerrar búsqueda',
    searchPlaceholder: 'Buscar palabra o frase…',
    searchInputAria: 'Texto a buscar en el libro',
    searchClearAria: 'Limpiar búsqueda',
    searchSearching: 'Buscando coincidencias…',
    searchEmptyPrompt: 'Escribe al menos 2 caracteres para buscar en todo el libro.',
    searchNoResults: 'No se encontraron coincidencias.',
    searchResultsCount: '{count} coincidencias',
    bookmarksOpenAria: 'Marcadores',
    appearanceOpenAria: 'Apariencia y tipografía',
    fullscreenEnterAria: 'Entrar en pantalla completa',
    fullscreenExitAria: 'Salir de pantalla completa',
    hideHudAria: 'Ocultar menú',
    showHudAria: 'Mostrar menú',
    minimalProgressAria: 'Progreso de lectura',
    tapHintPaginated: 'Toca los bordes para pasar página · Toca el centro para el menú',
    tapHintScrolled: 'Toca la pantalla para mostrar u ocultar el menú',
    tapHintDismissAria: 'Cerrar ayuda rápida',
    layoutPaginated: 'Paginado',
    layoutScrolled: 'Scroll',
    layoutToggleAria: 'Cambiar entre lectura paginada y scroll continuo',
    columnsSingle: '1 col.',
    columnsSpread: '2 cols.',
    columnsToggleAria: 'Cambiar entre una o dos columnas en escritorio',
    scrubberAria: 'Progreso de lectura del libro',
    pageProjection: '~pág. {current} / {total}',
    pageProjectionTooltip: 'Página física estimada proporcionalmente según tu progreso en el eBook',
    remainingMinutes: '~{minutes} min restantes',
    remainingHoursMinutes: '~{hours} h {minutes} min restantes',
    remainingLessThanMinute: '< 1 min restante',
    appearanceTitle: 'Apariencia de lectura',
    appearanceCloseAria: 'Cerrar panel de apariencia',
    appearanceThemeLabel: 'Tema',
    themeAuto: 'Seguir a Pawlum',
    themePaper: 'Papel',
    themeSepia: 'Sepia',
    themeNight: 'Noche',
    themeMidnight: 'OLED puro',
    appearanceLayoutLabel: 'Diseño',
    appearanceSpreadLabel: 'Columnas en escritorio',
    appearanceFontLabel: 'Tipografía',
    fontSerif: 'Serif editorial',
    fontSans: 'Sans limpia',
    fontMono: 'Monoespaciada',
    fontDyslexic: 'OpenDyslexic',
    appearanceFontSizeLabel: 'Tamaño de letra',
    appearanceDecreaseFontAria: 'Reducir tamaño de letra',
    appearanceIncreaseFontAria: 'Aumentar tamaño de letra',
    appearanceLineHeightLabel: 'Interlineado',
    appearanceDecreaseLineHeightAria: 'Reducir interlineado',
    appearanceIncreaseLineHeightAria: 'Aumentar interlineado',
    appearanceMarginsLabel: 'Márgenes / Ancho de lectura',
    marginCompact: 'Compacto',
    marginBalanced: 'Equilibrado',
    marginWide: 'Amplio',
    appearanceAlignLabel: 'Alineación del texto',
    alignJustify: 'Justificado',
    alignLeft: 'Izquierda',
    appearanceAutoHideHudLabel: 'Ocultar controles al leer',
    appearanceAutoHideHudHint: 'Oculta las barras al pasar de página o desplazarte.',
    appearanceResetAction: 'Restablecer valores',
    bookmarksTitle: 'Marcadores',
    bookmarksCloseAria: 'Cerrar marcadores',
    bookmarksAddCurrent: 'Marcar página',
    bookmarksRemoveCurrent: 'Quitar marcador',
    bookmarksEmpty: 'Aún no tienes marcadores guardados en este libro.',
    bookmarksEmptyHint:
      'Pulsa «Marcar página» para guardar tu posición exacta y volver cuando quieras.',
    bookmarksJumpAria: 'Ir al marcador',
    bookmarksDeleteAria: 'Eliminar marcador',
    annotationsTabBookmarks: 'Marcadores',
    annotationsTabQuotes: 'Citas',
    annotationsTabNotes: 'Notas',
    annotationsQuickAddTitle: 'Guardar cita o nota en esta posición',
    annotationsQuickTypeQuote: 'Cita',
    annotationsQuickTypeNote: 'Nota',
    annotationsQuickPlaceholder: 'Escribe una cita o nota rápida de esta página...',
    annotationsQuickSave: 'Guardar',
    annotationsSavedToast: 'Anotación guardada en tu biblioteca',
    selectionPopoverAria: 'Acciones para el texto seleccionado',
    selectionSaveQuote: 'Cita',
    selectionAddNote: 'Nota',
    selectionSaveBookmark: 'Marcador',
    selectionNoteLabel: 'Comentario opcional',
    selectionNotePlaceholder: 'Añade un comentario opcional sobre este pasaje…',
    selectionNoteSave: 'Guardar',
    selectionNoteCancel: 'Cancelar',
    selectionDismissAria: 'Cerrar menú de selección',
    selectionBookmarkSavedToast: 'Marcador guardado en tu biblioteca',
    sessionSavedToast: 'Sesión guardada: +{pages} págs · {minutes} min',
    sessionSavedPagesOnly: 'Sesión guardada: +{pages} págs',
    sessionSavedMinutesOnly: 'Sesión guardada: {minutes} min',
    physicalSyncBanner: 'Sincronizado con pág. {page} ({percent}%)',
    adjustPositionAction: 'Ajustar sin contar',
    adjustPositionActiveHint: 'Modo ajuste: navega a tu capítulo exacto sin registrar lectura',
    confirmPositionAction: 'Fijar aquí',
    dismissSyncPillAria: 'Descartar aviso de sincronización',
    calibrationAnchorsCountSingle: '1 ancla',
    calibrationAnchorsCount: '{count} anclas',
    calibrationResetAction: 'Restablecer',
    calibrationResetAria: 'Restablecer calibración de páginas del eBook',
    calibrationResetToast: 'Calibración de páginas restablecida',
    speedTestTriggerLabel: 'Test de velocidad',
    speedTestCurrentWpm: '{wpm} PPM',
  },
};

export const EN_READER: ReaderI18n = {
  reader: {
    backToLibrary: 'Back to Library',
    backToLibraryAria: 'Back to book library',
    readNowAction: 'Read now',
    readNowAria: 'Open book in integrated reader',
    loadingBook: 'Preparing book…',
    loadingFile: 'Opening local file…',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    comicFitPage: 'Fit height',
    comicFitWidth: 'Fit width',
    untitledChapter: 'Beginning',
    errorBookNotFoundTitle: 'Book not found',
    errorBookNotFoundDesc:
      'We could not find this book in your local library. It may have been deleted.',
    errorFileMissingTitle: 'eBook file unavailable',
    errorFileMissingDesc:
      'This book does not have an attached eBook file on this device (for example, after restoring a lightweight backup). Attach the file to read it here.',
    errorLoadFailedTitle: 'Could not open eBook',
    errorLoadFailedDesc:
      'The digital file appears to be corrupted, DRM-protected, or unsupported by the reader.',
    attachEbookAction: 'Attach eBook file',
    retryAction: 'Retry',
    viewportAria: 'eBook reader viewport',
    tocTitle: 'Table of Contents',
    tocOpenAria: 'Open table of contents',
    tocCloseAria: 'Close table of contents',
    tocEmpty: 'This book does not include a table of contents.',
    tocActiveChapter: 'Current chapter',
    searchTitle: 'Search in book',
    searchOpenAria: 'Search text in book',
    searchCloseAria: 'Close search',
    searchPlaceholder: 'Search word or phrase…',
    searchInputAria: 'Text to search in book',
    searchClearAria: 'Clear search',
    searchSearching: 'Searching matches…',
    searchEmptyPrompt: 'Type at least 2 characters to search the entire book.',
    searchNoResults: 'No matches found.',
    searchResultsCount: '{count} matches',
    bookmarksOpenAria: 'Bookmarks',
    appearanceOpenAria: 'Appearance and typography',
    fullscreenEnterAria: 'Enter fullscreen',
    fullscreenExitAria: 'Exit fullscreen',
    hideHudAria: 'Hide menu',
    showHudAria: 'Show menu',
    minimalProgressAria: 'Reading progress',
    tapHintPaginated: 'Tap edges to turn pages · Tap center for menu',
    tapHintScrolled: 'Tap screen to show or hide menu',
    tapHintDismissAria: 'Dismiss quick tip',
    layoutPaginated: 'Paginated',
    layoutScrolled: 'Scroll',
    layoutToggleAria: 'Switch between paginated and continuous scroll mode',
    columnsSingle: '1 col',
    columnsSpread: '2 cols',
    columnsToggleAria: 'Switch between single or two-column desktop spread',
    scrubberAria: 'Book reading progress',
    pageProjection: '~p. {current} / {total}',
    pageProjectionTooltip: 'Physical page estimated proportionally from your eBook progress',
    remainingMinutes: '~{minutes} min left',
    remainingHoursMinutes: '~{hours}h {minutes}m left',
    remainingLessThanMinute: '< 1 min left',
    appearanceTitle: 'Reading appearance',
    appearanceCloseAria: 'Close appearance panel',
    appearanceThemeLabel: 'Theme',
    themeAuto: 'Follow Pawlum',
    themePaper: 'Day Paper',
    themeSepia: 'Warm Sepia',
    themeNight: 'Editorial Night',
    themeMidnight: 'Pure OLED',
    appearanceLayoutLabel: 'Layout',
    appearanceSpreadLabel: 'Desktop columns',
    appearanceFontLabel: 'Font family',
    fontSerif: 'Editorial Serif',
    fontSans: 'Clean Sans',
    fontMono: 'Monospace',
    fontDyslexic: 'OpenDyslexic',
    appearanceFontSizeLabel: 'Font size',
    appearanceDecreaseFontAria: 'Decrease font size',
    appearanceIncreaseFontAria: 'Increase font size',
    appearanceLineHeightLabel: 'Line height',
    appearanceDecreaseLineHeightAria: 'Decrease line height',
    appearanceIncreaseLineHeightAria: 'Increase line height',
    appearanceMarginsLabel: 'Margins / Reading width',
    marginCompact: 'Compact',
    marginBalanced: 'Balanced',
    marginWide: 'Wide',
    appearanceAlignLabel: 'Text alignment',
    alignJustify: 'Justify',
    alignLeft: 'Left',
    appearanceAutoHideHudLabel: 'Auto-hide controls while reading',
    appearanceAutoHideHudHint: 'Hides the toolbars when turning pages or scrolling.',
    appearanceResetAction: 'Reset to defaults',
    bookmarksTitle: 'Bookmarks',
    bookmarksCloseAria: 'Close bookmarks',
    bookmarksAddCurrent: 'Bookmark page',
    bookmarksRemoveCurrent: 'Remove bookmark',
    bookmarksEmpty: 'No bookmarks saved for this book yet.',
    bookmarksEmptyHint: 'Tap "Bookmark page" to save your exact spot and jump back anytime.',
    bookmarksJumpAria: 'Jump to bookmark',
    bookmarksDeleteAria: 'Delete bookmark',
    annotationsTabBookmarks: 'Bookmarks',
    annotationsTabQuotes: 'Quotes',
    annotationsTabNotes: 'Notes',
    annotationsQuickAddTitle: 'Save quote or note at this location',
    annotationsQuickTypeQuote: 'Quote',
    annotationsQuickTypeNote: 'Note',
    annotationsQuickPlaceholder: 'Write a quick quote or note for this page...',
    annotationsQuickSave: 'Save',
    annotationsSavedToast: 'Annotation saved to your library',
    selectionPopoverAria: 'Actions for selected text',
    selectionSaveQuote: 'Quote',
    selectionAddNote: 'Note',
    selectionSaveBookmark: 'Bookmark',
    selectionNoteLabel: 'Optional comment',
    selectionNotePlaceholder: 'Add an optional comment for this passage…',
    selectionNoteSave: 'Save',
    selectionNoteCancel: 'Cancel',
    selectionDismissAria: 'Close selection menu',
    selectionBookmarkSavedToast: 'Bookmark saved to your library',
    sessionSavedToast: 'Session saved: +{pages} pages · {minutes} min',
    sessionSavedPagesOnly: 'Session saved: +{pages} pages',
    sessionSavedMinutesOnly: 'Session saved: {minutes} min',
    physicalSyncBanner: 'Synced to p. {page} ({percent}%)',
    adjustPositionAction: 'Adjust without logging',
    adjustPositionActiveHint: 'Adjust mode: navigate to your exact chapter without logging pages',
    confirmPositionAction: 'Set here',
    dismissSyncPillAria: 'Dismiss sync notice',
    calibrationAnchorsCountSingle: '1 anchor',
    calibrationAnchorsCount: '{count} anchors',
    calibrationResetAction: 'Reset',
    calibrationResetAria: 'Reset eBook page calibration',
    calibrationResetToast: 'Page calibration reset',
    speedTestTriggerLabel: 'Speed test',
    speedTestCurrentWpm: '{wpm} WPM',
  },
};
