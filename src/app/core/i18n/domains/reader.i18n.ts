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
    progressLabel: string;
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
    toggleHudAria: string;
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
    layoutPaginated: string;
    layoutScrolled: string;
    layoutToggleAria: string;
    columnsSingle: string;
    columnsSpread: string;
    columnsToggleAria: string;
    scrubberAria: string;
    pageProjection: string;
    remainingMinutes: string;
    remainingHoursMinutes: string;
    remainingLessThanMinute: string;
    previousChapter: string;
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
    progressLabel: 'Progreso',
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
    toggleHudAria: 'Mostrar u ocultar controles del lector',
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
    layoutPaginated: 'Paginado',
    layoutScrolled: 'Scroll',
    layoutToggleAria: 'Cambiar entre lectura paginada y scroll continuo',
    columnsSingle: '1 col.',
    columnsSpread: '2 cols.',
    columnsToggleAria: 'Cambiar entre una o dos columnas en escritorio',
    scrubberAria: 'Progreso de lectura del libro',
    pageProjection: 'pág. {current} / {total}',
    remainingMinutes: '~{minutes} min restantes',
    remainingHoursMinutes: '~{hours} h {minutes} min restantes',
    remainingLessThanMinute: '< 1 min restante',
    previousChapter: 'Capítulo',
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
    progressLabel: 'Progress',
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
    toggleHudAria: 'Show or hide reader controls',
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
    layoutPaginated: 'Paginated',
    layoutScrolled: 'Scroll',
    layoutToggleAria: 'Switch between paginated and continuous scroll mode',
    columnsSingle: '1 col',
    columnsSpread: '2 cols',
    columnsToggleAria: 'Switch between single or two-column desktop spread',
    scrubberAria: 'Book reading progress',
    pageProjection: 'p. {current} / {total}',
    remainingMinutes: '~{minutes} min left',
    remainingHoursMinutes: '~{hours}h {minutes}m left',
    remainingLessThanMinute: '< 1 min left',
    previousChapter: 'Chapter',
  },
};
