export interface SeriesI18n {
  series: {
    title: string;
    subtitle: string;
    galleryAria: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    filters: {
      all: string;
      reading: string;
      completed: string;
      pending: string;
      hasGaps: string;
      dropped: string;
    };
    sortOptions: {
      recent: string;
      completedFirst: string;
      progressDesc: string;
      volumesDesc: string;
      volumesAsc: string;
      missingDesc: string;
      pagesDesc: string;
      ratingDesc: string;
      titleAsc: string;
      titleDesc: string;
    };
    sortAria: string;
    publicationStatus: {
      ongoing: string;
      completed: string;
      hiatus: string;
    };
    card: {
      volumeShort: string;
      volumesOf: string;
      ownedVolumes: string;
      missingSingle: string;
      missingPlural: string;
      continueReading: string;
      startVolume: string;
      upToDate: string;
      pagesProgress: string;
      averageRating: string;
      readingTime: string;
      openDetailsAria: string;
    };
    empty: {
      noSeriesTitle: string;
      noSeriesDescription: string;
      addBookToSeries: string;
      noMatchesTitle: string;
      noMatchesDescription: string;
      resetFilters: string;
    };
    detail: {
      modalAria: string;
      metadataTitle: string;
      nameLabel: string;
      expectedVolumesLabel: string;
      expectedVolumesPlaceholder: string;
      publicationStatusLabel: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      notesLabel: string;
      notesPlaceholder: string;
      saveMetadata: string;
      lookupButton: string;
      lookupSearching: string;
      lookupOfflineNotice: string;
      lookupEmpty: string;
      lookupError: string;
      lookupApply: string;
      lookupApplied: string;
      lookupVolumesPreview: string;
      lookupDismissAria: string;
      providerWikidata: string;
      providerOpenLibrary: string;
      timelineTitle: string;
      missingSlotLabel: string;
      addMissingVolume: string;
      volumeNumberLabel: string;
      unlinkBook: string;
      unlinkBookAria: string;
      confirmUnlinkTitle: string;
      confirmUnlinkMessage: string;
      confirmUnlinkAction: string;
      openBookDetails: string;
      bulkLinkerTitle: string;
      bulkLinkerPlaceholder: string;
      bulkLinkerEmpty: string;
      linkBookAction: string;
      linkedBooksCount: string;
      discontinuedBadge: string;
      discontinueSagaAction: string;
      discontinueSagaTitle: string;
      discontinueSagaMessage: string;
      discontinueSagaCascadeCheckbox: string;
      discontinueSagaConfirm: string;
      resumeSagaAction: string;
      resumeSagaTitle: string;
      resumeSagaMessage: string;
      resumeSagaCascadeCheckbox: string;
      resumeSagaConfirm: string;
    };
    advancedFilters: {
      triggerButton: string;
      triggerButtonAria: string;
      modalTitle: string;
      modalSubtitle: string;
      closeModalAria: string;
      clearAll: string;
      showResults: string;
      showSingleResult: string;
      activeChipsAria: string;
      removeChipAria: string;
      publicationStatusLabel: string;
      publicationStatusAll: string;
      publicationStatusUnset: string;
      volumeRangeLabel: string;
      volumeRangeAll: string;
      volumeRangeShort: string;
      volumeRangeMedium: string;
      volumeRangeEpic: string;
      ratingLabel: string;
      ratingAll: string;
      rating3Plus: string;
      rating4Plus: string;
      rating45Plus: string;
      ratingUnrated: string;
      formatLabel: string;
      formatAll: string;
      genresLabel: string;
      genreSearchPlaceholder: string;
      showAllGenres: string;
      showLessGenres: string;
      noGenresAvailable: string;
      authorLabel: string;
      authorAll: string;
      readingYearLabel: string;
      readingYearAll: string;
      coverFilterLabel: string;
      coverFilterAll: string;
      coverFilterComplete: string;
      coverFilterMissing: string;
      chipPublicationStatus: string;
      chipVolumeRange: string;
      chipRating: string;
      chipFormat: string;
      chipGenre: string;
      chipAuthor: string;
      chipReadingYear: string;
      chipCover: string;
    };
  };
}

export const ES_SERIES: SeriesI18n = {
  series: {
    title: 'Sagas y Series',
    subtitle: 'Explora tus colecciones, detecta volúmenes faltantes y retoma tu lectura.',
    galleryAria: 'Galería de sagas',
    searchPlaceholder: 'Buscar por saga, libro o autor...',
    searchAria: 'Buscar sagas',
    clearSearchAria: 'Limpiar búsqueda de sagas',
    filters: {
      all: 'Todas',
      reading: 'En curso',
      completed: 'Completadas',
      pending: 'Por empezar',
      hasGaps: 'Con volúmenes faltantes',
      dropped: 'No continuadas',
    },
    sortOptions: {
      recent: 'Actividad reciente',
      completedFirst: 'Completadas primero',
      progressDesc: 'Mayor progreso',
      volumesDesc: 'Más volúmenes',
      volumesAsc: 'Menos volúmenes',
      missingDesc: 'Más faltantes',
      pagesDesc: 'Más páginas totales',
      ratingDesc: 'Mejor valoradas',
      titleAsc: 'Nombre (A-Z)',
      titleDesc: 'Nombre (Z-A)',
    },
    sortAria: 'Ordenar sagas',
    publicationStatus: {
      ongoing: 'En publicación',
      completed: 'Finalizada',
      hiatus: 'En pausa',
    },
    card: {
      volumeShort: 'Vol.',
      volumesOf: 'de',
      ownedVolumes: 'volúmenes',
      missingSingle: 'faltante',
      missingPlural: 'faltantes',
      continueReading: 'Continuar lectura',
      startVolume: 'Empezar Vol.',
      upToDate: 'Saga al día',
      pagesProgress: 'páginas leídas',
      averageRating: 'Nota media',
      readingTime: 'Tiempo leído',
      openDetailsAria: 'Abrir detalles de la saga',
    },
    empty: {
      noSeriesTitle: 'Todavía no tienes sagas registradas',
      noSeriesDescription:
        'Asigna una serie al crear o editar cualquiera de tus libros para organizar tus colecciones automáticamente.',
      addBookToSeries: 'Añadir libro a una saga',
      noMatchesTitle: 'Ninguna saga coincide con los filtros',
      noMatchesDescription: 'Prueba otra búsqueda o restablece los filtros activos.',
      resetFilters: 'Restablecer filtros',
    },
    detail: {
      modalAria: 'Detalles de la saga',
      metadataTitle: 'Metadatos de la colección',
      nameLabel: 'Nombre de la saga',
      expectedVolumesLabel: 'Volúmenes esperados',
      expectedVolumesPlaceholder: 'Ej. 7',
      publicationStatusLabel: 'Estado de publicación',
      descriptionLabel: 'Descripción editorial de la saga',
      descriptionPlaceholder: 'Sinopsis o descripción general de la colección...',
      notesLabel: 'Notas de la saga',
      notesPlaceholder: 'Orden de lectura, spin-offs o notas personales...',
      saveMetadata: 'Guardar saga',
      lookupButton: 'Buscar metadatos de la saga',
      lookupSearching: 'Buscando saga...',
      lookupOfflineNotice: 'Modo sin conexión activo: las búsquedas externas están bloqueadas.',
      lookupEmpty: 'No se encontraron metadatos externos para esta saga.',
      lookupError: 'No se pudieron consultar los proveedores externos en este momento.',
      lookupApply: 'Aplicar datos',
      lookupApplied: 'Campos vacíos rellenados en el editor. Revisa y guarda los cambios.',
      lookupVolumesPreview: 'volúmenes conocidos',
      lookupDismissAria: 'Cerrar resultados de búsqueda',
      providerWikidata: 'Wikidata',
      providerOpenLibrary: 'Open Library',
      timelineTitle: 'Línea temporal de volúmenes',
      missingSlotLabel: 'Faltante',
      addMissingVolume: '+ Añadir Vol.',
      volumeNumberLabel: 'Vol.',
      unlinkBook: 'Desvincular',
      unlinkBookAria: 'Desvincular libro de la saga',
      confirmUnlinkTitle: 'Desvincular libro de la saga',
      confirmUnlinkMessage:
        '¿Deseas desvincular este libro de la saga? El libro permanecerá en tu biblioteca.',
      confirmUnlinkAction: 'Desvincular',
      openBookDetails: 'Ver ficha del libro',
      bulkLinkerTitle: 'Vincular libros existentes',
      bulkLinkerPlaceholder: 'Buscar libros sin saga por título o autor...',
      bulkLinkerEmpty: 'No hay libros disponibles para vincular.',
      linkBookAction: 'Vincular',
      linkedBooksCount: 'libros en esta saga',
      discontinuedBadge: 'No continuada',
      discontinueSagaAction: 'No continuar saga',
      discontinueSagaTitle: '¿Dejar de continuar "{name}"?',
      discontinueSagaMessage:
        'La saga se marcará como no continuada. Tus libros completados, en lectura o abandonados no se verán afectados.',
      discontinueSagaCascadeCheckbox:
        'Mover los {count} libros sin empezar («Por leer») de esta saga a Descartados',
      discontinueSagaConfirm: 'Marcar como no continuada',
      resumeSagaAction: 'Retomar saga',
      resumeSagaTitle: '¿Retomar la saga "{name}"?',
      resumeSagaMessage: 'La saga volverá a aparecer como activa en tu biblioteca.',
      resumeSagaCascadeCheckbox:
        'Devolver los {count} libros descartados de esta saga a «Por leer»',
      resumeSagaConfirm: 'Retomar saga',
    },
    advancedFilters: {
      triggerButton: 'Filtros',
      triggerButtonAria: 'Abrir filtros avanzados de sagas',
      modalTitle: 'Filtros avanzados de sagas',
      modalSubtitle: 'Combina criterios para explorar y acotar tus colecciones.',
      closeModalAria: 'Cerrar filtros avanzados de sagas',
      clearAll: 'Limpiar todo',
      showResults: 'Ver {{count}} sagas',
      showSingleResult: 'Ver 1 saga',
      activeChipsAria: 'Filtros activos de sagas',
      removeChipAria: 'Quitar filtro {{label}}',
      publicationStatusLabel: 'Estado de publicación',
      publicationStatusAll: 'Cualquiera',
      publicationStatusUnset: 'Sin estado definido',
      volumeRangeLabel: 'Extensión de la saga',
      volumeRangeAll: 'Cualquiera',
      volumeRangeShort: 'Corta (1–3 vols.)',
      volumeRangeMedium: 'Media (4–6 vols.)',
      volumeRangeEpic: 'Épica (7+ vols.)',
      ratingLabel: 'Valoración media',
      ratingAll: 'Cualquiera',
      rating3Plus: '3+ ★ (≥ 6/10)',
      rating4Plus: '4+ ★ (≥ 8/10)',
      rating45Plus: '4.5+ ★ (≥ 9/10)',
      ratingUnrated: 'Sin valorar',
      formatLabel: 'Formato incluido',
      formatAll: 'Todos los formatos',
      genresLabel: 'Géneros',
      genreSearchPlaceholder: 'Filtrar géneros...',
      showAllGenres: 'Ver todos ({{count}})',
      showLessGenres: 'Ver menos',
      noGenresAvailable: 'Añade géneros a los libros de tus sagas para filtrar aquí.',
      authorLabel: 'Autor',
      authorAll: 'Todos los autores',
      readingYearLabel: 'Año de lectura',
      readingYearAll: 'Cualquier año',
      coverFilterLabel: 'Portadas',
      coverFilterAll: 'Todas',
      coverFilterComplete: 'Portadas completas',
      coverFilterMissing: 'Con portadas faltantes',
      chipPublicationStatus: 'Publicación',
      chipVolumeRange: 'Extensión',
      chipRating: 'Nota',
      chipFormat: 'Formato',
      chipGenre: 'Género',
      chipAuthor: 'Autor',
      chipReadingYear: 'Año',
      chipCover: 'Portadas',
    },
  },
};

export const EN_SERIES: SeriesI18n = {
  series: {
    title: 'Sagas & Series',
    subtitle: 'Explore your collections, spot missing volumes, and pick up where you left off.',
    galleryAria: 'Series gallery',
    searchPlaceholder: 'Search by series, book, or author...',
    searchAria: 'Search series',
    clearSearchAria: 'Clear series search',
    filters: {
      all: 'All',
      reading: 'In progress',
      completed: 'Completed',
      pending: 'To start',
      hasGaps: 'With missing volumes',
      dropped: 'Discontinued',
    },
    sortOptions: {
      recent: 'Recent activity',
      completedFirst: 'Completed first',
      progressDesc: 'Highest progress',
      volumesDesc: 'Most volumes',
      volumesAsc: 'Fewest volumes',
      missingDesc: 'Most missing volumes',
      pagesDesc: 'Most total pages',
      ratingDesc: 'Highest rated',
      titleAsc: 'Name (A-Z)',
      titleDesc: 'Name (Z-A)',
    },
    sortAria: 'Sort series',
    publicationStatus: {
      ongoing: 'Ongoing',
      completed: 'Completed',
      hiatus: 'On hiatus',
    },
    card: {
      volumeShort: 'Vol.',
      volumesOf: 'of',
      ownedVolumes: 'volumes',
      missingSingle: 'missing',
      missingPlural: 'missing',
      continueReading: 'Continue reading',
      startVolume: 'Start Vol.',
      upToDate: 'Up to date',
      pagesProgress: 'pages read',
      averageRating: 'Avg. rating',
      readingTime: 'Time read',
      openDetailsAria: 'Open series details',
    },
    empty: {
      noSeriesTitle: 'No series tracked yet',
      noSeriesDescription:
        'Assign a series when creating or editing any book to automatically organize your collections.',
      addBookToSeries: 'Add book to a series',
      noMatchesTitle: 'No series match your filters',
      noMatchesDescription: 'Try another search query or reset active filters.',
      resetFilters: 'Reset filters',
    },
    detail: {
      modalAria: 'Series details',
      metadataTitle: 'Collection metadata',
      nameLabel: 'Series name',
      expectedVolumesLabel: 'Expected volumes',
      expectedVolumesPlaceholder: 'e.g. 7',
      publicationStatusLabel: 'Publication status',
      descriptionLabel: 'Editorial series description',
      descriptionPlaceholder: 'Synopsis or general overview of the series...',
      notesLabel: 'Series notes',
      notesPlaceholder: 'Reading order, spin-offs, or personal notes...',
      saveMetadata: 'Save series',
      lookupButton: 'Search saga metadata',
      lookupSearching: 'Searching series...',
      lookupOfflineNotice: 'Offline mode active: external metadata lookups are blocked.',
      lookupEmpty: 'No external metadata found for this series.',
      lookupError: 'Could not reach external metadata providers right now.',
      lookupApply: 'Apply metadata',
      lookupApplied: 'Empty fields populated in the editor. Review and save changes.',
      lookupVolumesPreview: 'known volumes',
      lookupDismissAria: 'Close lookup results',
      providerWikidata: 'Wikidata',
      providerOpenLibrary: 'Open Library',
      timelineTitle: 'Volume timeline',
      missingSlotLabel: 'Missing',
      addMissingVolume: '+ Add Vol.',
      volumeNumberLabel: 'Vol.',
      unlinkBook: 'Unlink',
      unlinkBookAria: 'Unlink book from series',
      confirmUnlinkTitle: 'Unlink book from series',
      confirmUnlinkMessage:
        'Do you want to unlink this book from the series? The book will remain in your library.',
      confirmUnlinkAction: 'Unlink',
      openBookDetails: 'View book details',
      bulkLinkerTitle: 'Link existing books',
      bulkLinkerPlaceholder: 'Search standalone books by title or author...',
      bulkLinkerEmpty: 'No standalone books available to link.',
      linkBookAction: 'Link',
      linkedBooksCount: 'books in this series',
      discontinuedBadge: 'Discontinued',
      discontinueSagaAction: 'Discontinue saga',
      discontinueSagaTitle: 'Discontinue "{name}"?',
      discontinueSagaMessage:
        'The saga will be marked as discontinued. Your completed, reading, and abandoned books will remain untouched.',
      discontinueSagaCascadeCheckbox:
        'Move the {count} unstarted ("To read") books in this saga to Discarded',
      discontinueSagaConfirm: 'Mark as discontinued',
      resumeSagaAction: 'Resume saga',
      resumeSagaTitle: 'Resume "{name}"?',
      resumeSagaMessage: 'The saga will appear as active in your library again.',
      resumeSagaCascadeCheckbox: 'Restore the {count} discarded books in this saga to "To read"',
      resumeSagaConfirm: 'Resume saga',
    },
    advancedFilters: {
      triggerButton: 'Filters',
      triggerButtonAria: 'Open advanced series filters',
      modalTitle: 'Advanced series filters',
      modalSubtitle: 'Combine criteria to explore and narrow your collections.',
      closeModalAria: 'Close advanced series filters',
      clearAll: 'Clear all',
      showResults: 'Show {{count}} series',
      showSingleResult: 'Show 1 series',
      activeChipsAria: 'Active series filters',
      removeChipAria: 'Remove {{label}} filter',
      publicationStatusLabel: 'Publication status',
      publicationStatusAll: 'Any',
      publicationStatusUnset: 'Unset status',
      volumeRangeLabel: 'Series length',
      volumeRangeAll: 'Any',
      volumeRangeShort: 'Short (1–3 vols.)',
      volumeRangeMedium: 'Medium (4–6 vols.)',
      volumeRangeEpic: 'Epic (7+ vols.)',
      ratingLabel: 'Average rating',
      ratingAll: 'Any',
      rating3Plus: '3+ ★ (≥ 6/10)',
      rating4Plus: '4+ ★ (≥ 8/10)',
      rating45Plus: '4.5+ ★ (≥ 9/10)',
      ratingUnrated: 'Unrated',
      formatLabel: 'Included format',
      formatAll: 'All formats',
      genresLabel: 'Genres',
      genreSearchPlaceholder: 'Filter genres...',
      showAllGenres: 'Show all ({{count}})',
      showLessGenres: 'Show less',
      noGenresAvailable: 'Add genres to books in your series to filter here.',
      authorLabel: 'Author',
      authorAll: 'All authors',
      readingYearLabel: 'Reading year',
      readingYearAll: 'Any year',
      coverFilterLabel: 'Covers',
      coverFilterAll: 'All',
      coverFilterComplete: 'Complete covers',
      coverFilterMissing: 'Missing covers',
      chipPublicationStatus: 'Publication',
      chipVolumeRange: 'Length',
      chipRating: 'Rating',
      chipFormat: 'Format',
      chipGenre: 'Genre',
      chipAuthor: 'Author',
      chipReadingYear: 'Year',
      chipCover: 'Covers',
    },
  },
};
