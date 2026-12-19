export interface DashboardI18n {
  dashboard: {
    title: string;
    subtitle: string;
    metricsAria: string;
    books: string;
    reading: string;
    completed: string;
    pages: string;
    speed: string;
    pagesPerHourUnit: string;
    statusDistribution: string;
    viewFullAnalytics: string;
    currentlyReading: string;
    otherActiveReads: string;
    progress: string;
    currentPageLabel: string;
    updatePageAction: string;
    pageInputAria: string;
    openFullLogAction: string;
    openFullLogAria: string;
    viewBookDetailAction: string;
    viewBookDetailAriaPrefix: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    addFirstBook: string;
    noActiveReadsTitle: string;
    noActiveReadsSubtitle: string;
    startReadingAction: string;
    allCompletedTitle: string;
    allCompletedSubtitle: string;
    addNewBook: string;
    pageInputMustBeGreater: string;
    confirmCompletionTitle: string;
    confirmCompletionMessage: string;
    confirmCompletionAction: string;
    streakTitle: string;
    streakDaysLabel: string;
    streakTodayDone: string;
    streakTodayPending: string;
    streakKeepAliveNudge: string;
    streakNextStageLabel: string;
    streakTiers: Record<
      | 'dormant'
      | 'spark'
      | 'small-flame'
      | 'growing-flame'
      | 'intense-flame'
      | 'bonfire'
      | 'radiant-blaze'
      | 'eternal-flame',
      {
        label: string;
        message: string;
      }
    >;
    longestStreakLabel: string;
    weekDays: {
      mon: string;
      tue: string;
      wed: string;
      thu: string;
      fri: string;
      sat: string;
      sun: string;
    };
    annualGoalsTitle: string;
    editGoalsAction: string;
    booksGoalLabel: string;
    pagesGoalLabel: string;
    booksRemainingLabel: string;
    pagesRemainingLabel: string;
    goalsCompletedBadge: string;
    recentActivityTitle: string;
    recentSessionSingular: string;
    recentSessionPlural: string;
    viewAllSessionsAction: string;
    noRecentActivity: string;
    pagesReadBadge: string;
    minutesBadge: string;
    editGoalModalTitle: string;
    targetBooksInputLabel: string;
    targetPagesInputLabel: string;
    quoteRecall: {
      sectionTitle: string;
      shuffleAction: string;
      shuffleAria: string;
      openBookAction: string;
      openInReaderAction: string;
      exportCardAction: string;
      expandAction: string;
      collapseAction: string;
      typeQuote: string;
      typeNote: string;
      typeBookmark: string;
      pageBadgePrefix: string;
      favoriteAria: string;
    };
  };
}

export const ES_DASHBOARD: DashboardI18n = {
  dashboard: {
    title: 'Resumen de lectura',
    subtitle: 'Tu actividad y progreso en un solo vistazo.',
    metricsAria: 'Resumen de lectura',
    books: 'Libros',
    reading: 'Leyendo',
    completed: 'Completados',
    pages: 'Páginas',
    speed: 'Velocidad',
    pagesPerHourUnit: 'pp/h',
    statusDistribution: 'Distribución por estado',
    viewFullAnalytics: 'Ver historial',
    currentlyReading: 'Leyendo ahora',
    otherActiveReads: 'Otras lecturas en curso',
    progress: 'Progreso',
    currentPageLabel: 'Página actual',
    updatePageAction: 'Actualizar',
    pageInputAria: 'Número de página actual',
    openFullLogAction: 'Añadir lectura detallada',
    openFullLogAria: 'Abrir registro completo de lectura',
    viewBookDetailAction: 'Ver detalle',
    viewBookDetailAriaPrefix: 'Ver detalles de',
    welcomeTitle: '¡Te damos la bienvenida a Pawlum!',
    welcomeSubtitle:
      'Tu espacio privado y local para registrar tus lecturas y hábitos. Empieza añadiendo tu primer libro.',
    addFirstBook: 'Añadir mi primer libro',
    noActiveReadsTitle: 'Sin lecturas en curso',
    noActiveReadsSubtitle: 'Elige un libro de tu lista de pendientes para empezar a leer:',
    startReadingAction: 'Empezar a leer',
    allCompletedTitle: '¡Biblioteca al día!',
    allCompletedSubtitle: 'Has completado todos tus libros registrados. ¡Enhorabuena!',
    addNewBook: 'Añadir nuevo libro',
    pageInputMustBeGreater: 'La página debe ser mayor a la actual',
    confirmCompletionTitle: '¿Has terminado este libro?',
    confirmCompletionMessage:
      'Estás a punto de registrar la página final. El libro pasará al estado Completado con fecha de hoy.',
    confirmCompletionAction: 'Sí, completar libro',
    streakTitle: 'Racha de lectura',
    streakDaysLabel: 'días seguidos',
    streakTodayDone: '¡Lectura de hoy completada!',
    streakTodayPending: 'Lee hoy para mantener la racha',
    streakKeepAliveNudge: 'Lee unas páginas hoy para mantener viva tu llama.',
    streakNextStageLabel: 'Siguiente nivel',
    streakTiers: {
      dormant: {
        label: 'Brasa dormida',
        message: 'Hoy es un gran día para encender tu primera chispa.',
      },
      spark: {
        label: 'Chispa inicial',
        message: 'Todo gran hábito comienza con una pequeña chispa.',
      },
      'small-flame': {
        label: 'Llama pequeña',
        message: 'Tu constancia empieza a tomar fuerza día a día.',
      },
      'growing-flame': {
        label: 'Llama viva',
        message: '¡Más de una semana! Tu hábito de lectura ya brilla.',
      },
      'intense-flame': {
        label: 'Llama intensa',
        message: 'Dos semanas o más de impulso imparable.',
      },
      bonfire: {
        label: 'Hoguera',
        message: '¡Un mes entero ardiendo con fuerza!',
      },
      'radiant-blaze': {
        label: 'Hoguera radiante',
        message: 'Sesenta días o más: una disciplina admirable.',
      },
      'eternal-flame': {
        label: 'Llama eterna',
        message: '¡Cien días o más! Tu llama eterna es imparable.',
      },
    },
    longestStreakLabel: 'Récord histórico',
    weekDays: {
      mon: 'L',
      tue: 'M',
      wed: 'X',
      thu: 'J',
      fri: 'V',
      sat: 'S',
      sun: 'D',
    },
    annualGoalsTitle: 'Metas anuales',
    editGoalsAction: 'Editar metas',
    booksGoalLabel: 'Libros leídos',
    pagesGoalLabel: 'Páginas leídas',
    booksRemainingLabel: 'libros restantes',
    pagesRemainingLabel: 'págs. restantes',
    goalsCompletedBadge: '¡Metas anuales completadas!',
    recentActivityTitle: 'Actividad reciente',
    recentSessionSingular: 'sesión reciente',
    recentSessionPlural: 'sesiones recientes',
    viewAllSessionsAction: 'Ver todo el historial',
    noRecentActivity: 'Aún no has registrado sesiones de lectura.',
    pagesReadBadge: 'págs.',
    minutesBadge: 'min.',
    editGoalModalTitle: 'Configurar metas anuales',
    targetBooksInputLabel: 'Objetivo de libros',
    targetPagesInputLabel: 'Objetivo de páginas',
    quoteRecall: {
      sectionTitle: 'Recuerdo de lectura',
      shuffleAction: 'Otra cita',
      shuffleAria: 'Mostrar otra cita o nota aleatoria',
      openBookAction: 'Abrir libro',
      openInReaderAction: 'Leer en lector',
      exportCardAction: 'Compartir tarjeta',
      expandAction: 'Leer más',
      collapseAction: 'Ver menos',
      typeQuote: 'Cita',
      typeNote: 'Nota',
      typeBookmark: 'Marcador',
      pageBadgePrefix: 'p.',
      favoriteAria: 'Destacada',
    },
  },
};

export const EN_DASHBOARD: DashboardI18n = {
  dashboard: {
    title: 'Reading Overview',
    subtitle: 'Your reading activity and progress at a glance.',
    metricsAria: 'Reading summary',
    books: 'Books',
    reading: 'Reading',
    completed: 'Completed',
    pages: 'Pages',
    speed: 'Speed',
    pagesPerHourUnit: 'p/h',
    statusDistribution: 'Status distribution',
    viewFullAnalytics: 'View full history',
    currentlyReading: 'Currently Reading',
    otherActiveReads: 'Other Active Reads',
    progress: 'Progress',
    currentPageLabel: 'Current page',
    updatePageAction: 'Update',
    pageInputAria: 'Current page number input',
    openFullLogAction: 'Add detailed session',
    openFullLogAria: 'Open full reading log editor',
    viewBookDetailAction: 'Details',
    viewBookDetailAriaPrefix: 'View details for',
    welcomeTitle: 'Welcome to Pawlum!',
    welcomeSubtitle:
      'Your private, local sanctuary to log books and build reading habits. Start by adding your first book.',
    addFirstBook: 'Add my first book',
    noActiveReadsTitle: 'No active reads',
    noActiveReadsSubtitle: 'Pick a book from your pending list to start reading:',
    startReadingAction: 'Start reading',
    allCompletedTitle: 'All caught up!',
    allCompletedSubtitle: 'You have completed all registered books in your library. Great job!',
    addNewBook: 'Add new book',
    pageInputMustBeGreater: 'Page must be greater than current page',
    confirmCompletionTitle: 'Finished this book?',
    confirmCompletionMessage:
      'You are about to log the final page. The book will be marked as Completed with today as the completion date.',
    confirmCompletionAction: 'Yes, complete book',
    streakTitle: 'Reading Streak',
    streakDaysLabel: 'days in a row',
    streakTodayDone: 'Today reading completed!',
    streakTodayPending: 'Read today to maintain your streak',
    streakKeepAliveNudge: 'Read a few pages today to keep your flame alive.',
    streakNextStageLabel: 'Next stage',
    streakTiers: {
      dormant: {
        label: 'Dormant ember',
        message: 'Today is a great day to light your first spark.',
      },
      spark: {
        label: 'First spark',
        message: 'Every great habit begins with a small spark.',
      },
      'small-flame': {
        label: 'Small flame',
        message: 'Your consistency is starting to catch fire day by day.',
      },
      'growing-flame': {
        label: 'Growing flame',
        message: 'Over a week strong! Your reading habit is shining.',
      },
      'intense-flame': {
        label: 'Intense flame',
        message: 'Two weeks and counting of unstoppable momentum.',
      },
      bonfire: {
        label: 'Bonfire',
        message: 'A full month burning bright!',
      },
      'radiant-blaze': {
        label: 'Radiant blaze',
        message: 'Sixty days and beyond: remarkable dedication.',
      },
      'eternal-flame': {
        label: 'Eternal flame',
        message: 'One hundred days or more! Your eternal flame is unstoppable.',
      },
    },
    longestStreakLabel: 'All-time best',
    weekDays: {
      mon: 'M',
      tue: 'T',
      wed: 'W',
      thu: 'T',
      fri: 'F',
      sat: 'S',
      sun: 'S',
    },
    annualGoalsTitle: 'Annual Goals',
    editGoalsAction: 'Edit goals',
    booksGoalLabel: 'Books read',
    pagesGoalLabel: 'Pages read',
    booksRemainingLabel: 'books left',
    pagesRemainingLabel: 'pages left',
    goalsCompletedBadge: 'Annual goals completed!',
    recentActivityTitle: 'Recent Activity',
    recentSessionSingular: 'recent session',
    recentSessionPlural: 'recent sessions',
    viewAllSessionsAction: 'View all sessions',
    noRecentActivity: 'No reading sessions logged yet.',
    pagesReadBadge: 'pages',
    minutesBadge: 'min.',
    editGoalModalTitle: 'Set Annual Goals',
    targetBooksInputLabel: 'Target books',
    targetPagesInputLabel: 'Target pages',
    quoteRecall: {
      sectionTitle: 'Reading recall',
      shuffleAction: 'Shuffle',
      shuffleAria: 'Show another random quote or note',
      openBookAction: 'Open book',
      openInReaderAction: 'Open in reader',
      exportCardAction: 'Share card',
      expandAction: 'Read more',
      collapseAction: 'Show less',
      typeQuote: 'Quote',
      typeNote: 'Note',
      typeBookmark: 'Bookmark',
      pageBadgePrefix: 'p.',
      favoriteAria: 'Favorite',
    },
  },
};
