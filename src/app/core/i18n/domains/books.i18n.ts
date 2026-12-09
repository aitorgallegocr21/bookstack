export interface BooksI18n {
  books: {
    title: string;
    subtitle: string;
    listAria: string;
    noFormat: string;
    pagesUnit: string;
    noRating: string;
    logAction: string;
    logReadingAria: string;
    viewDetails: string;
    edit: string;
    delete: string;
    emptyState: string;
    confirmDeleteBookTitle: string;
    confirmDeleteBook: string;
    confirmDeleteLogTitle: string;
    confirmDeleteLog: string;
    confirmDeleteLogUnknownBook: string;
    viewCatalog: string;
    viewSeries: string;
  };
  catalog: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    viewModes: {
      grid: string;
      detailed: string;
      compact: string;
    };
    sortOptions: {
      recent: string;
      titleAsc: string;
      titleDesc: string;
      authorAsc: string;
      ratingDesc: string;
      progressDesc: string;
      pagesDesc: string;
    };
    statusChips: {
      all: string;
      reading: string;
      pending: string;
      completed: string;
      abandoned: string;
    };
    filterButton: string;
    filterButtonAria: string;
    activeFiltersBadgeAria: string;
    clearFilters: string;
    resultsCount: string;
    resultsCountSingle: string;
    emptyState: {
      title: string;
      description: string;
      resetAction: string;
    };
    drawer: {
      formatTitle: string;
      formatAll: string;
      ratingTitle: string;
      ratingAll: string;
      starsSuffix: string;
      genreTitle: string;
      genreAll: string;
    };
    advancedModal: {
      title: string;
      closeAria: string;
      formatTitle: string;
      formatAll: string;
      ratingTitle: string;
      ratingAny: string;
      genresTitle: string;
      genresAll: string;
      genresSearchPlaceholder: string;
      genresSearchAria: string;
      genresNoMatch: string;
      genresShowAll: string;
      genresShowLess: string;
      sagaScopeTitle: string;
      sagaScopeAll: string;
      sagaScopeInSaga: string;
      sagaScopeStandalone: string;
      seriesSelectLabel: string;
      seriesSelectAll: string;
      coverAndDataTitle: string;
      coverAll: string;
      coverHasCover: string;
      coverMissingCover: string;
      metadataLabel: string;
      metadataAll: string;
      metadataMissingIsbn: string;
      metadataMissingPublisher: string;
      metadataMissingYear: string;
      metadataMissingPages: string;
      metadataUnrated: string;
      metadataHasNotes: string;
      yearsTitle: string;
      pubYearFromLabel: string;
      pubYearToLabel: string;
      readingYearLabel: string;
      readingYearAll: string;
      pagesAndPublisherTitle: string;
      pagesMinLabel: string;
      pagesMaxLabel: string;
      pagesUnder200: string;
      pages200To400: string;
      pages400To600: string;
      pagesOver600: string;
      publisherLabel: string;
      publisherAll: string;
      clearAll: string;
      showResults: string;
      showResultsSingle: string;
    };
    activeChips: {
      barAria: string;
      removeAria: string;
      clearAll: string;
      formatPrefix: string;
      ratingPrefix: string;
      genrePrefix: string;
      seriesPrefix: string;
      publisherPrefix: string;
      pubYearPrefix: string;
      readingYearPrefix: string;
      pagesPrefix: string;
    };
  };
  bookForm: {
    libraryBadge: string;
    createTitle: string;
    editTitle: string;
    createSubmit: string;
    saveChanges: string;
    closeModalAria: string;
    basicInfoSection: string;
    progressFormatSection: string;
    seriesSection: string;
    datesCoverSection: string;
    notesSection: string;
    genresLabel: string;
    genresPlaceholder: string;
    genresHint: string;
    genresAddButton: string;
    genresRemoveAria: string;
    genresSuggestionsAria: string;
    genresMaxLimitReached: string;
    titleLabel: string;
    titlePlaceholder: string;
    authorLabel: string;
    authorPlaceholder: string;
    isbnLabel: string;
    isbnPlaceholder: string;
    yearLabel: string;
    yearPlaceholder: string;
    publisherLabel: string;
    publisherPlaceholder: string;
    formatLabel: string;
    formatTitle: string;
    statusLabel: string;
    createStatusTitle: string;
    editStatusTitle: string;
    ratingLabel: string;
    ratingPlaceholder: string;
    totalPagesLabel: string;
    totalPagesError: string;
    currentPageExceedsTotalError: string;
    readPagesLabel: string;
    totalChaptersLabel: string;
    readChaptersLabel: string;
    totalCharactersLabel: string;
    belongsToSeriesLabel: string;
    seriesNameLabel: string;
    seriesNamePlaceholder: string;
    seriesVolumeLabel: string;
    seriesVolumePlaceholder: string;
    seriesAutocompleteHint: string;
    seriesSuggestionsAria: string;
    startDateLabel: string;
    endDateLabel: string;
    yearMaxError: string;
    dateMaxError: string;
    antiqueYearConfirmTitle: string;
    antiqueYearConfirmMessage: string;
    antiqueYearConfirmAction: string;
    antiqueYearCancelAction: string;
    notesPlaceholder: string;
    formats: {
      physical: string;
      ebook: string;
      audiobook: string;
    };
    cover: {
      label: string;
      webUrlTab: string;
      webUrlTabTitle: string;
      uploadFileTab: string;
      uploadFileTabTitle: string;
      urlLabel: string;
      urlPlaceholder: string;
      dropzoneTitle: string;
      dropzoneFormats: string;
      chooseFile: string;
      selectedFileTitle: string;
      preview: string;
      remove: string;
      removeAria: string;
      previewAlt: string;
      uploadError: string;
    };
    lookup: {
      panelTitle: string;
      panelSubtitle: string;
      expandAria: string;
      collapseAria: string;
      scanTab: string;
      searchTab: string;
      scannerModalTitle: string;
      closeScannerAria: string;
      searchPlaceholder: string;
      searchButton: string;
      searchEmptyHint: string;
      isbnLookupButton: string;
      isbnLookupAria: string;
      startCamera: string;
      enableCamera: string;
      loadingCamera: string;
      cameraConsentHint: string;
      stopCamera: string;
      toggleTorchOn: string;
      toggleTorchOff: string;
      switchCamera: string;
      switchToFrontCamera: string;
      switchToRearCamera: string;
      rearCamera: string;
      frontCamera: string;
      genericCameraPrefix: string;
      uploadPhoto: string;
      scanningHint: string;
      externalLookupNotice: string;
      permissionError: string;
      cameraUnavailableError: string;
      invalidBarcodeError: string;
      noBarcodeInImageError: string;
      searchingMetadata: string;
      optimizingCover: string;
      resultsTitle: string;
      noResults: string;
      networkError: string;
      pagesUnit: string;
      useEditionButton: string;
      sources: {
        openlibrary: string;
        googlebooks: string;
        wikidata: string;
        applebooks: string;
        archive: string;
        crossref: string;
        merged: string;
      };
      duplicateWarningTitle: string;
      duplicateWarningByIsbn: string;
      duplicateWarningByTitle: string;
      applyFillEmpty: string;
      applyOverwritePublic: string;
      appliedFeedback: string;
      editProtectionHint: string;
      offlineModeTitle: string;
      offlineModeDescription: string;
      offlineModeSettingsLink: string;
      offlineModeBlockedError: string;
    };
  };
  bookDetail: {
    closeModalAria: string;
    coverAltPrefix: string;
    progress: string;
    logReading: string;
    logReadingButton: string;
    editBook: string;
    detailsHeading: string;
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
    errorSaveFailed: string;
    attachedSectionTitle: string;
    formatLabel: string;
    fileSizeLabel: string;
    noFileAttached: string;
    attachAction: string;
    replaceAction: string;
    removeAction: string;
    importFromEbookAction: string;
    stagedEbookPrefix: string;
    clearStagedAria: string;
    readSoonLabel: string;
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
}

export const ES_BOOKS: BooksI18n = {
  books: {
    title: 'Biblioteca',
    subtitle: 'Gestiona tus libros y registra tu progreso.',
    listAria: 'Lista de libros',
    noFormat: 'Sin formato',
    pagesUnit: 'págs.',
    noRating: 'Sin valoración',
    logAction: 'Registrar',
    logReadingAria: 'Registrar lectura de',
    viewDetails: 'Ver detalles',
    edit: 'Editar',
    delete: 'Eliminar',
    emptyState: 'No hay libros todavía.',
    confirmDeleteBookTitle: 'Eliminar libro',
    confirmDeleteBook:
      '¿Estás seguro de que deseas eliminar este libro? Se conservarán sus lecturas asociadas.',
    confirmDeleteLogTitle: 'Eliminar sesión de lectura',
    confirmDeleteLog: '¿Deseas borrar este registro de lectura?',
    confirmDeleteLogUnknownBook: 'Sesión de lectura',
    viewCatalog: 'Catálogo',
    viewSeries: 'Sagas',
  },
  catalog: {
    searchPlaceholder: 'Buscar por título, autor o saga...',
    searchAria: 'Buscar en la biblioteca',
    clearSearchAria: 'Limpiar búsqueda',
    viewModes: {
      grid: 'Vista de cuadrícula',
      detailed: 'Vista detallada',
      compact: 'Vista compacta',
    },
    sortOptions: {
      recent: 'Recientes',
      titleAsc: 'Título (A-Z)',
      titleDesc: 'Título (Z-A)',
      authorAsc: 'Autor (A-Z)',
      ratingDesc: 'Mayor valoración',
      progressDesc: 'Mayor progreso',
      pagesDesc: 'Número de páginas',
    },
    statusChips: {
      all: 'Todos',
      reading: 'Leyendo',
      pending: 'Por leer',
      completed: 'Completados',
      abandoned: 'Abandonados',
    },
    filterButton: 'Filtros',
    filterButtonAria: 'Abrir filtros avanzados',
    activeFiltersBadgeAria: 'filtros activos',
    clearFilters: 'Limpiar filtros',
    resultsCount: 'Mostrando {count} de {total} libros',
    resultsCountSingle: 'Mostrando 1 libro',
    emptyState: {
      title: 'No se encontraron libros',
      description:
        'No hay libros que coincidan con los criterios de búsqueda y filtros seleccionados.',
      resetAction: 'Restablecer filtros',
    },
    drawer: {
      formatTitle: 'Formato',
      formatAll: 'Todos los formatos',
      ratingTitle: 'Valoración mínima',
      ratingAll: 'Todas las valoraciones',
      starsSuffix: 'o más',
      genreTitle: 'Género / etiqueta',
      genreAll: 'Todos los géneros',
    },
    advancedModal: {
      title: 'Filtros avanzados',
      closeAria: 'Cerrar filtros avanzados',
      formatTitle: 'Formato',
      formatAll: 'Todos',
      ratingTitle: 'Valoración mínima',
      ratingAny: 'Cualquiera',
      genresTitle: 'Géneros y etiquetas',
      genresAll: 'Todos',
      genresSearchPlaceholder: 'Buscar género...',
      genresSearchAria: 'Buscar género o etiqueta',
      genresNoMatch: 'No hay géneros que coincidan',
      genresShowAll: 'Ver todos ({count})',
      genresShowLess: 'Mostrar menos',
      sagaScopeTitle: 'Pertenencia a saga',
      sagaScopeAll: 'Todos',
      sagaScopeInSaga: 'En saga',
      sagaScopeStandalone: 'Independientes',
      seriesSelectLabel: 'Saga específica',
      seriesSelectAll: 'Todas las sagas',
      coverAndDataTitle: 'Portada y completitud de datos',
      coverAll: 'Todas',
      coverHasCover: 'Con portada',
      coverMissingCover: 'Sin portada',
      metadataLabel: 'Estado de metadatos',
      metadataAll: 'Todos los libros',
      metadataMissingIsbn: 'Sin ISBN',
      metadataMissingPublisher: 'Sin editorial',
      metadataMissingYear: 'Sin año de publicación',
      metadataMissingPages: 'Sin número de páginas',
      metadataUnrated: 'Sin valoración',
      metadataHasNotes: 'Con notas',
      yearsTitle: 'Año de publicación y lectura',
      pubYearFromLabel: 'Publicación desde',
      pubYearToLabel: 'Publicación hasta',
      readingYearLabel: 'Año de lectura',
      readingYearAll: 'Cualquier año',
      pagesAndPublisherTitle: 'Extensión y editorial',
      pagesMinLabel: 'Páginas mín.',
      pagesMaxLabel: 'Páginas máx.',
      pagesUnder200: '< 200',
      pages200To400: '200–400',
      pages400To600: '400–600',
      pagesOver600: '600+',
      publisherLabel: 'Editorial',
      publisherAll: 'Todas las editoriales',
      clearAll: 'Limpiar todo',
      showResults: 'Ver {count} libros',
      showResultsSingle: 'Ver 1 libro',
    },
    activeChips: {
      barAria: 'Filtros activos',
      removeAria: 'Quitar filtro {label}',
      clearAll: 'Limpiar todo',
      formatPrefix: 'Formato',
      ratingPrefix: 'Valoración',
      genrePrefix: 'Género',
      seriesPrefix: 'Saga',
      publisherPrefix: 'Editorial',
      pubYearPrefix: 'Publicación',
      readingYearPrefix: 'Año lectura',
      pagesPrefix: 'Páginas',
    },
  },
  bookForm: {
    libraryBadge: 'Biblioteca',
    createTitle: 'Añadir nuevo libro',
    editTitle: 'Editar datos del libro',
    createSubmit: 'Añadir libro',
    saveChanges: 'Guardar cambios',
    closeModalAria: 'Cerrar modal',
    basicInfoSection: 'Información básica',
    progressFormatSection: 'Progreso y formato',
    seriesSection: 'Saga / serie',
    datesCoverSection: 'Fechas y portada',
    notesSection: 'Notas',
    genresLabel: 'Géneros y etiquetas',
    genresPlaceholder: 'Ej. Fantasía, Ciencia ficción... (Enter o coma)',
    genresHint: 'Pulsa Enter o coma para añadir. Máximo {max} etiquetas.',
    genresAddButton: 'Añadir',
    genresRemoveAria: 'Quitar etiqueta',
    genresSuggestionsAria: 'Sugerencias de géneros y etiquetas',
    genresMaxLimitReached: 'Has alcanzado el límite de {max} etiquetas.',
    titleLabel: 'Título',
    titlePlaceholder: 'Ej. El problema de los tres cuerpos',
    authorLabel: 'Autor',
    authorPlaceholder: 'Ej. Cixin Liu',
    isbnLabel: 'ISBN',
    isbnPlaceholder: '978-84-...',
    yearLabel: 'Año',
    yearPlaceholder: '2025',
    publisherLabel: 'Editorial',
    publisherPlaceholder: 'Nombre de la editorial',
    formatLabel: 'Formato',
    formatTitle: 'Formato del libro',
    statusLabel: 'Estado',
    createStatusTitle: 'Estado inicial del libro',
    editStatusTitle: 'Estado del libro',
    ratingLabel: 'Valoración',
    ratingPlaceholder: '0 - 10',
    totalPagesLabel: 'Páginas totales',
    totalPagesError: 'El total de páginas debe ser al menos 1',
    currentPageExceedsTotalError: 'Las páginas leídas no pueden superar el total de páginas',
    readPagesLabel: 'Páginas leídas',
    totalChaptersLabel: 'Capítulos totales',
    readChaptersLabel: 'Capítulos leídos',
    totalCharactersLabel: 'Total de caracteres',
    belongsToSeriesLabel: 'Pertenece a una saga',
    seriesNameLabel: 'Nombre de serie',
    seriesNamePlaceholder: 'Ej. Trilogía de la Fundación',
    seriesVolumeLabel: 'Número de volumen',
    seriesVolumePlaceholder: '1',
    seriesAutocompleteHint: 'Sugerencia: elige una saga existente o escribe un nuevo nombre',
    seriesSuggestionsAria: 'Sugerencias de sagas existentes',
    startDateLabel: 'Fecha inicio',
    endDateLabel: 'Fecha fin',
    yearMaxError: 'El año no puede superar {max}.',
    dateMaxError: 'La fecha no puede superar {max}.',
    antiqueYearConfirmTitle: 'Confirmar año histórico',
    antiqueYearConfirmMessage:
      'Has introducido manualmente un año anterior a 1900 ({years}). ¿Es intencional para una obra clásica o se trata de un error tipográfico?',
    antiqueYearConfirmAction: 'Sí, guardar así',
    antiqueYearCancelAction: 'Corregir año',
    notesPlaceholder: 'Sinopsis, expectativas o notas personales...',
    formats: {
      physical: 'Físico',
      ebook: 'Ebook',
      audiobook: 'Audiolibro',
    },
    cover: {
      label: 'Portada',
      webUrlTab: 'URL web',
      webUrlTabTitle: 'Usar URL de portada',
      uploadFileTab: 'Subir archivo',
      uploadFileTabTitle: 'Subir archivo de portada',
      urlLabel: 'URL de portada',
      urlPlaceholder: 'https://...',
      dropzoneTitle: 'Arrastra una imagen aquí',
      dropzoneFormats: 'PNG, JPG, WebP o AVIF',
      chooseFile: 'Elegir archivo',
      selectedFileTitle: 'Archivo seleccionado',
      preview: 'Previsualización',
      remove: 'Eliminar',
      removeAria: 'Eliminar portada',
      previewAlt: 'Previsualización de la portada',
      uploadError: 'No se pudo procesar la imagen. Usa PNG, JPG, WebP o AVIF (máx. 10 MB).',
    },
    lookup: {
      panelTitle: 'Autocompletar con ISBN o búsqueda',
      panelSubtitle: 'Escanea el código de barras o busca por título/autor',
      expandAria: 'Expandir panel de búsqueda y escáner ISBN',
      collapseAria: 'Contraer panel de búsqueda y escáner ISBN',
      scanTab: 'Escanear código',
      searchTab: 'Buscar libro',
      scannerModalTitle: 'Escanear código ISBN',
      closeScannerAria: 'Cerrar escáner ISBN',
      searchPlaceholder: 'Título, autor o ISBN...',
      searchButton: 'Buscar',
      searchEmptyHint: 'Introduce un título, autor o ISBN para buscar ediciones públicas.',
      isbnLookupButton: 'Buscar',
      isbnLookupAria: 'Buscar metadatos para este ISBN',
      startCamera: 'Iniciar cámara',
      enableCamera: 'Activar cámara',
      loadingCamera: 'Iniciando cámara...',
      cameraConsentHint:
        'La cámara se procesa únicamente en tu navegador para leer códigos ISBN. No se graban ni envían imágenes.',
      stopCamera: 'Detener cámara',
      toggleTorchOn: 'Encender linterna',
      toggleTorchOff: 'Apagar linterna',
      switchCamera: 'Cambiar cámara',
      switchToFrontCamera: 'Cambiar a cámara frontal',
      switchToRearCamera: 'Cambiar a cámara trasera',
      rearCamera: 'Cámara trasera',
      frontCamera: 'Cámara frontal',
      genericCameraPrefix: 'Cámara',
      uploadPhoto: 'Subir foto del código',
      scanningHint: 'Apunta la cámara al código de barras ISBN (978/979) del libro.',
      externalLookupNotice:
        'Las búsquedas consultan Open Library y Google Books directamente desde tu navegador y optimizan las portadas localmente.',
      permissionError: 'Permiso de cámara denegado. Puedes subir una foto del código de barras.',
      cameraUnavailableError: 'No se detectó ninguna cámara disponible en este dispositivo.',
      invalidBarcodeError: 'El código leído no corresponde a un ISBN válido.',
      noBarcodeInImageError: 'No se encontró ningún código de barras ISBN en la imagen.',
      searchingMetadata: 'Buscando metadatos...',
      optimizingCover: 'Optimizando portada localmente...',
      resultsTitle: 'Ediciones encontradas',
      noResults: 'No se encontraron ediciones para esa búsqueda.',
      networkError: 'No se pudo conectar con los catálogos públicos. Revisa tu conexión.',
      pagesUnit: 'págs.',
      useEditionButton: 'Usar edición',
      sources: {
        openlibrary: 'Open Library',
        googlebooks: 'Google Books',
        wikidata: 'Wikidata',
        applebooks: 'Apple Books',
        archive: 'Internet Archive',
        crossref: 'Crossref',
        merged: 'Combinado',
      },
      duplicateWarningTitle: 'Posible libro duplicado en tu biblioteca',
      duplicateWarningByIsbn: 'Coincide por ISBN con:',
      duplicateWarningByTitle: 'Coincide por título y autor con:',
      applyFillEmpty: 'Rellenar campos vacíos',
      applyOverwritePublic: 'Sobrescribir datos públicos',
      appliedFeedback: 'Datos aplicados al formulario',
      editProtectionHint:
        'Tu progreso, valoración, fechas, notas y saga personales nunca se sobrescriben.',
      offlineModeTitle: 'Modo Offline 100% activo',
      offlineModeDescription:
        'Las búsquedas en catálogos externos están bloqueadas. El escáner ISBN y las portadas locales siguen funcionando.',
      offlineModeSettingsLink: 'Configurar en Privacidad',
      offlineModeBlockedError: 'Modo Offline 100% activo: se han bloqueado las consultas externas.',
    },
  },
  bookDetail: {
    closeModalAria: 'Cerrar modal',
    coverAltPrefix: 'Portada de',
    progress: 'Progreso',
    logReading: 'Registrar lectura',
    logReadingButton: '+ Registrar lectura',
    editBook: 'Editar libro',
    detailsHeading: 'Detalles del libro',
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
      'Este archivo tiene protección DRM y no puede leerse ni importarse en BookStack.',
    errorExtractionFailed:
      'No se pudieron extraer los metadatos de este archivo. Comprueba que no esté dañado.',
    errorSaveFailed: 'No se pudo guardar el archivo eBook en el almacenamiento local.',
    attachedSectionTitle: 'Archivo eBook vinculado',
    formatLabel: 'Formato',
    fileSizeLabel: 'Tamaño',
    noFileAttached: 'No hay ningún archivo eBook vinculado a este libro.',
    attachAction: 'Adjuntar eBook',
    replaceAction: 'Reemplazar eBook',
    removeAction: 'Quitar archivo eBook',
    importFromEbookAction: 'Importar desde archivo eBook',
    stagedEbookPrefix: 'eBook listo para vincular:',
    clearStagedAria: 'Quitar eBook preparado',
    readSoonLabel: 'Leer ahora (próximamente)',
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
};

export const EN_BOOKS: BooksI18n = {
  books: {
    title: 'Library',
    subtitle: 'Manage your books and track your reading progress.',
    listAria: 'Book list',
    noFormat: 'No format',
    pagesUnit: 'pages',
    noRating: 'Unrated',
    logAction: 'Log',
    logReadingAria: 'Log reading for',
    viewDetails: 'View details',
    edit: 'Edit',
    delete: 'Delete',
    emptyState: 'No books yet.',
    confirmDeleteBookTitle: 'Delete book',
    confirmDeleteBook:
      'Are you sure you want to delete this book? Associated reading logs will be preserved.',
    confirmDeleteLogTitle: 'Delete reading session',
    confirmDeleteLog: 'Do you want to delete this reading log?',
    confirmDeleteLogUnknownBook: 'Reading session',
    viewCatalog: 'Catalog',
    viewSeries: 'Series',
  },
  catalog: {
    searchPlaceholder: 'Search by title, author, or series...',
    searchAria: 'Search library',
    clearSearchAria: 'Clear search query',
    viewModes: {
      grid: 'Grid view',
      detailed: 'Detailed view',
      compact: 'Compact view',
    },
    sortOptions: {
      recent: 'Recently updated',
      titleAsc: 'Title (A-Z)',
      titleDesc: 'Title (Z-A)',
      authorAsc: 'Author (A-Z)',
      ratingDesc: 'Highest rated',
      progressDesc: 'Most progress',
      pagesDesc: 'Number of pages',
    },
    statusChips: {
      all: 'All',
      reading: 'Reading',
      pending: 'To read',
      completed: 'Completed',
      abandoned: 'Abandoned',
    },
    filterButton: 'Filters',
    filterButtonAria: 'Open advanced filters',
    activeFiltersBadgeAria: 'active filters',
    clearFilters: 'Clear filters',
    resultsCount: 'Showing {count} of {total} books',
    resultsCountSingle: 'Showing 1 book',
    emptyState: {
      title: 'No books found',
      description: 'No books match the selected search query and filter criteria.',
      resetAction: 'Reset filters',
    },
    drawer: {
      formatTitle: 'Format',
      formatAll: 'All formats',
      ratingTitle: 'Minimum rating',
      ratingAll: 'All ratings',
      starsSuffix: 'or higher',
      genreTitle: 'Genre / tag',
      genreAll: 'All genres',
    },
    advancedModal: {
      title: 'Advanced filters',
      closeAria: 'Close advanced filters',
      formatTitle: 'Format',
      formatAll: 'All',
      ratingTitle: 'Minimum rating',
      ratingAny: 'Any',
      genresTitle: 'Genres & tags',
      genresAll: 'All',
      genresSearchPlaceholder: 'Search genre...',
      genresSearchAria: 'Search genre or tag',
      genresNoMatch: 'No matching genres',
      genresShowAll: 'Show all ({count})',
      genresShowLess: 'Show less',
      sagaScopeTitle: 'Saga membership',
      sagaScopeAll: 'All',
      sagaScopeInSaga: 'In saga',
      sagaScopeStandalone: 'Standalone',
      seriesSelectLabel: 'Specific series',
      seriesSelectAll: 'All series',
      coverAndDataTitle: 'Cover & data completeness',
      coverAll: 'All',
      coverHasCover: 'With cover',
      coverMissingCover: 'Missing cover',
      metadataLabel: 'Metadata status',
      metadataAll: 'All books',
      metadataMissingIsbn: 'Missing ISBN',
      metadataMissingPublisher: 'Missing publisher',
      metadataMissingYear: 'Missing publication year',
      metadataMissingPages: 'Missing page count',
      metadataUnrated: 'Unrated',
      metadataHasNotes: 'Has notes',
      yearsTitle: 'Publication & reading year',
      pubYearFromLabel: 'Published from',
      pubYearToLabel: 'Published to',
      readingYearLabel: 'Reading year',
      readingYearAll: 'Any year',
      pagesAndPublisherTitle: 'Page length & publisher',
      pagesMinLabel: 'Min pages',
      pagesMaxLabel: 'Max pages',
      pagesUnder200: '< 200',
      pages200To400: '200–400',
      pages400To600: '400–600',
      pagesOver600: '600+',
      publisherLabel: 'Publisher',
      publisherAll: 'All publishers',
      clearAll: 'Clear all',
      showResults: 'Show {count} books',
      showResultsSingle: 'Show 1 book',
    },
    activeChips: {
      barAria: 'Active filters',
      removeAria: 'Remove filter {label}',
      clearAll: 'Clear all',
      formatPrefix: 'Format',
      ratingPrefix: 'Rating',
      genrePrefix: 'Genre',
      seriesPrefix: 'Series',
      publisherPrefix: 'Publisher',
      pubYearPrefix: 'Published',
      readingYearPrefix: 'Read year',
      pagesPrefix: 'Pages',
    },
  },
  bookForm: {
    libraryBadge: 'Library',
    createTitle: 'Add new book',
    editTitle: 'Edit book details',
    createSubmit: 'Add book',
    saveChanges: 'Save changes',
    closeModalAria: 'Close modal',
    basicInfoSection: 'Basic information',
    progressFormatSection: 'Progress & format',
    seriesSection: 'Series / saga',
    datesCoverSection: 'Dates & cover',
    notesSection: 'Notes',
    genresLabel: 'Genres & tags',
    genresPlaceholder: 'e.g. Fantasy, Sci-Fi... (Enter or comma)',
    genresHint: 'Press Enter or comma to add. Up to {max} tags.',
    genresAddButton: 'Add',
    genresRemoveAria: 'Remove tag',
    genresSuggestionsAria: 'Genre and tag suggestions',
    genresMaxLimitReached: 'You have reached the limit of {max} tags.',
    titleLabel: 'Title',
    titlePlaceholder: 'e.g. The Three-Body Problem',
    authorLabel: 'Author',
    authorPlaceholder: 'e.g. Cixin Liu',
    isbnLabel: 'ISBN',
    isbnPlaceholder: '978-0-...',
    yearLabel: 'Year',
    yearPlaceholder: '2025',
    publisherLabel: 'Publisher',
    publisherPlaceholder: 'Publisher name',
    formatLabel: 'Format',
    formatTitle: 'Book format',
    statusLabel: 'Status',
    createStatusTitle: 'Initial book status',
    editStatusTitle: 'Book status',
    ratingLabel: 'Rating',
    ratingPlaceholder: '0 - 10',
    totalPagesLabel: 'Total pages',
    totalPagesError: 'Total pages must be at least 1',
    currentPageExceedsTotalError: 'Current page cannot exceed total pages',
    readPagesLabel: 'Pages read',
    totalChaptersLabel: 'Total chapters',
    readChaptersLabel: 'Chapters read',
    totalCharactersLabel: 'Total characters',
    belongsToSeriesLabel: 'Part of a series',
    seriesNameLabel: 'Series name',
    seriesNamePlaceholder: 'e.g. Foundation Trilogy',
    seriesVolumeLabel: 'Volume number',
    seriesVolumePlaceholder: '1',
    seriesAutocompleteHint: 'Tip: pick an existing series or type a new name',
    seriesSuggestionsAria: 'Existing series suggestions',
    startDateLabel: 'Start date',
    endDateLabel: 'End date',
    yearMaxError: 'Year cannot exceed {max}.',
    dateMaxError: 'Date cannot exceed {max}.',
    antiqueYearConfirmTitle: 'Confirm historical year',
    antiqueYearConfirmMessage:
      'You manually entered a year prior to 1900 ({years}). Is this intentional for a classic or historical work, or a typo?',
    antiqueYearConfirmAction: 'Yes, keep year',
    antiqueYearCancelAction: 'Fix year',
    notesPlaceholder: 'Synopsis, expectations, or personal notes...',
    formats: {
      physical: 'Physical',
      ebook: 'Ebook',
      audiobook: 'Audiobook',
    },
    cover: {
      label: 'Cover',
      webUrlTab: 'Web URL',
      webUrlTabTitle: 'Use cover URL',
      uploadFileTab: 'Upload file',
      uploadFileTabTitle: 'Upload cover file',
      urlLabel: 'Cover URL',
      urlPlaceholder: 'https://...',
      dropzoneTitle: 'Drag an image here',
      dropzoneFormats: 'PNG, JPG, WebP, or AVIF',
      chooseFile: 'Choose file',
      selectedFileTitle: 'Selected file',
      preview: 'Preview',
      remove: 'Remove',
      removeAria: 'Remove cover',
      previewAlt: 'Cover preview',
      uploadError: 'Could not process image. Use PNG, JPG, WebP, or AVIF (max 10 MB).',
    },
    lookup: {
      panelTitle: 'Auto-fill via ISBN or search',
      panelSubtitle: 'Scan barcode or search by title/author',
      expandAria: 'Expand ISBN scanner and lookup panel',
      collapseAria: 'Collapse ISBN scanner and lookup panel',
      scanTab: 'Scan barcode',
      searchTab: 'Search book',
      scannerModalTitle: 'Scan ISBN barcode',
      closeScannerAria: 'Close ISBN scanner',
      searchPlaceholder: 'Title, author, or ISBN...',
      searchButton: 'Search',
      searchEmptyHint: 'Enter a title, author, or ISBN to search public editions.',
      isbnLookupButton: 'Lookup',
      isbnLookupAria: 'Lookup metadata for this ISBN',
      startCamera: 'Start camera',
      enableCamera: 'Enable camera',
      loadingCamera: 'Starting camera...',
      cameraConsentHint:
        'Your camera is processed locally in your browser to read ISBN barcodes. No video is recorded or sent.',
      stopCamera: 'Stop camera',
      toggleTorchOn: 'Turn on flashlight',
      toggleTorchOff: 'Turn off flashlight',
      switchCamera: 'Switch camera',
      switchToFrontCamera: 'Switch to front camera',
      switchToRearCamera: 'Switch to rear camera',
      rearCamera: 'Rear camera',
      frontCamera: 'Front camera',
      genericCameraPrefix: 'Camera',
      uploadPhoto: 'Upload barcode photo',
      scanningHint: 'Point the camera at the book ISBN barcode (978/979).',
      externalLookupNotice:
        'Searches query Open Library and Google Books directly from your browser and optimize covers locally.',
      permissionError: 'Camera permission denied. You can upload a photo of the barcode instead.',
      cameraUnavailableError: 'No available camera was detected on this device.',
      invalidBarcodeError: 'The scanned barcode is not a valid ISBN.',
      noBarcodeInImageError: 'No ISBN barcode was found in the selected image.',
      searchingMetadata: 'Searching metadata...',
      optimizingCover: 'Optimizing cover locally...',
      resultsTitle: 'Matching editions',
      noResults: 'No matching editions were found.',
      networkError: 'Could not reach public catalogs. Check your connection.',
      pagesUnit: 'pages',
      useEditionButton: 'Use edition',
      sources: {
        openlibrary: 'Open Library',
        googlebooks: 'Google Books',
        wikidata: 'Wikidata',
        applebooks: 'Apple Books',
        archive: 'Internet Archive',
        crossref: 'Crossref',
        merged: 'Merged',
      },
      duplicateWarningTitle: 'Possible duplicate in your library',
      duplicateWarningByIsbn: 'Matches by ISBN with:',
      duplicateWarningByTitle: 'Matches by title and author with:',
      applyFillEmpty: 'Fill empty fields',
      applyOverwritePublic: 'Overwrite public data',
      appliedFeedback: 'Metadata applied to form',
      editProtectionHint:
        'Your personal progress, rating, dates, notes, and series are never overwritten.',
      offlineModeTitle: '100% Offline Mode active',
      offlineModeDescription:
        'External catalog lookups are blocked. Local ISBN barcode scanning and manual/local covers remain active.',
      offlineModeSettingsLink: 'Manage in Privacy',
      offlineModeBlockedError: '100% Offline Mode is active: external lookups are blocked.',
    },
  },
  bookDetail: {
    closeModalAria: 'Close modal',
    coverAltPrefix: 'Cover of',
    progress: 'Progress',
    logReading: 'Log reading',
    logReadingButton: '+ Log reading',
    editBook: 'Edit book',
    detailsHeading: 'Book details',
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
    errorDrmProtected: 'This file is DRM-protected and cannot be read or imported into BookStack.',
    errorExtractionFailed:
      'Could not extract metadata from this file. Please verify it is not corrupted.',
    errorSaveFailed: 'Failed to save the eBook file to local storage.',
    attachedSectionTitle: 'Linked eBook file',
    formatLabel: 'Format',
    fileSizeLabel: 'Size',
    noFileAttached: 'No eBook file is currently linked to this book.',
    attachAction: 'Attach eBook',
    replaceAction: 'Replace eBook',
    removeAction: 'Remove eBook file',
    importFromEbookAction: 'Import from eBook file',
    stagedEbookPrefix: 'eBook ready to attach:',
    clearStagedAria: 'Clear staged eBook',
    readSoonLabel: 'Read now (coming soon)',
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
};
