export interface BooksCatalogI18n {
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
    persistenceError: string;
    lentBadge: string;
    lentBadgeAria: string;
  };
  catalog: {
    toolbarAria: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    viewModeGroupAria: string;
    sortLabel: string;
    statusFilterAria: string;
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
      discarded: string;
    };
    filterButton: string;
    filterButtonAria: string;
    activeFiltersBadgeAria: string;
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
      shelvesTitle: string;
      shelvesAll: string;
      lentOnlyLabel: string;
      lentOnlyHint: string;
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
      shelfPrefix: string;
      lentOnlyLabel: string;
    };
    bulk: {
      selectButton: string;
      selectButtonAria: string;
      doneButton: string;
      doneButtonAria: string;
      barAria: string;
      selectedCount: string;
      selectedCountSingle: string;
      selectAllVisible: string;
      clearSelection: string;
      selectBookAria: string;
      deselectBookAria: string;
      statusAction: string;
      genreAction: string;
      genreInputLabel: string;
      genrePlaceholder: string;
      genreApply: string;
      sagaAction: string;
      sagaSelectLabel: string;
      sagaInputLabel: string;
      sagaPlaceholder: string;
      sagaApply: string;
      sagaClear: string;
      shelfAction: string;
      shelfInputLabel: string;
      shelfPlaceholder: string;
      shelfApply: string;
      deleteAction: string;
      confirmDeleteTitle: string;
      confirmDeleteMessage: string;
      updatedToast: string;
      deletedToast: string;
    };
    shelvesStrip: {
      stripAria: string;
      label: string;
      allShelves: string;
      clearShelvesAria: string;
      manageShelves: string;
    };
    shelvesModal: {
      title: string;
      subtitle: string;
      closeAria: string;
      emptyTitle: string;
      emptyHint: string;
      bookCountSingular: string;
      bookCountPlural: string;
      filterAction: string;
      filterAria: string;
      renameAria: string;
      renameInputAria: string;
      renamePlaceholder: string;
      saveRenameAria: string;
      cancelRenameAria: string;
      renameEmptyError: string;
      removeAria: string;
      confirmRemoveTitle: string;
      confirmRemoveMessage: string;
      renamedToast: string;
      removedToast: string;
    };
  };
}

export const ES_BOOKS_CATALOG: BooksCatalogI18n = {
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
    persistenceError: 'No se pudo guardar en el almacenamiento local (cuota excedida o bloqueado).',
    lentBadge: 'Prestado',
    lentBadgeAria: 'Libro prestado a',
    confirmDeleteBookTitle: 'Eliminar libro',
    confirmDeleteBook:
      '¿Estás seguro de que deseas eliminar este libro? Se conservarán sus lecturas asociadas.',
    confirmDeleteLogTitle: 'Eliminar sesión de lectura',
    confirmDeleteLog: '¿Deseas borrar este registro de lectura?',
    confirmDeleteLogUnknownBook: 'Sesión de lectura',
  },
  catalog: {
    toolbarAria: 'Controles del catálogo de libros',
    searchPlaceholder: 'Buscar por título, autor o saga...',
    searchAria: 'Buscar en la biblioteca',
    clearSearchAria: 'Limpiar búsqueda',
    viewModeGroupAria: 'Selector de tipo de vista',
    sortLabel: 'Ordenar libros',
    statusFilterAria: 'Filtro por estado de lectura',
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
      discarded: 'Descartados',
    },
    filterButton: 'Filtros',
    filterButtonAria: 'Abrir filtros avanzados',
    activeFiltersBadgeAria: 'filtros activos',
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
      shelvesTitle: 'Estanterías personalizadas',
      shelvesAll: 'Todas',
      lentOnlyLabel: 'Solo prestados actualmente',
      lentOnlyHint: 'Muestra libros con un préstamo físico activo.',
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
      shelfPrefix: 'Estantería',
      lentOnlyLabel: 'Prestados',
    },
    bulk: {
      selectButton: 'Seleccionar',
      selectButtonAria: 'Activar modo de selección múltiple',
      doneButton: 'Listo',
      doneButtonAria: 'Salir del modo de selección múltiple',
      barAria: 'Acciones en lote sobre libros seleccionados',
      selectedCount: '{count} seleccionados',
      selectedCountSingle: '1 seleccionado',
      selectAllVisible: 'Sel. visibles ({count})',
      clearSelection: 'Deseleccionar',
      selectBookAria: 'Seleccionar libro',
      deselectBookAria: 'Deseleccionar libro',
      statusAction: 'Estado',
      genreAction: 'Género',
      genreInputLabel: 'Añadir género o etiqueta',
      genrePlaceholder: 'Ej. Fantasía, Pendiente...',
      genreApply: 'Añadir',
      sagaAction: 'Saga',
      sagaSelectLabel: 'Seleccionar saga existente',
      sagaInputLabel: 'O escribir nombre de saga',
      sagaPlaceholder: 'Nombre de la saga...',
      sagaApply: 'Asignar',
      sagaClear: 'Quitar saga',
      shelfAction: 'Estantería',
      shelfInputLabel: 'Asignar a estantería',
      shelfPlaceholder: 'Ej. Favoritos, Firmados...',
      shelfApply: 'Asignar',
      deleteAction: 'Eliminar',
      confirmDeleteTitle: 'Eliminar libros seleccionados',
      confirmDeleteMessage:
        '¿Seguro que quieres eliminar {count} libros seleccionados? Se borrarán también sus sesiones de lectura, portadas, eBooks y anotaciones.',
      updatedToast: '{count} libros actualizados',
      deletedToast: '{count} libros eliminados',
    },
    shelvesStrip: {
      stripAria: 'Filtro rápido por estanterías',
      label: 'Estanterías',
      allShelves: 'Todas',
      clearShelvesAria: 'Mostrar todas las estanterías',
      manageShelves: 'Gestionar',
    },
    shelvesModal: {
      title: 'Gestionar estanterías',
      subtitle: 'Filtra, renombra o elimina etiquetas de estantería en toda tu biblioteca.',
      closeAria: 'Cerrar gestor de estanterías',
      emptyTitle: 'No hay estanterías todavía',
      emptyHint:
        'Asigna estanterías al editar un libro o desde las acciones en lote para organizar tu biblioteca.',
      bookCountSingular: '1 libro',
      bookCountPlural: '{count} libros',
      filterAction: 'Filtrar',
      filterAria: 'Filtrar catálogo por «{name}»',
      renameAria: 'Renombrar estantería «{name}»',
      renameInputAria: 'Nuevo nombre de estantería',
      renamePlaceholder: 'Nombre de la estantería...',
      saveRenameAria: 'Guardar nuevo nombre',
      cancelRenameAria: 'Cancelar renombrado',
      renameEmptyError: 'El nombre de la estantería no puede estar vacío.',
      removeAria: 'Eliminar estantería «{name}»',
      confirmRemoveTitle: 'Eliminar estantería',
      confirmRemoveMessage:
        'Se quitará la etiqueta «{name}» de {count} libros. Tus libros no se eliminarán.',
      renamedToast: 'Estantería «{old}» renombrada a «{next}» ({count} libros)',
      removedToast: 'Estantería «{name}» eliminada de {count} libros',
    },
  },
};

export const EN_BOOKS_CATALOG: BooksCatalogI18n = {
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
    persistenceError: 'Could not save to local storage (quota exceeded or blocked).',
    lentBadge: 'Lent',
    lentBadgeAria: 'Book lent to',
    confirmDeleteBookTitle: 'Delete book',
    confirmDeleteBook:
      'Are you sure you want to delete this book? Associated reading logs will be preserved.',
    confirmDeleteLogTitle: 'Delete reading session',
    confirmDeleteLog: 'Do you want to delete this reading log?',
    confirmDeleteLogUnknownBook: 'Reading session',
  },
  catalog: {
    toolbarAria: 'Book catalog controls',
    searchPlaceholder: 'Search by title, author, or series...',
    searchAria: 'Search library',
    clearSearchAria: 'Clear search query',
    viewModeGroupAria: 'View mode selector',
    sortLabel: 'Sort books',
    statusFilterAria: 'Reading status filter',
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
      discarded: 'Discarded',
    },
    filterButton: 'Filters',
    filterButtonAria: 'Open advanced filters',
    activeFiltersBadgeAria: 'active filters',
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
      shelvesTitle: 'Custom shelves',
      shelvesAll: 'All',
      lentOnlyLabel: 'Currently lent only',
      lentOnlyHint: 'Show books with an active physical loan.',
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
      shelfPrefix: 'Shelf',
      lentOnlyLabel: 'Lent out',
    },
    bulk: {
      selectButton: 'Select',
      selectButtonAria: 'Enable multi-select mode',
      doneButton: 'Done',
      doneButtonAria: 'Exit multi-select mode',
      barAria: 'Bulk actions for selected books',
      selectedCount: '{count} selected',
      selectedCountSingle: '1 selected',
      selectAllVisible: 'Select visible ({count})',
      clearSelection: 'Clear',
      selectBookAria: 'Select book',
      deselectBookAria: 'Deselect book',
      statusAction: 'Status',
      genreAction: 'Genre',
      genreInputLabel: 'Add genre or tag',
      genrePlaceholder: 'e.g. Fantasy, Favorite...',
      genreApply: 'Add',
      sagaAction: 'Series',
      sagaSelectLabel: 'Choose existing series',
      sagaInputLabel: 'Or type series name',
      sagaPlaceholder: 'Series name...',
      sagaApply: 'Assign',
      sagaClear: 'Remove series',
      shelfAction: 'Shelf',
      shelfInputLabel: 'Assign to shelf',
      shelfPlaceholder: 'e.g. Favorites, Signed...',
      shelfApply: 'Assign',
      deleteAction: 'Delete',
      confirmDeleteTitle: 'Delete selected books',
      confirmDeleteMessage:
        'Are you sure you want to delete {count} selected books? Associated reading logs, covers, eBooks, and annotations will also be removed.',
      updatedToast: '{count} books updated',
      deletedToast: '{count} books deleted',
    },
    shelvesStrip: {
      stripAria: 'Quick custom shelves filter',
      label: 'Shelves',
      allShelves: 'All',
      clearShelvesAria: 'Show all shelves',
      manageShelves: 'Manage',
    },
    shelvesModal: {
      title: 'Manage shelves',
      subtitle: 'Filter, rename, or remove shelf labels across your library.',
      closeAria: 'Close shelves manager',
      emptyTitle: 'No custom shelves yet',
      emptyHint: 'Assign shelves when editing a book or via bulk actions to organize your library.',
      bookCountSingular: '1 book',
      bookCountPlural: '{count} books',
      filterAction: 'Filter',
      filterAria: 'Filter catalog by "{name}"',
      renameAria: 'Rename shelf "{name}"',
      renameInputAria: 'New shelf name',
      renamePlaceholder: 'Shelf name...',
      saveRenameAria: 'Save new name',
      cancelRenameAria: 'Cancel rename',
      renameEmptyError: 'Shelf name cannot be empty.',
      removeAria: 'Remove shelf "{name}"',
      confirmRemoveTitle: 'Remove shelf',
      confirmRemoveMessage:
        'This will remove the "{name}" label from {count} books. Your books will not be deleted.',
      renamedToast: 'Shelf "{old}" renamed to "{next}" ({count} books)',
      removedToast: 'Shelf "{name}" removed from {count} books',
    },
  },
};
