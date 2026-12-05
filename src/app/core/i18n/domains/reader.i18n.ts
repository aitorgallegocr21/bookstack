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
  },
};
