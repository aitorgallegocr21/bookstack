export interface BooksDetailI18n {
  bookDetail: {
    closeModalAria: string;
    coverAltPrefix: string;
    progress: string;
    ebookSyncLabel: string;
    ebookSyncTooltip: string;
    logReading: string;
    logReadingButton: string;
    editBook: string;
    detailsHeading: string;
    synopsisHeading: string;
    notesHeading: string;
    readMoreSynopsis: string;
    readLessSynopsis: string;
    isbn: string;
    publisher: string;
    year: string;
    series: string;
    genres: string;
    filterByGenreAria: string;
    chapters: string;
    characters: string;
    readingDates: string;
    startPrefix: string;
    endPrefix: string;
    sessionsTitle: string;
    showMore: string;
    showLess: string;
    noSessions: string;
    pagesReadSuffix: string;
    minutesUnit: string;
    editSessionTitle: string;
    deleteSessionTitle: string;
    editAction: string;
    deleteAction: string;
    volumePrefix: string;
    discardReasonHeading: string;
    discardedBannerText: string;
    reconsiderToPendingAction: string;
    startRereadAction: string;
    startRereadAria: string;
    readCountSuffix: string;
    rereadStartedToast: string;
    pastReadsHeading: string;
    pastReadsCountSuffix: string;
    pastReadNumberPrefix: string;
    pastReadStartLabel: string;
    pastReadFinishLabel: string;
    pastReadRatingLabel: string;
    pastReadNotesLabel: string;
    pastReadNotesPlaceholder: string;
    pastReadSaveAction: string;
    pastReadCancelAction: string;
    pastReadEditAria: string;
    pastReadDeleteAria: string;
    pastReadDeleteConfirmTitle: string;
    pastReadDeleteConfirmMessage: string;
    pastReadFinishRequiredError: string;
    shelves: string;
    filterByShelfAria: string;
    lentBannerTitle: string;
    lentSincePrefix: string;
    markAsReturned: string;
    lendBookAction: string;
    lendFormTitle: string;
    borrowerLabel: string;
    borrowerPlaceholder: string;
    lentDateLabel: string;
    loanNotesLabel: string;
    loanNotesPlaceholder: string;
    saveLoanAction: string;
    cancelLoanAction: string;
    lentToast: string;
    returnedToast: string;
  };
  annotations: {
    sectionTitle: string;
    addAction: string;
    filterAll: string;
    filterQuotes: string;
    filterNotes: string;
    filterBookmarks: string;
    typeLabel: string;
    typeQuote: string;
    typeNote: string;
    typeBookmark: string;
    contentLabel: string;
    contentPlaceholder: string;
    commentaryLabel: string;
    commentaryPlaceholder: string;
    pageNumberLabel: string;
    pageNumberPlaceholder: string;
    chapterLabel: string;
    chapterPlaceholder: string;
    saveAction: string;
    updateAction: string;
    cancelAction: string;
    emptyAll: string;
    emptyFiltered: string;
    favoriteAddAria: string;
    favoriteRemoveAria: string;
    editAria: string;
    deleteAria: string;
    deleteConfirmTitle: string;
    deleteConfirmMessage: string;
    goToReaderAction: string;
    exportQuoteCardAction: string;
    pagePrefix: string;
    errorContentRequired: string;
    errorInvalidPage: string;
  };
  readingLog: {
    badge: string;
    editTitle: string;
    createTitle: string;
    closeAria: string;
    date: string;
    dateInvalidBoundsError: string;
    pagesRead: string;
    timeMinutes: string;
    notes: string;
  };
  ebookAttach: {
    badge: string;
    createTitle: string;
    attachTitle: string;
    replaceTitle: string;
    closeModalAria: string;
    dropzoneTitle: string;
    dropzoneSubtitle: string;
    dropzoneFormats: string;
    selectFileAction: string;
    extractingLabel: string;
    errorUnsupportedFormat: string;
    errorDrmProtected: string;
    errorExtractionFailed: string;
    attachedSectionTitle: string;
    formatLabel: string;
    noFileAttached: string;
    attachAction: string;
    replaceAction: string;
    removeAction: string;
    importFromEbookAction: string;
    stagedEbookPrefix: string;
    clearStagedAria: string;
    confirmReplaceTitle: string;
    confirmReplaceMessage: string;
    confirmRemoveTitle: string;
    confirmRemoveMessage: string;
    diffSectionTitle: string;
    diffSubtitle: string;
    currentLabel: string;
    fromEbookLabel: string;
    emptyValue: string;
    physicalPreservedBadge: string;
    selectEmptyOnly: string;
    selectAll: string;
    attachFileOnly: string;
    fieldLabels: {
      coverUrl: string;
      title: string;
      author: string;
      totalPages: string;
      isbn: string;
      publisher: string;
      publicationYear: string;
      genres: string;
      series: string;
      synopsis: string;
    };
    pageStrategyTitle: string;
    pageStrategySubtitle: string;
    strategyEstimateLabel: string;
    strategyEstimateDesc: string;
    strategyManualLabel: string;
    strategyManualDesc: string;
    strategyManualPlaceholder: string;
    strategyLookupLabel: string;
    strategyLookupDesc: string;
    strategyLookupOfflineHint: string;
    confirmCreateAction: string;
    confirmAttachAction: string;
    confirmReplaceAction: string;
    catalogBadgeAria: string;
  };
  quoteCard: {
    title: string;
    subtitle: string;
    closeLabel: string;
    styleLabel: string;
    styles: {
      'editorial-light': string;
      'editorial-dark': string;
      'cover-tint': string;
      'warm-paper': string;
    };
    aspectRatioLabel: string;
    aspectRatios: {
      '1:1': string;
      '4:5': string;
      '9:16': string;
    };
    optionsLabel: string;
    showCoverLabel: string;
    showLocationLabel: string;
    showWatermarkLabel: string;
    downloadPng: string;
    copyImage: string;
    copiedFeedback: string;
    pagePrefix: string;
  };
}

export const ES_BOOKS_DETAIL: BooksDetailI18n = {
  bookDetail: {
    closeModalAria: 'Cerrar modal',
    coverAltPrefix: 'Portada de',
    progress: 'Progreso',
    ebookSyncLabel: 'Sincronización eBook',
    ebookSyncTooltip:
      'Progreso del eBook proyectado proporcionalmente sobre las páginas físicas del libro',
    logReading: 'Registrar lectura',
    logReadingButton: '+ Registrar lectura',
    editBook: 'Editar libro',
    detailsHeading: 'Detalles del libro',
    synopsisHeading: 'Sinopsis',
    notesHeading: 'Notas personales',
    readMoreSynopsis: 'Leer más',
    readLessSynopsis: 'Leer menos',
    isbn: 'ISBN',
    publisher: 'Editorial',
    year: 'Año',
    series: 'Saga / serie',
    genres: 'Géneros y etiquetas',
    filterByGenreAria: 'Filtrar biblioteca por género',
    chapters: 'Capítulos',
    characters: 'Caracteres',
    readingDates: 'Fechas de lectura',
    startPrefix: 'Inicio:',
    endPrefix: 'Fin:',
    sessionsTitle: 'Sesiones de lectura',
    showMore: 'Ver más',
    showLess: 'Ver menos',
    noSessions: 'Sin sesiones registradas para este libro.',
    pagesReadSuffix: 'páginas leídas',
    minutesUnit: 'min',
    editSessionTitle: 'Editar sesión',
    deleteSessionTitle: 'Borrar sesión',
    editAction: 'Editar',
    deleteAction: 'Borrar',
    volumePrefix: 'Vol.',
    discardReasonHeading: 'Motivo de descarte',
    discardedBannerText: 'Este libro está descartado y oculto de tu biblioteca activa.',
    reconsiderToPendingAction: 'Reconsiderar y mover a Por leer',
    startRereadAction: 'Iniciar relectura',
    startRereadAria: 'Iniciar relectura archivando la lectura actual',
    readCountSuffix: 'lecturas',
    rereadStartedToast: 'Relectura iniciada. Lectura anterior guardada en el historial.',
    pastReadsHeading: 'Historial de lecturas',
    pastReadsCountSuffix: 'anteriores',
    pastReadNumberPrefix: 'Lectura #',
    pastReadStartLabel: 'Inicio',
    pastReadFinishLabel: 'Fin',
    pastReadRatingLabel: 'Valoración',
    pastReadNotesLabel: 'Notas de esta lectura',
    pastReadNotesPlaceholder: 'Impresiones o contexto de esta lectura...',
    pastReadSaveAction: 'Guardar cambios',
    pastReadCancelAction: 'Cancelar',
    pastReadEditAria: 'Editar lectura pasada',
    pastReadDeleteAria: 'Eliminar lectura pasada',
    pastReadDeleteConfirmTitle: '¿Eliminar lectura del historial?',
    pastReadDeleteConfirmMessage: 'Se eliminará esta lectura pasada de las estadísticas anuales.',
    pastReadFinishRequiredError: 'La fecha de finalización es obligatoria.',
    shelves: 'Estanterías',
    filterByShelfAria: 'Filtrar por estantería',
    lentBannerTitle: 'Prestado a',
    lentSincePrefix: 'desde',
    markAsReturned: 'Marcar como devuelto',
    lendBookAction: 'Prestar libro',
    lendFormTitle: 'Registrar préstamo físico',
    borrowerLabel: 'Prestado a',
    borrowerPlaceholder: 'Nombre de la persona...',
    lentDateLabel: 'Fecha de préstamo',
    loanNotesLabel: 'Notas (opcional)',
    loanNotesPlaceholder: 'Ej. Edición de tapa dura...',
    saveLoanAction: 'Guardar préstamo',
    cancelLoanAction: 'Cancelar',
    lentToast: 'Préstamo registrado.',
    returnedToast: 'Libro marcado como devuelto.',
  },
  annotations: {
    sectionTitle: 'Anotaciones y citas',
    addAction: '+ Añadir anotación',
    filterAll: 'Todas',
    filterQuotes: 'Citas',
    filterNotes: 'Notas',
    filterBookmarks: 'Marcadores',
    typeLabel: 'Tipo',
    typeQuote: 'Cita',
    typeNote: 'Nota',
    typeBookmark: 'Marcador',
    contentLabel: 'Contenido',
    contentPlaceholder: 'Escribe una cita textual, nota personal o referencia...',
    commentaryLabel: 'Comentario personal',
    commentaryPlaceholder: 'Reflexión o contexto opcional...',
    pageNumberLabel: 'Página',
    pageNumberPlaceholder: 'Ej. 142',
    chapterLabel: 'Capítulo',
    chapterPlaceholder: 'Ej. Cap. 7',
    saveAction: 'Guardar anotación',
    updateAction: 'Actualizar anotación',
    cancelAction: 'Cancelar',
    emptyAll: 'Aún no hay citas, notas ni marcadores para este libro.',
    emptyFiltered: 'No hay anotaciones en esta categoría.',
    favoriteAddAria: 'Marcar como favorita',
    favoriteRemoveAria: 'Quitar de favoritas',
    editAria: 'Editar anotación',
    deleteAria: 'Eliminar anotación',
    deleteConfirmTitle: '¿Eliminar anotación?',
    deleteConfirmMessage: 'Esta acción eliminará permanentemente la anotación seleccionada.',
    goToReaderAction: 'Ir al lector',
    exportQuoteCardAction: 'Tarjeta',
    pagePrefix: 'p.',
    errorContentRequired: 'El contenido no puede estar vacío.',
    errorInvalidPage: 'Introduce un número de página válido.',
  },
  readingLog: {
    badge: 'Sesión de lectura',
    editTitle: 'Editar sesión',
    createTitle: 'Registrar lectura',
    closeAria: 'Cerrar editor',
    date: 'Fecha',
    dateInvalidBoundsError: 'La fecha debe estar entre 1900 y {max}.',
    pagesRead: 'Páginas leídas',
    timeMinutes: 'Tiempo (min)',
    notes: 'Notas',
  },
  ebookAttach: {
    badge: 'Archivo eBook',
    createTitle: 'Importar libro desde eBook',
    attachTitle: 'Adjuntar eBook al libro',
    replaceTitle: 'Reemplazar archivo eBook',
    closeModalAria: 'Cerrar modal de eBook',
    dropzoneTitle: 'Arrastra tu archivo eBook aquí',
    dropzoneSubtitle: 'o pulsa para elegir un archivo desde tu dispositivo',
    dropzoneFormats: 'Formatos compatibles: EPUB, MOBI, AZW3, KF8, FB2 y CBZ',
    selectFileAction: 'Seleccionar archivo',
    extractingLabel: 'Analizando metadatos del eBook...',
    errorUnsupportedFormat:
      'Formato no compatible. Usa un archivo EPUB, MOBI, AZW3, KF8, FB2 o CBZ.',
    errorDrmProtected:
      'Este archivo tiene protección DRM y no puede leerse ni importarse en Pawlum.',
    errorExtractionFailed:
      'No se pudieron extraer los metadatos de este archivo. Comprueba que no esté dañado.',
    attachedSectionTitle: 'Archivo eBook vinculado',
    formatLabel: 'Formato',
    noFileAttached: 'No hay ningún archivo eBook vinculado a este libro.',
    attachAction: 'Adjuntar eBook',
    replaceAction: 'Reemplazar eBook',
    removeAction: 'Quitar archivo eBook',
    importFromEbookAction: 'Importar desde archivo eBook',
    stagedEbookPrefix: 'eBook listo para vincular:',
    clearStagedAria: 'Quitar eBook preparado',
    confirmReplaceTitle: '¿Reemplazar archivo eBook?',
    confirmReplaceMessage:
      'El archivo eBook anterior se sustituirá por el nuevo archivo que selecciones.',
    confirmRemoveTitle: '¿Quitar archivo eBook?',
    confirmRemoveMessage:
      'Se eliminará el archivo binario del eBook, pero la ficha del libro, su portada, tu progreso y las sesiones de lectura se conservarán intactos.',
    diffSectionTitle: 'Comparativa de metadatos',
    diffSubtitle: 'Marca los campos que quieras aplicar desde el archivo eBook:',
    currentLabel: 'Actual',
    fromEbookLabel: 'Desde eBook',
    emptyValue: 'Vacío',
    physicalPreservedBadge: 'Páginas físicas conservadas',
    selectEmptyOnly: 'Solo campos vacíos',
    selectAll: 'Seleccionar todo',
    attachFileOnly: 'Solo adjuntar archivo (sin metadatos)',
    fieldLabels: {
      coverUrl: 'Portada',
      title: 'Título',
      author: 'Autor',
      totalPages: 'Páginas totales',
      isbn: 'ISBN',
      publisher: 'Editorial',
      publicationYear: 'Año',
      genres: 'Géneros',
      series: 'Saga / Serie',
      synopsis: 'Sinopsis',
    },
    pageStrategyTitle: 'Estrategia de páginas totales',
    pageStrategySubtitle: 'Elige cómo definir el número de páginas de este nuevo libro:',
    strategyEstimateLabel: 'Usar estimación del eBook',
    strategyEstimateDesc: 'Aplica la estimación calculada desde el archivo ({pages} págs.).',
    strategyManualLabel: 'Introducir páginas de edición física',
    strategyManualDesc: 'Escribe manualmente las páginas de tu edición en papel.',
    strategyManualPlaceholder: 'Ej. 384',
    strategyLookupLabel: 'Buscar edición física online',
    strategyLookupDesc:
      'Consulta las fuentes online con el ISBN o título extraído manteniendo el eBook adjunto.',
    strategyLookupOfflineHint: 'No disponible en modo sin conexión.',
    confirmCreateAction: 'Usar eBook en el formulario',
    confirmAttachAction: 'Adjuntar eBook',
    confirmReplaceAction: 'Reemplazar eBook',
    catalogBadgeAria: 'Tiene archivo eBook adjunto:',
  },
  quoteCard: {
    title: 'Exportar tarjeta de cita',
    subtitle: 'Genera una imagen PNG local lista para compartir, sin conexión ni envíos externos.',
    closeLabel: 'Cerrar vista previa',
    styleLabel: 'Estilo editorial',
    styles: {
      'editorial-light': 'Editorial claro',
      'editorial-dark': 'Editorial oscuro',
      'cover-tint': 'Tono de portada',
      'warm-paper': 'Papel cálido',
    },
    aspectRatioLabel: 'Formato',
    aspectRatios: {
      '1:1': '1:1 Cuadrado',
      '4:5': '4:5 Post',
      '9:16': '9:16 Historia',
    },
    optionsLabel: 'Opciones de tarjeta',
    showCoverLabel: 'Incluir portada',
    showLocationLabel: 'Mostrar ubicación',
    showWatermarkLabel: 'Marca Pawlum',
    downloadPng: 'Descargar PNG',
    copyImage: 'Copiar imagen',
    copiedFeedback: 'Imagen copiada',
    pagePrefix: 'p.',
  },
};

export const EN_BOOKS_DETAIL: BooksDetailI18n = {
  bookDetail: {
    closeModalAria: 'Close modal',
    coverAltPrefix: 'Cover of',
    progress: 'Progress',
    ebookSyncLabel: 'eBook sync',
    ebookSyncTooltip: 'eBook progress projected proportionally onto the book’s physical pages',
    logReading: 'Log reading',
    logReadingButton: '+ Log reading',
    editBook: 'Edit book',
    detailsHeading: 'Book details',
    synopsisHeading: 'Synopsis',
    notesHeading: 'Personal notes',
    readMoreSynopsis: 'Read more',
    readLessSynopsis: 'Show less',
    isbn: 'ISBN',
    publisher: 'Publisher',
    year: 'Year',
    series: 'Series / saga',
    genres: 'Genres & tags',
    filterByGenreAria: 'Filter library by genre',
    chapters: 'Chapters',
    characters: 'Characters',
    readingDates: 'Reading dates',
    startPrefix: 'Start:',
    endPrefix: 'End:',
    sessionsTitle: 'Reading sessions',
    showMore: 'Show more',
    showLess: 'Show less',
    noSessions: 'No reading sessions logged for this book.',
    pagesReadSuffix: 'pages read',
    minutesUnit: 'min',
    editSessionTitle: 'Edit session',
    deleteSessionTitle: 'Delete session',
    editAction: 'Edit',
    deleteAction: 'Delete',
    volumePrefix: 'Vol.',
    discardReasonHeading: 'Discard reason',
    discardedBannerText: 'This book is discarded and hidden from your active library.',
    reconsiderToPendingAction: 'Reconsider & move to To read',
    startRereadAction: 'Start reread',
    startRereadAria: 'Start reread and archive current completion',
    readCountSuffix: 'reads',
    rereadStartedToast: 'Reread started. Previous completion archived in history.',
    pastReadsHeading: 'Past reads history',
    pastReadsCountSuffix: 'previous',
    pastReadNumberPrefix: 'Read #',
    pastReadStartLabel: 'Started',
    pastReadFinishLabel: 'Finished',
    pastReadRatingLabel: 'Rating',
    pastReadNotesLabel: 'Read notes',
    pastReadNotesPlaceholder: 'Thoughts or context from this read...',
    pastReadSaveAction: 'Save changes',
    pastReadCancelAction: 'Cancel',
    pastReadEditAria: 'Edit past read',
    pastReadDeleteAria: 'Delete past read',
    pastReadDeleteConfirmTitle: 'Remove past read?',
    pastReadDeleteConfirmMessage: 'This past read will be removed from annual statistics.',
    pastReadFinishRequiredError: 'Finish date is required.',
    shelves: 'Shelves',
    filterByShelfAria: 'Filter by shelf',
    lentBannerTitle: 'Lent to',
    lentSincePrefix: 'since',
    markAsReturned: 'Mark as returned',
    lendBookAction: 'Lend book',
    lendFormTitle: 'Log physical loan',
    borrowerLabel: 'Lent to',
    borrowerPlaceholder: 'Borrower name...',
    lentDateLabel: 'Lent date',
    loanNotesLabel: 'Notes (optional)',
    loanNotesPlaceholder: 'e.g. Hardcover edition...',
    saveLoanAction: 'Save loan',
    cancelLoanAction: 'Cancel',
    lentToast: 'Loan saved.',
    returnedToast: 'Book marked as returned.',
  },
  annotations: {
    sectionTitle: 'Annotations & quotes',
    addAction: '+ Add annotation',
    filterAll: 'All',
    filterQuotes: 'Quotes',
    filterNotes: 'Notes',
    filterBookmarks: 'Bookmarks',
    typeLabel: 'Type',
    typeQuote: 'Quote',
    typeNote: 'Note',
    typeBookmark: 'Bookmark',
    contentLabel: 'Content',
    contentPlaceholder: 'Write a quote, personal note, or bookmark label...',
    commentaryLabel: 'Personal commentary',
    commentaryPlaceholder: 'Optional thought or context...',
    pageNumberLabel: 'Page',
    pageNumberPlaceholder: 'e.g. 142',
    chapterLabel: 'Chapter',
    chapterPlaceholder: 'e.g. Ch. 7',
    saveAction: 'Save annotation',
    updateAction: 'Update annotation',
    cancelAction: 'Cancel',
    emptyAll: 'No quotes, notes, or bookmarks saved for this book yet.',
    emptyFiltered: 'No annotations in this category.',
    favoriteAddAria: 'Mark as favorite',
    favoriteRemoveAria: 'Remove from favorites',
    editAria: 'Edit annotation',
    deleteAria: 'Delete annotation',
    deleteConfirmTitle: 'Delete annotation?',
    deleteConfirmMessage: 'This will permanently delete the selected annotation.',
    goToReaderAction: 'Go to reader',
    exportQuoteCardAction: 'Quote card',
    pagePrefix: 'p.',
    errorContentRequired: 'Content cannot be empty.',
    errorInvalidPage: 'Enter a valid page number.',
  },
  readingLog: {
    badge: 'Reading session',
    editTitle: 'Edit session',
    createTitle: 'Log reading',
    closeAria: 'Close editor',
    date: 'Date',
    dateInvalidBoundsError: 'Date must be between 1900 and {max}.',
    pagesRead: 'Pages read',
    timeMinutes: 'Time (min)',
    notes: 'Notes',
  },
  ebookAttach: {
    badge: 'eBook File',
    createTitle: 'Import book from eBook',
    attachTitle: 'Attach eBook to book',
    replaceTitle: 'Replace eBook file',
    closeModalAria: 'Close eBook modal',
    dropzoneTitle: 'Drop your eBook file here',
    dropzoneSubtitle: 'or click to choose a file from your device',
    dropzoneFormats: 'Supported formats: EPUB, MOBI, AZW3, KF8, FB2, and CBZ',
    selectFileAction: 'Select file',
    extractingLabel: 'Extracting eBook metadata...',
    errorUnsupportedFormat:
      'Unsupported format. Please use an EPUB, MOBI, AZW3, KF8, FB2, or CBZ file.',
    errorDrmProtected: 'This file is DRM-protected and cannot be read or imported into Pawlum.',
    errorExtractionFailed:
      'Could not extract metadata from this file. Please verify it is not corrupted.',
    attachedSectionTitle: 'Linked eBook file',
    formatLabel: 'Format',
    noFileAttached: 'No eBook file is currently linked to this book.',
    attachAction: 'Attach eBook',
    replaceAction: 'Replace eBook',
    removeAction: 'Remove eBook file',
    importFromEbookAction: 'Import from eBook file',
    stagedEbookPrefix: 'eBook ready to attach:',
    clearStagedAria: 'Clear staged eBook',
    confirmReplaceTitle: 'Replace eBook file?',
    confirmReplaceMessage:
      'The previous eBook binary will be replaced with the new file you select.',
    confirmRemoveTitle: 'Remove eBook file?',
    confirmRemoveMessage:
      'The eBook binary will be deleted, while the book card, cover, reading progress, and reading logs will remain intact.',
    diffSectionTitle: 'Metadata comparison',
    diffSubtitle: 'Select the fields you want to apply from the eBook file:',
    currentLabel: 'Current',
    fromEbookLabel: 'From eBook',
    emptyValue: 'Empty',
    physicalPreservedBadge: 'Physical pages preserved',
    selectEmptyOnly: 'Select empty fields only',
    selectAll: 'Select all',
    attachFileOnly: 'Attach file only (no metadata)',
    fieldLabels: {
      coverUrl: 'Cover',
      title: 'Title',
      author: 'Author',
      totalPages: 'Total pages',
      isbn: 'ISBN',
      publisher: 'Publisher',
      publicationYear: 'Year',
      genres: 'Genres',
      series: 'Series',
      synopsis: 'Synopsis',
    },
    pageStrategyTitle: 'Total pages strategy',
    pageStrategySubtitle: 'Choose how to set the page count for this new book:',
    strategyEstimateLabel: 'Use eBook estimated pages',
    strategyEstimateDesc: 'Uses the estimated count calculated from the file ({pages} pp.).',
    strategyManualLabel: 'Enter physical edition pages',
    strategyManualDesc: 'Manually enter the page count of your physical edition.',
    strategyManualPlaceholder: 'e.g. 384',
    strategyLookupLabel: 'Search physical edition online',
    strategyLookupDesc:
      'Search online sources using the extracted ISBN or title while keeping the eBook attached.',
    strategyLookupOfflineHint: 'Unavailable while offline mode is enabled.',
    confirmCreateAction: 'Apply to book form',
    confirmAttachAction: 'Attach eBook',
    confirmReplaceAction: 'Replace eBook',
    catalogBadgeAria: 'Has attached eBook file:',
  },
  quoteCard: {
    title: 'Export quote card',
    subtitle: 'Generate a local PNG image ready to share, completely offline and private.',
    closeLabel: 'Close preview',
    styleLabel: 'Editorial style',
    styles: {
      'editorial-light': 'Editorial light',
      'editorial-dark': 'Editorial dark',
      'cover-tint': 'Cover tint',
      'warm-paper': 'Warm paper',
    },
    aspectRatioLabel: 'Aspect ratio',
    aspectRatios: {
      '1:1': '1:1 Square',
      '4:5': '4:5 Post',
      '9:16': '9:16 Story',
    },
    optionsLabel: 'Card options',
    showCoverLabel: 'Include cover',
    showLocationLabel: 'Show location',
    showWatermarkLabel: 'Pawlum watermark',
    downloadPng: 'Download PNG',
    copyImage: 'Copy image',
    copiedFeedback: 'Image copied',
    pagePrefix: 'p.',
  },
};
