import { AnalyticsWidgetId } from '../../models/analytics-layout.model';

export interface AnalyticsI18n {
  stats: {
    title: string;
    subtitle: string;
    placeholderNote: string;
    periods: {
      groupAria: string;
      currentYear: string;
      last12Months: string;
      allTime: string;
      specificYearLabel: string;
      specificYearAria: string;
    };
    layout: {
      customizeButton: string;
      doneButton: string;
      resetButton: string;
      exportCardButton: string;
      toolbarAria: string;
      presetsLabel: string;
      presets: {
        editorial: string;
        minimalist: string;
        deepData: string;
        custom: string;
      };
      moveUp: string;
      moveDown: string;
      dragHandle: string;
      spanCompact: string;
      spanFull: string;
      toggleSpan: string;
      hideWidget: string;
      hiddenTrayTitle: string;
      hiddenTraySubtitle: string;
      restoreWidget: string;
      allHiddenTitle: string;
      allHiddenDescription: string;
      comingSoonBadge: string;
      comingSoonNote: string;
    };
    widgets: Record<AnalyticsWidgetId, string>;
    kpis: {
      completedBooks: string;
      completionRate: string;
      pagesRead: string;
      pagesPerDay: string;
      readingTime: string;
      pagesPerHour: string;
      streakAndConsistency: string;
      activeDays: string;
      bestStreak: string;
      currentStreak: string;
      daysUnit: string;
      hoursShort: string;
      minutesShort: string;
      averageRating: string;
      avgPagesPerBook: string;
      vsLabel: string;
    };
    velocity: {
      title: string;
      subtitle: string;
      metricsAria: string;
      pagesMetric: string;
      booksMetric: string;
      timeMetric: string;
      modeAria: string;
      barsMode: string;
      cumulativeMode: string;
      annualTargetLine: string;
      movingAverageLabel: string;
      periodTotal: string;
      periodAverage: string;
      averageLineLabel: string;
      emptyPeriod: string;
      selectedBucketLabel: string;
      pagesUnit: string;
      booksUnit: string;
      minutesUnit: string;
    };
    composition: {
      sectionTitle: string;
      formatsTitle: string;
      formatsSubtitle: string;
      totalBooksLabel: string;
      statusTitle: string;
      statusSubtitle: string;
      completionRateLabel: string;
      abandonmentRateLabel: string;
      ratingsTitle: string;
      ratingsSubtitle: string;
      averageRatingLabel: string;
      medianLabel: string;
      ratedBooksCountLabel: string;
      noRatingsYet: string;
      criticGenerous: string;
      criticBalanced: string;
      criticSelective: string;
      topAuthorsTitle: string;
      topAuthorsSubtitle: string;
      noAuthorsYet: string;
      noRatedAuthors: string;
      authorBooksUnit: string;
      authorPagesUnit: string;
    };
    habits: {
      sectionTitle: string;
      weekdayTitle: string;
      weekdaySubtitle: string;
      peakDayBadge: string;
      sessionsUnit: string;
      noSessionsYet: string;
      avgDaysUnit: string;
      rhythmTitle: string;
      rhythmSubtitle: string;
      splitTitle: string;
      weekdaysLabel: string;
      weekendLabel: string;
      avgPagesSessionLabel: string;
      longestSessionLabel: string;
      totalSessionsLabel: string;
      noSessionDepth: string;
    };
    heatmap: {
      title: string;
      subtitle: string;
      activeDaysLabel: string;
      totalPagesLabel: string;
      consistencyLabel: string;
      longestStreakLabel: string;
      booksUnit: string;
      bookSingularUnit: string;
      selectDayHint: string;
      empty: string;
      less: string;
      more: string;
      tooltipPages: string;
      tooltipSessions: string;
      estimatedBadge: string;
    };
    goalProjection: {
      title: string;
      subtitle: string;
      booksGoal: string;
      pagesGoal: string;
      onTrack: string;
      behind: string;
      aheadBy: string;
      behindBy: string;
      completed: string;
      noGoalCta: string;
      configureGoals: string;
      projectedDate: string;
      dailyPaceNeeded: string;
      todayPaceMarker: string;
      yearEndForecast: string;
      byDec31: string;
      readPrefix: string;
      readSuffix: string;
      targetReached: string;
      booksUnit: string;
      pagesUnit: string;
    };
    genres: {
      title: string;
      subtitle: string;
      empty: string;
      booksUnit: string;
      pagesUnit: string;
      shareLabel: string;
      unclassified: string;
      byBooks: string;
      byPages: string;
      byRating: string;
      showAll: string;
      showLess: string;
    };
    lengthLongevity: {
      title: string;
      subtitle: string;
      empty: string;
      shortBucket: string;
      mediumBucket: string;
      longBucket: string;
      epicBucket: string;
      avgPagesPerBook: string;
      avgDaysToFinish: string;
    };
    publicationEras: {
      title: string;
      subtitle: string;
      empty: string;
      decadeLabel: string;
      unknownYear: string;
    };
    sagas: {
      title: string;
      subtitle: string;
      empty: string;
      activeSagas: string;
      completedSagas: string;
      completionRate: string;
    };
    backlogPublishers: {
      title: string;
      subtitle: string;
      backlogTitle: string;
      publishersTitle: string;
      pendingBooks: string;
      estimatedClearTime: string;
      noPublishers: string;
    };
    records: {
      title: string;
      subtitle: string;
      empty: string;
      longestStreak: string;
      fastestBook: string;
      bestMonth: string;
      mostPagesDay: string;
      longestBook: string;
      shortestBook: string;
      highestRated: string;
      oldestClassic: string;
      bestYear: string;
    };
    drilldown: {
      title: string;
      subtitle: string;
      booksCount: string;
      close: string;
      openBook: string;
      openInCatalog: string;
      empty: string;
    };
    readingCard: {
      title: string;
      subtitle: string;
      downloadPng: string;
      copyImage: string;
      themeLabel: string;
      periodLabel: string;
      booksRead: string;
      pagesRead: string;
      activeDays: string;
      topGenre: string;
      streak: string;
      closeLabel: string;
      styles: {
        'editorial-light': string;
        'editorial-dark': string;
        'warm-parchment': string;
        'accent-bold': string;
      };
    };
    emptyState: {
      title: string;
      description: string;
      ctaAddBook: string;
    };
    topBooks: {
      longestTitle: string;
      longestSubtitle: string;
      highestRatedTitle: string;
      highestRatedSubtitle: string;
      scopeAria: string;
      scopeCompleted: string;
      scopeAll: string;
      showAll: string;
      showTopTen: string;
      pagesShort: string;
      emptyLongest: string;
      emptyRated: string;
      emptyCompletedHint: string;
    };
  };
}

export const ES_ANALYTICS: AnalyticsI18n = {
  stats: {
    title: 'Estadísticas',
    subtitle: 'Análisis detallado de tu actividad de lectura.',
    placeholderNote:
      'Los gráficos avanzados y métricas extendidas se implementarán en próximas fases.',
    periods: {
      groupAria: 'Selector de período de analítica',
      currentYear: 'Este año',
      last12Months: 'Últimos 12 meses',
      allTime: 'Todo el historial',
      specificYearLabel: 'Año',
      specificYearAria: 'Seleccionar año específico',
    },
    layout: {
      customizeButton: 'Personalizar',
      doneButton: 'Listo',
      resetButton: 'Restablecer',
      exportCardButton: 'Tarjeta de lectura',
      toolbarAria: 'Controles de diseño del panel',
      presetsLabel: 'Plantillas',
      presets: {
        editorial: 'Editorial',
        minimalist: 'Minimalista',
        deepData: 'Datos profundos',
        custom: 'Personalizado',
      },
      moveUp: 'Subir widget',
      moveDown: 'Bajar widget',
      dragHandle: 'Arrastrar para reordenar',
      spanCompact: 'Compacto',
      spanFull: 'Ancho completo',
      toggleSpan: 'Cambiar ancho',
      hideWidget: 'Ocultar widget',
      hiddenTrayTitle: 'Widgets ocultos',
      hiddenTraySubtitle: 'Pulsa para restaurar en tu panel',
      restoreWidget: 'Restaurar',
      allHiddenTitle: 'Todos los widgets están ocultos',
      allHiddenDescription: 'Restaura un widget o aplica una plantilla.',
      comingSoonBadge: 'Próximamente',
      comingSoonNote: 'Próximamente.',
    },
    widgets: {
      'kpi-grid': 'Resumen KPI',
      'activity-heatmap': 'Mapa de actividad',
      'reading-velocity': 'Velocidad de lectura',
      'goal-projection': 'Proyección de objetivos',
      'genre-distribution': 'Géneros y etiquetas',
      'top-authors': 'Autores más leídos',
      'library-composition': 'Composición del catálogo',
      'rating-profile': 'Perfil de valoraciones',
      'reading-habits': 'Hábitos semanales',
      'length-longevity': 'Extensión y duración',
      'publication-eras': 'Décadas de publicación',
      'saga-analytics': 'Progreso en sagas',
      'backlog-publishers': 'Pendientes y editoriales',
      'personal-records': 'Récords personales',
      'top-longest-books': 'Libros más largos',
      'top-rated-books': 'Mejor valorados',
    },
    kpis: {
      completedBooks: 'Libros completados',
      completionRate: 'Tasa de finalización',
      pagesRead: 'Páginas leídas',
      pagesPerDay: 'págs/día',
      readingTime: 'Tiempo de lectura',
      pagesPerHour: 'págs/h',
      streakAndConsistency: 'Racha y constancia',
      activeDays: 'días activos',
      bestStreak: 'Mejor racha',
      currentStreak: 'Racha actual',
      daysUnit: 'días',
      hoursShort: 'h',
      minutesShort: 'm',
      averageRating: 'Nota media',
      avgPagesPerBook: 'págs/libro',
      vsLabel: 'vs',
    },
    velocity: {
      title: 'Velocidad y tendencia temporal',
      subtitle: 'Evolución de tu lectura en el período seleccionado.',
      metricsAria: 'Métrica del gráfico de tendencia',
      pagesMetric: 'Páginas',
      booksMetric: 'Libros',
      timeMetric: 'Tiempo',
      modeAria: 'Modo de visualización',
      barsMode: 'Barras',
      cumulativeMode: 'Acumulado',
      annualTargetLine: 'Meta anual',
      movingAverageLabel: 'Media móvil',
      periodTotal: 'Total del período',
      periodAverage: 'Media',
      averageLineLabel: 'Media',
      emptyPeriod: 'Sin actividad registrada para esta métrica en el período.',
      selectedBucketLabel: 'Detalle seleccionado',
      pagesUnit: 'págs',
      booksUnit: 'libros',
      minutesUnit: 'min',
    },
    composition: {
      sectionTitle: 'Composición de la biblioteca',
      formatsTitle: 'Distribución por formato',
      formatsSubtitle: 'Proporción y páginas leídas según el soporte.',
      totalBooksLabel: 'libros',
      statusTitle: 'Estado del catálogo',
      statusSubtitle: 'Balance entre lecturas completadas, en curso y pendientes.',
      completionRateLabel: 'Finalización',
      abandonmentRateLabel: 'Abandono',
      ratingsTitle: 'Valoraciones',
      ratingsSubtitle: 'Distribución de puntuaciones sobre 10.',
      averageRatingLabel: 'Nota media',
      medianLabel: 'Mediana',
      ratedBooksCountLabel: 'libros valorados',
      noRatingsYet: 'Aún no hay libros valorados en este período.',
      criticGenerous: 'Generoso',
      criticBalanced: 'Equilibrado',
      criticSelective: 'Exigente',
      topAuthorsTitle: 'Autores más leídos',
      topAuthorsSubtitle: 'Clasificación por libros y páginas leídas.',
      noAuthorsYet: 'Sin autores registrados en este período.',
      noRatedAuthors: 'Sin autores valorados.',
      authorBooksUnit: 'libros',
      authorPagesUnit: 'págs',
    },
    habits: {
      sectionTitle: 'Hábitos e hitos de lectura',
      weekdayTitle: 'Ritmo por día de la semana',
      weekdaySubtitle: 'Actividad acumulada según tus sesiones registradas.',
      peakDayBadge: 'Día estrella',
      sessionsUnit: 'sesiones',
      noSessionsYet:
        'Registra sesiones de lectura con fecha para descubrir tu ritmo semanal por días.',
      avgDaysUnit: 'días',
      rhythmTitle: 'Profundidad de sesión',
      rhythmSubtitle: 'Entre semana y media por sesión.',
      splitTitle: 'Entre semana vs. Fin de semana',
      weekdaysLabel: 'Entre semana',
      weekendLabel: 'Fin de semana',
      avgPagesSessionLabel: 'Media / sesión',
      longestSessionLabel: 'Sesión récord',
      totalSessionsLabel: 'Sesiones',
      noSessionDepth: 'Sin sesiones registradas.',
    },
    heatmap: {
      title: 'Mapa de actividad diaria',
      subtitle: 'Constancia de lectura día a día en los últimos meses.',
      activeDaysLabel: 'días con lectura',
      totalPagesLabel: 'páginas registradas',
      consistencyLabel: 'Constancia',
      longestStreakLabel: 'Mejor racha',
      booksUnit: 'libros',
      bookSingularUnit: 'libro',
      selectDayHint: 'Selecciona un día.',
      empty: 'Registra sesiones para iluminar tu calendario de lectura.',
      less: 'Menos',
      more: 'Más',
      tooltipPages: 'págs',
      tooltipSessions: 'sesiones',
      estimatedBadge: 'Estimado',
    },
    goalProjection: {
      title: 'Proyección de objetivos',
      subtitle: 'Ritmo estimado frente a tu meta anual.',
      booksGoal: 'Meta de libros',
      pagesGoal: 'Meta de páginas',
      onTrack: 'En ritmo',
      behind: 'Por debajo',
      aheadBy: 'Adelantado por',
      behindBy: 'Por detrás por',
      completed: 'Completado',
      noGoalCta: 'Configura tus metas anuales en Ajustes para ver tu proyección.',
      configureGoals: 'Configurar metas',
      projectedDate: 'Fecha estimada',
      dailyPaceNeeded: 'Ritmo necesario',
      todayPaceMarker: 'Ritmo esperado hoy',
      yearEndForecast: 'A tu ritmo actual',
      byDec31: 'para el 31 dic',
      readPrefix: 'Lee',
      readSuffix: 'págs/día para alcanzar tu meta anual',
      targetReached: '¡Meta anual alcanzada!',
      booksUnit: 'libros',
      pagesUnit: 'págs',
    },
    genres: {
      title: 'Distribución por género',
      subtitle: 'Temáticas por libros y páginas.',
      empty: 'Asigna géneros a tus libros.',
      booksUnit: 'libros',
      pagesUnit: 'págs',
      shareLabel: 'del total',
      unclassified: 'Sin género',
      byBooks: 'Libros',
      byPages: 'Páginas',
      byRating: 'Nota',
      showAll: 'Ver todos',
      showLess: 'Ver menos',
    },
    lengthLongevity: {
      title: 'Extensión y duración',
      subtitle: 'Páginas y tiempo hasta completar.',
      empty: 'Añade libros con páginas.',
      shortBucket: 'Cortos (<200)',
      mediumBucket: 'Medios (200-400)',
      longBucket: 'Largos (400-650)',
      epicBucket: 'Épicos (650+)',
      avgPagesPerBook: 'Media de páginas',
      avgDaysToFinish: 'Media de días',
    },
    publicationEras: {
      title: 'Décadas de publicación',
      subtitle: 'Décadas de publicación.',
      empty: 'Añade el año de publicación.',
      decadeLabel: 'Década',
      unknownYear: 'Año desconocido',
    },
    sagas: {
      title: 'Analítica de sagas',
      subtitle: 'Progreso de tus series.',
      empty: 'Agrupa libros en sagas.',
      activeSagas: 'Sagas activas',
      completedSagas: 'Sagas completadas',
      completionRate: 'Progreso medio',
    },
    backlogPublishers: {
      title: 'Pendientes y editoriales',
      subtitle: 'Cola de lectura y editoriales.',
      backlogTitle: 'Cola de lectura',
      publishersTitle: 'Editoriales destacadas',
      pendingBooks: 'libros pendientes',
      estimatedClearTime: 'tiempo estimado',
      noPublishers: 'Sin editoriales registradas.',
    },
    records: {
      title: 'Récords personales',
      subtitle: 'Tus mejores marcas históricas.',
      empty: 'Completa libros para desbloquear récords.',
      longestStreak: 'Mayor racha',
      fastestBook: 'Lectura más rápida',
      bestMonth: 'Mejor mes',
      mostPagesDay: 'Día récord',
      longestBook: 'Libro más largo',
      shortestBook: 'Lectura más breve',
      highestRated: 'Obra mejor valorada',
      oldestClassic: 'Clásico más antiguo',
      bestYear: 'Año más prolífico',
    },
    drilldown: {
      title: 'Detalle del segmento',
      subtitle: 'Libros incluidos en esta selección.',
      booksCount: 'libros',
      close: 'Cerrar',
      openBook: 'Ver detalle',
      openInCatalog: 'Ver catálogo',
      empty: 'Sin coincidencias.',
    },
    readingCard: {
      title: 'Tarjeta de lectura',
      subtitle: 'Genera una tarjeta visual lista para compartir.',
      downloadPng: 'Descargar PNG',
      copyImage: 'Copiar imagen',
      themeLabel: 'Estilo',
      periodLabel: 'Período',
      booksRead: 'Libros leídos',
      pagesRead: 'Páginas leídas',
      activeDays: 'Días con lectura',
      topGenre: 'Género principal',
      streak: 'Mejor racha',
      closeLabel: 'Cerrar vista previa',
      styles: {
        'editorial-light': 'Editorial Claro',
        'editorial-dark': 'Obsidiana',
        'warm-parchment': 'Pergamino',
        'accent-bold': 'Acento Intenso',
      },
    },
    emptyState: {
      title: 'Tu panel de analítica está esperando tu primer libro',
      description: 'Añade libros y registra lecturas para ver tus estadísticas.',
      ctaAddBook: 'Añadir primer libro',
    },
    topBooks: {
      longestTitle: 'Libros con más páginas',
      longestSubtitle: 'Ranking por extensión total en páginas',
      highestRatedTitle: 'Libros mejor valorados',
      highestRatedSubtitle: 'Ranking por puntuación personal',
      scopeAria: 'Filtrar por estado',
      scopeCompleted: 'Solo completados',
      scopeAll: 'Todos',
      showAll: 'Ver todos',
      showTopTen: 'Ver top 10',
      pagesShort: 'págs.',
      emptyLongest: 'No hay libros con páginas registradas en este período.',
      emptyRated: 'No hay libros valorados en este período.',
      emptyCompletedHint: 'No hay libros completados que coincidan; prueba con «Todos».',
    },
  },
};

export const EN_ANALYTICS: AnalyticsI18n = {
  stats: {
    title: 'Statistics',
    subtitle: 'Detailed analytics of your reading activity.',
    placeholderNote: 'Advanced charts and extended metrics will be added in upcoming phases.',
    periods: {
      groupAria: 'Analytics period selector',
      currentYear: 'This year',
      last12Months: 'Last 12 months',
      allTime: 'All time',
      specificYearLabel: 'Year',
      specificYearAria: 'Select specific year',
    },
    layout: {
      customizeButton: 'Customize',
      doneButton: 'Done',
      resetButton: 'Reset',
      exportCardButton: 'Reading Card',
      toolbarAria: 'Dashboard layout controls',
      presetsLabel: 'Presets',
      presets: {
        editorial: 'Editorial',
        minimalist: 'Minimalist',
        deepData: 'Deep Data',
        custom: 'Custom',
      },
      moveUp: 'Move widget up',
      moveDown: 'Move widget down',
      dragHandle: 'Drag to reorder',
      spanCompact: 'Compact',
      spanFull: 'Full width',
      toggleSpan: 'Toggle width',
      hideWidget: 'Hide widget',
      hiddenTrayTitle: 'Hidden widgets',
      hiddenTraySubtitle: 'Tap to restore to your dashboard',
      restoreWidget: 'Restore',
      allHiddenTitle: 'All widgets are hidden',
      allHiddenDescription: 'Restore a widget or apply a preset.',
      comingSoonBadge: 'Coming soon',
      comingSoonNote: 'Coming soon.',
    },
    widgets: {
      'kpi-grid': 'KPI Summary',
      'activity-heatmap': 'Activity Heatmap',
      'reading-velocity': 'Reading Velocity',
      'goal-projection': 'Goal Projection',
      'genre-distribution': 'Genres & Tags',
      'top-authors': 'Top Authors',
      'library-composition': 'Catalog Composition',
      'rating-profile': 'Rating Profile',
      'reading-habits': 'Weekly Habits',
      'length-longevity': 'Length & Pace',
      'publication-eras': 'Publication Eras',
      'saga-analytics': 'Saga Progress',
      'backlog-publishers': 'Backlog & Publishers',
      'personal-records': 'Personal Records',
      'top-longest-books': 'Longest Books',
      'top-rated-books': 'Highest-Rated Books',
    },
    kpis: {
      completedBooks: 'Completed books',
      completionRate: 'Completion rate',
      pagesRead: 'Pages read',
      pagesPerDay: 'pages/day',
      readingTime: 'Reading time',
      pagesPerHour: 'pages/h',
      streakAndConsistency: 'Streak & consistency',
      activeDays: 'active days',
      bestStreak: 'Best streak',
      currentStreak: 'Current streak',
      daysUnit: 'days',
      hoursShort: 'h',
      minutesShort: 'm',
      averageRating: 'Average rating',
      avgPagesPerBook: 'pages/book',
      vsLabel: 'vs',
    },
    velocity: {
      title: 'Reading velocity & trends',
      subtitle: 'Progress over the selected timeframe.',
      metricsAria: 'Trend chart metric',
      pagesMetric: 'Pages',
      booksMetric: 'Books',
      timeMetric: 'Time',
      modeAria: 'Chart view mode',
      barsMode: 'Bars',
      cumulativeMode: 'Cumulative',
      annualTargetLine: 'Annual target',
      movingAverageLabel: 'Moving avg',
      periodTotal: 'Period total',
      periodAverage: 'Average',
      averageLineLabel: 'Avg',
      emptyPeriod: 'No activity recorded for this metric in the selected period.',
      selectedBucketLabel: 'Selected breakdown',
      pagesUnit: 'pages',
      booksUnit: 'books',
      minutesUnit: 'min',
    },
    composition: {
      sectionTitle: 'Library composition',
      formatsTitle: 'Format distribution',
      formatsSubtitle: 'Share and pages read across book formats.',
      totalBooksLabel: 'books',
      statusTitle: 'Catalog status',
      statusSubtitle: 'Balance across completed, active, and queued reads.',
      completionRateLabel: 'Completion',
      abandonmentRateLabel: 'Dropped',
      ratingsTitle: 'Ratings',
      ratingsSubtitle: 'Score distribution out of 10.',
      averageRatingLabel: 'Average score',
      medianLabel: 'Median',
      ratedBooksCountLabel: 'rated books',
      noRatingsYet: 'No rated books in this period yet.',
      criticGenerous: 'Generous',
      criticBalanced: 'Balanced',
      criticSelective: 'Selective',
      topAuthorsTitle: 'Top authors',
      topAuthorsSubtitle: 'Ranked by books and pages read.',
      noAuthorsYet: 'No authors recorded in this period.',
      noRatedAuthors: 'No rated authors.',
      authorBooksUnit: 'books',
      authorPagesUnit: 'pages',
    },
    habits: {
      sectionTitle: 'Reading habits & milestones',
      weekdayTitle: 'Weekday reading pace',
      weekdaySubtitle: 'Cumulative activity across your logged sessions.',
      peakDayBadge: 'Peak day',
      sessionsUnit: 'sessions',
      noSessionsYet: 'Log dated reading sessions to uncover your weekly pace by weekday.',
      avgDaysUnit: 'days',
      rhythmTitle: 'Session depth',
      rhythmSubtitle: 'Weekday balance and session average.',
      splitTitle: 'Weekdays vs. Weekend',
      weekdaysLabel: 'Weekdays',
      weekendLabel: 'Weekend',
      avgPagesSessionLabel: 'Avg / session',
      longestSessionLabel: 'Longest session',
      totalSessionsLabel: 'Sessions',
      noSessionDepth: 'No sessions logged yet.',
    },
    heatmap: {
      title: 'Daily activity heatmap',
      subtitle: 'Day-by-day reading consistency across recent months.',
      activeDaysLabel: 'active days',
      totalPagesLabel: 'logged pages',
      consistencyLabel: 'Consistency',
      longestStreakLabel: 'Longest streak',
      booksUnit: 'books',
      bookSingularUnit: 'book',
      selectDayHint: 'Select a day.',
      empty: 'Log reading sessions to light up your reading calendar.',
      less: 'Less',
      more: 'More',
      tooltipPages: 'pages',
      tooltipSessions: 'sessions',
      estimatedBadge: 'Estimated',
    },
    goalProjection: {
      title: 'Goal projection',
      subtitle: 'Estimated pace against your annual reading target.',
      booksGoal: 'Books goal',
      pagesGoal: 'Pages goal',
      onTrack: 'On track',
      behind: 'Behind pace',
      aheadBy: 'Ahead by',
      behindBy: 'Behind by',
      completed: 'Completed',
      noGoalCta: 'Set your annual goals in Settings to unlock pace projections.',
      configureGoals: 'Configure goals',
      projectedDate: 'Projected date',
      dailyPaceNeeded: 'Pace needed',
      todayPaceMarker: 'Expected pace today',
      yearEndForecast: 'At your current pace',
      byDec31: 'by Dec 31',
      readPrefix: 'Read',
      readSuffix: 'pages/day to reach your annual target',
      targetReached: 'Annual target reached!',
      booksUnit: 'books',
      pagesUnit: 'pages',
    },
    genres: {
      title: 'Genre distribution',
      subtitle: 'Topics by books and pages.',
      empty: 'Assign genres to your books.',
      booksUnit: 'books',
      pagesUnit: 'pages',
      shareLabel: 'of total',
      unclassified: 'Unclassified',
      byBooks: 'Books',
      byPages: 'Pages',
      byRating: 'Rating',
      showAll: 'Show all',
      showLess: 'Show less',
    },
    lengthLongevity: {
      title: 'Length & pace',
      subtitle: 'Page count and completion pace.',
      empty: 'Add books with page counts.',
      shortBucket: 'Short (<200)',
      mediumBucket: 'Medium (200-400)',
      longBucket: 'Long (400-650)',
      epicBucket: 'Epic (650+)',
      avgPagesPerBook: 'Avg pages',
      avgDaysToFinish: 'Avg days',
    },
    publicationEras: {
      title: 'Publication eras',
      subtitle: 'Publication decades.',
      empty: 'Add publication years.',
      decadeLabel: 'Decade',
      unknownYear: 'Unknown year',
    },
    sagas: {
      title: 'Saga analytics',
      subtitle: 'Progress across your series.',
      empty: 'Group books into sagas.',
      activeSagas: 'Active sagas',
      completedSagas: 'Completed sagas',
      completionRate: 'Average progress',
    },
    backlogPublishers: {
      title: 'Backlog & publishers',
      subtitle: 'Reading queue and publishers.',
      backlogTitle: 'Reading queue',
      publishersTitle: 'Top publishers',
      pendingBooks: 'pending books',
      estimatedClearTime: 'est. clear time',
      noPublishers: 'No publishers recorded.',
    },
    records: {
      title: 'Personal records',
      subtitle: 'All-time reading highlights.',
      empty: 'Complete books to unlock records.',
      longestStreak: 'Longest streak',
      fastestBook: 'Fastest read',
      bestMonth: 'Best month',
      mostPagesDay: 'Peak day',
      longestBook: 'Longest book',
      shortestBook: 'Shortest read',
      highestRated: 'Highest rated',
      oldestClassic: 'Oldest classic',
      bestYear: 'Most prolific year',
    },
    drilldown: {
      title: 'Segment details',
      subtitle: 'Books matching this selection.',
      booksCount: 'books',
      close: 'Close',
      openBook: 'View details',
      openInCatalog: 'View catalog',
      empty: 'No matching books.',
    },
    readingCard: {
      title: 'Reading Card',
      subtitle: 'Generate a shareable visual summary card.',
      downloadPng: 'Download PNG',
      copyImage: 'Copy image',
      themeLabel: 'Style',
      periodLabel: 'Period',
      booksRead: 'Books read',
      pagesRead: 'Pages read',
      activeDays: 'Active reading days',
      topGenre: 'Top genre',
      streak: 'Best streak',
      closeLabel: 'Close preview',
      styles: {
        'editorial-light': 'Editorial Light',
        'editorial-dark': 'Obsidian Dark',
        'warm-parchment': 'Warm Parchment',
        'accent-bold': 'Bold Accent',
      },
    },
    emptyState: {
      title: 'Your analytics suite is waiting for your first book',
      description: 'Add books and log reading sessions to unlock your stats.',
      ctaAddBook: 'Add first book',
    },
    topBooks: {
      longestTitle: 'Longest Books',
      longestSubtitle: 'Ranked by total page count',
      highestRatedTitle: 'Highest-Rated Books',
      highestRatedSubtitle: 'Ranked by personal rating',
      scopeAria: 'Filter by status',
      scopeCompleted: 'Completed only',
      scopeAll: 'All',
      showAll: 'Show all',
      showTopTen: 'Show top 10',
      pagesShort: 'pages',
      emptyLongest: 'No books with recorded pages in this period.',
      emptyRated: 'No rated books in this period.',
      emptyCompletedHint: 'No matching completed books; try switching to "All".',
    },
  },
};
