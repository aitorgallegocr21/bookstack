import { AnalyticsWidgetId } from '../../../models/analytics-layout.model';

export interface AnalyticsShellI18n {
  title: string;
  subtitle: string;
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
    sessionHistoryButton: string;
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
  emptyState: {
    title: string;
    description: string;
    ctaAddBook: string;
  };
}

export const ES_ANALYTICS_SHELL: AnalyticsShellI18n = {
  title: 'Estadísticas',
  subtitle: 'Análisis detallado de tu actividad de lectura.',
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
    sessionHistoryButton: 'Historial de sesiones',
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
  emptyState: {
    title: 'Tu panel de analítica está esperando tu primer libro',
    description: 'Añade libros y registra lecturas para ver tus estadísticas.',
    ctaAddBook: 'Añadir primer libro',
  },
};

export const EN_ANALYTICS_SHELL: AnalyticsShellI18n = {
  title: 'Statistics',
  subtitle: 'Detailed analytics of your reading activity.',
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
    sessionHistoryButton: 'Session history',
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
  emptyState: {
    title: 'Your analytics suite is waiting for your first book',
    description: 'Add books and log reading sessions to unlock your stats.',
    ctaAddBook: 'Add first book',
  },
};
