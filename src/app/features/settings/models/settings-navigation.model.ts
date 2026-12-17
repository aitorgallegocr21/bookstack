export type SettingsTabId = 'general' | 'catalog' | 'data' | 'privacy' | 'advanced';

export type SettingsTabIconKey =
  'palette' | 'book-open' | 'database' | 'shield-check' | 'sliders-horizontal';

export interface SettingsTabDefinition {
  readonly id: SettingsTabId;
  readonly icon: SettingsTabIconKey;
  readonly isDangerTone?: boolean;
}

export interface SettingsSearchEntry {
  readonly id: string;
  readonly tab: SettingsTabId;
  readonly settingId: string;
  readonly titleEs: string;
  readonly titleEn: string;
  readonly descriptionEs: string;
  readonly descriptionEn: string;
  readonly keywords: readonly string[];
}

export const SETTINGS_TAB_IDS: readonly SettingsTabId[] = [
  'general',
  'catalog',
  'data',
  'privacy',
  'advanced',
] as const;

export const SETTINGS_TABS: readonly SettingsTabDefinition[] = [
  { id: 'general', icon: 'palette' },
  { id: 'catalog', icon: 'book-open' },
  { id: 'data', icon: 'database' },
  { id: 'privacy', icon: 'shield-check' },
  { id: 'advanced', icon: 'sliders-horizontal', isDangerTone: true },
] as const;

export const SETTINGS_SEARCH_ENTRIES: readonly SettingsSearchEntry[] = [
  {
    id: 'language',
    tab: 'general',
    settingId: 'preferences',
    titleEs: 'Idioma de la interfaz',
    titleEn: 'Interface language',
    descriptionEs: 'Cambia entre español e inglés en toda la aplicación.',
    descriptionEn: 'Switch between Spanish and English across the app.',
    keywords: ['idioma', 'language', 'espanol', 'english', 'locale', 'es', 'en'],
  },
  {
    id: 'theme-accent',
    tab: 'general',
    settingId: 'preferences',
    titleEs: 'Tema visual, color de acento y movimiento reducido',
    titleEn: 'Visual theme, accent color & reduced motion',
    descriptionEs: 'Personaliza modo claro/oscuro, paleta de acento y animaciones.',
    descriptionEn: 'Customize light/dark mode, accent palette, and animations.',
    keywords: [
      'tema',
      'theme',
      'oscuro',
      'dark',
      'claro',
      'light',
      'acento',
      'accent',
      'animaciones',
      'motion',
    ],
  },
  {
    id: 'dock-layout',
    tab: 'general',
    settingId: 'preferences',
    titleEs: 'Posición del dock (escritorio y móvil)',
    titleEn: 'Dock position (desktop & mobile)',
    descriptionEs: 'Elige dónde anclar la barra de navegación principal.',
    descriptionEn: 'Choose where to anchor the main navigation bar.',
    keywords: [
      'dock',
      'barra',
      'navegacion',
      'navigation',
      'movil',
      'mobile',
      'escritorio',
      'desktop',
    ],
  },
  {
    id: 'keyboard-shortcuts',
    tab: 'general',
    settingId: 'pref-keyboard-shortcuts',
    titleEs: 'Atajos de teclado y paleta de comandos',
    titleEn: 'Keyboard shortcuts & command palette',
    descriptionEs: 'Activa o desactiva Ctrl/Cmd+K y los atajos rápidos (N, /, ?).',
    descriptionEn: 'Enable or disable Ctrl/Cmd+K and single-key shortcuts (N, /, ?).',
    keywords: [
      'atajos',
      'shortcuts',
      'teclado',
      'keyboard',
      'command',
      'palette',
      'ctrl+k',
      'cmd+k',
    ],
  },
  {
    id: 'dashboard-quote-recall',
    tab: 'general',
    settingId: 'pref-dashboard-quote-recall',
    titleEs: 'Recuerdo de citas y notas en Inicio',
    titleEn: 'Quote & note recall on Home',
    descriptionEs:
      'Muestra o oculta el widget aleatorio de citas, notas y marcadores en el panel principal.',
    descriptionEn:
      'Show or hide the random quote, note, and bookmark recall widget on the dashboard.',
    keywords: [
      'citas',
      'quotes',
      'notas',
      'notes',
      'marcadores',
      'bookmarks',
      'inicio',
      'home',
      'dashboard',
      'recuerdo',
      'recall',
      'widget',
    ],
  },
  {
    id: 'catalog-reading',
    tab: 'catalog',
    settingId: 'catalog-reading',
    titleEs: 'Vista del catálogo, metas de lectura y avisos',
    titleEn: 'Catalog view, reading goals & prompts',
    descriptionEs: 'Configura la vista inicial, meta anual de libros y confirmaciones.',
    descriptionEn: 'Configure default view, annual reading goal, and confirmation prompts.',
    keywords: [
      'catalogo',
      'catalog',
      'vista',
      'grid',
      'meta',
      'goal',
      'lectura',
      'reading',
      'confirmaciones',
      'prompts',
    ],
  },
  {
    id: 'analytics-layout',
    tab: 'catalog',
    settingId: 'pref-analytics-layout',
    titleEs: 'Diseño del Estudio de Analíticas (/stats)',
    titleEn: 'Analytics Studio layout (/stats)',
    descriptionEs: 'Elige un preset de widgets para /stats o restablece tu diseño.',
    descriptionEn: 'Choose a widget preset for /stats or reset your dashboard layout.',
    keywords: [
      'analiticas',
      'analytics',
      'stats',
      'estadisticas',
      'widgets',
      'preset',
      'layout',
      'diseno',
      'studio',
    ],
  },
  {
    id: 'ebook-metadata-policy',
    tab: 'catalog',
    settingId: 'pref-ebook-reader',
    titleEs: 'eBooks: fusión de metadatos y páginas físicas',
    titleEn: 'eBooks: metadata merge & physical pages',
    descriptionEs:
      'Controla cómo se fusionan los metadatos y protege el conteo de páginas físicas.',
    descriptionEn: 'Control how eBook metadata merges and preserve physical page counts.',
    keywords: [
      'ebook',
      'epub',
      'pdf',
      'fb2',
      'cbz',
      'metadatos',
      'metadata',
      'paginas',
      'pages',
      'fusion',
      'merge',
    ],
  },
  {
    id: 'ebook-reader-defaults',
    tab: 'catalog',
    settingId: 'pref-ebook-reader',
    titleEs: 'Lector integrado: apariencia y registro automático',
    titleEn: 'Built-in reader: appearance & auto-logging',
    descriptionEs:
      'Configura tema, tipografía, tamaño, márgenes y sesiones automáticas del lector.',
    descriptionEn: 'Configure reader theme, typography, size, margins, and auto session logging.',
    keywords: [
      'lector',
      'reader',
      'fuente',
      'font',
      'tema',
      'theme',
      'sepia',
      'tipografia',
      'sesiones',
      'sessions',
      'margenes',
      'margins',
      'hud',
      'barra',
      'toolbar',
      'ocultar',
      'auto-hide',
      'inmersivo',
    ],
  },
  {
    id: 'storage-quota',
    tab: 'data',
    settingId: 'storage-quota',
    titleEs: 'Inspector de almacenamiento local y archivos eBook',
    titleEn: 'Local storage quota inspector & eBook files',
    descriptionEs:
      'Consulta el espacio ocupado por libros, portadas, eBooks y sesiones en IndexedDB.',
    descriptionEn:
      'Inspect space used by books, covers, eBooks, and reading sessions in IndexedDB.',
    keywords: [
      'almacenamiento',
      'storage',
      'indexeddb',
      'cuota',
      'quota',
      'espacio',
      'space',
      'ebook',
      'epub',
      'archivos',
      'files',
    ],
  },
  {
    id: 'data-health',
    tab: 'data',
    settingId: 'data-health',
    titleEs: 'Auditor de salud de biblioteca',
    titleEn: 'Library data health auditor',
    descriptionEs: 'Detecta y repara fechas anómalas, duplicados y sagas fragmentadas.',
    descriptionEn: 'Detects and repairs anomalous dates, duplicates, and fragmented sagas.',
    keywords: ['salud', 'health', 'auditor', 'duplicados', 'duplicates', 'sagas', 'reparar', 'fix'],
  },
  {
    id: 'data-portability',
    tab: 'data',
    settingId: 'data-portability',
    titleEs: 'Copias de seguridad, cifrado e importación',
    titleEn: 'Backups, encryption & import/export',
    descriptionEs: 'Exporta o importa JSON, CSV, ZIP y copias cifradas con contraseña.',
    descriptionEn: 'Export or import JSON, CSV, ZIP, and password-encrypted backups.',
    keywords: [
      'copia',
      'backup',
      'exportar',
      'export',
      'importar',
      'import',
      'cifrado',
      'encryption',
      'crypto',
      'json',
      'csv',
      'zip',
      'calibre',
      'ebooks',
      'paquete',
      'bundle',
    ],
  },
  {
    id: 'adaptive-cover-tint',
    tab: 'general',
    settingId: 'pref-adaptive-tint',
    titleEs: 'Tinte adaptativo de portada',
    titleEn: 'Adaptive cover tinting',
    descriptionEs:
      'Extrae colores de la portada para teñir suavemente tarjetas y cabeceras del libro.',
    descriptionEn: 'Extract cover colors to subtly tint book cards and detail headers.',
    keywords: ['tinte', 'tint', 'adaptativo', 'adaptive', 'color', 'portada', 'cover', 'bento'],
  },
  {
    id: 'reduced-motion',
    tab: 'general',
    settingId: 'pref-reduced-motion',
    titleEs: 'Movimiento reducido y accesibilidad',
    titleEn: 'Reduced motion & accessibility',
    descriptionEs: 'Desactiva animaciones de transición, hover y efectos de movimiento.',
    descriptionEn: 'Disable transition animations, hover lifts, and motion effects.',
    keywords: ['movimiento', 'motion', 'reducido', 'reduced', 'accesibilidad', 'a11y', 'animacion'],
  },
  {
    id: 'card-actions',
    tab: 'catalog',
    settingId: 'pref-card-actions',
    titleEs: 'Acciones rápidas en tarjetas del catálogo',
    titleEn: 'Catalog card quick actions',
    descriptionEs: 'Muestra u oculta botones rápidos de estado y progreso en cada tarjeta.',
    descriptionEn: 'Show or hide quick status and progress buttons on each catalog card.',
    keywords: ['acciones', 'actions', 'tarjetas', 'cards', 'botones', 'rapidas', 'quick'],
  },
  {
    id: 'card-progress',
    tab: 'catalog',
    settingId: 'pref-card-progress',
    titleEs: 'Barra de progreso en tarjetas',
    titleEn: 'Catalog card progress bar',
    descriptionEs: 'Muestra el porcentaje leído y barra visual en las tarjetas del catálogo.',
    descriptionEn: 'Display reading percentage and visual progress bar on catalog cards.',
    keywords: ['progreso', 'progress', 'barra', 'bar', 'porcentaje', 'tarjetas', 'cards'],
  },
  {
    id: 'default-format',
    tab: 'catalog',
    settingId: 'pref-default-format',
    titleEs: 'Formato predeterminado al añadir libros',
    titleEn: 'Default format for new books',
    descriptionEs: 'Elige entre Tapa blanda, Tapa dura, eBook o Audiolibro por defecto.',
    descriptionEn: 'Choose Paperback, Hardcover, eBook, or Audiobook as the default format.',
    keywords: ['formato', 'format', 'ebook', 'audiolibro', 'audiobook', 'papel', 'defecto'],
  },
  {
    id: 'default-status',
    tab: 'catalog',
    settingId: 'pref-default-status',
    titleEs: 'Estado inicial al añadir libros',
    titleEn: 'Default status for new books',
    descriptionEs: 'Define si los nuevos libros se crean como Pendiente, Leyendo o Terminado.',
    descriptionEn: 'Set whether newly added books start as Want to Read, Reading, or Completed.',
    keywords: ['estado', 'status', 'pendiente', 'leyendo', 'terminado', 'defecto', 'default'],
  },
  {
    id: 'track-time',
    tab: 'catalog',
    settingId: 'pref-track-time',
    titleEs: 'Registrar duración de sesiones de lectura',
    titleEn: 'Track reading session duration',
    descriptionEs: 'Activa o desactiva el registro de minutos leídos en sesiones manuales.',
    descriptionEn: 'Enable or disable minute duration tracking for manual reading sessions.',
    keywords: ['tiempo', 'time', 'minutos', 'minutes', 'duracion', 'duration', 'sesiones'],
  },
  {
    id: 'confirmations',
    tab: 'catalog',
    settingId: 'pref-confirmations',
    titleEs: 'Diálogos de confirmación al borrar',
    titleEn: 'Delete confirmation dialogs',
    descriptionEs: 'Solicita confirmación antes de eliminar libros, sesiones o sagas.',
    descriptionEn: 'Ask for confirmation before deleting books, reading sessions, or sagas.',
    keywords: ['confirmacion', 'confirmations', 'borrar', 'delete', 'dialogo', 'seguridad'],
  },
  {
    id: 'metadata-providers',
    tab: 'privacy',
    settingId: 'pref-metadata-providers',
    titleEs: 'Proveedores de metadatos ISBN y búsqueda',
    titleEn: 'ISBN & metadata lookup providers',
    descriptionEs: 'Activa o desactiva Open Library, Google Books, Apple Books y otras fuentes.',
    descriptionEn: 'Enable or disable Open Library, Google Books, Apple Books, and other sources.',
    keywords: [
      'proveedores',
      'providers',
      'open library',
      'google books',
      'apple',
      'wikidata',
      'crossref',
      'api',
    ],
  },
  {
    id: 'scanner-privacy',
    tab: 'privacy',
    settingId: 'pref-scanner-privacy',
    titleEs: 'Privacidad del escáner de cámara y sonido',
    titleEn: 'Camera barcode scanner privacy & audio',
    descriptionEs: 'Configura pitido de lectura y comportamiento de la cámara al escanear ISBN.',
    descriptionEn: 'Configure scan beep feedback and camera behavior during ISBN scanning.',
    keywords: ['escaner', 'scanner', 'camara', 'camera', 'pitido', 'beep', 'codigo', 'barcode'],
  },
  {
    id: 'cover-compression',
    tab: 'advanced',
    settingId: 'pref-cover-compression',
    titleEs: 'Compresión y resolución de portadas',
    titleEn: 'Cover image compression & resolution',
    descriptionEs: 'Ajusta el tamaño máximo y calidad JPEG/WebP al guardar portadas locales.',
    descriptionEn: 'Tune max dimensions and JPEG/WebP quality when saving local covers.',
    keywords: [
      'compresion',
      'compression',
      'calidad',
      'quality',
      'dimension',
      'portadas',
      'covers',
    ],
  },
  {
    id: 'metadata-quota',
    tab: 'advanced',
    settingId: 'pref-metadata-quota',
    titleEs: 'Límite de resultados de búsqueda ISBN',
    titleEn: 'Metadata lookup result quota',
    descriptionEs: 'Controla cuántos resultados simultáneos devuelve cada búsqueda externa.',
    descriptionEn: 'Control how many results each external metadata lookup returns.',
    keywords: ['cuota', 'quota', 'resultados', 'results', 'limite', 'limit', 'busqueda', 'lookup'],
  },
  {
    id: 'selective-resets',
    tab: 'advanced',
    settingId: 'pref-selective-resets',
    titleEs: 'Restablecimientos selectivos y caché',
    titleEn: 'Selective resets & cache cleanup',
    descriptionEs: 'Limpia caché de colores de portada, sesiones o preferencias sin perder libros.',
    descriptionEn: 'Clear cover color cache, sessions, or preferences without deleting books.',
    keywords: ['reset', 'restablecer', 'selectivo', 'cache', 'colores', 'sesiones', 'limpiar'],
  },
  {
    id: 'diagnostics',
    tab: 'advanced',
    settingId: 'pref-diagnostics',
    titleEs: 'Diagnóstico del sistema y entorno',
    titleEn: 'System & runtime diagnostics',
    descriptionEs: 'Inspecciona el estado de IndexedDB, Service Worker y navegador.',
    descriptionEn: 'Inspect IndexedDB, Service Worker, and browser runtime diagnostics.',
    keywords: ['diagnostico', 'diagnostics', 'sistema', 'system', 'service worker', 'indexeddb'],
  },
  {
    id: 'cover-enrichment',
    tab: 'data',
    settingId: 'cover-enrichment',
    titleEs: 'Enriquecimiento de portadas, sinopsis y auditoría de metadatos',
    titleEn: 'Cover, synopsis & missing-fields metadata audit',
    descriptionEs:
      'Completa portadas, sinopsis, género, páginas, editorial e ISBN o migra notas antiguas a sinopsis.',
    descriptionEn:
      'Complete missing covers, synopsis, genre, pages, publisher, and ISBN or migrate legacy notes to synopsis.',
    keywords: [
      'portadas',
      'covers',
      'metadatos',
      'metadata',
      'isbn',
      'enriquecer',
      'enrich',
      'sinopsis',
      'synopsis',
      'genero',
      'genre',
      'auditoria',
      'audit',
      'faltantes',
      'missing',
      'notas',
      'notes',
      'migrar',
      'migrate',
    ],
  },
  {
    id: 'metadata-auto-sync-frequency',
    tab: 'data',
    settingId: 'metadata-auto-sync-frequency',
    titleEs: 'Sincronización automática periódica de metadatos',
    titleEn: 'Periodic metadata background auto-sync',
    descriptionEs:
      'Programa un relleno automático discreto (diario, semanal o mensual) en ratos inactivos del navegador.',
    descriptionEn:
      'Schedule quiet automatic metadata backfill (daily, weekly, or monthly) during browser idle time.',
    keywords: [
      'auto-sync',
      'sincronizacion automatica',
      'frecuencia',
      'frequency',
      'periodica',
      'periodic',
      'metadatos',
      'metadata',
      'segundo plano',
      'background',
      'idle',
    ],
  },
  {
    id: 'privacy-offline',
    tab: 'privacy',
    settingId: 'privacy-offline',
    titleEs: 'Modo offline estricto y privacidad de red',
    titleEn: 'Strict offline mode & network privacy',
    descriptionEs: 'Bloquea consultas externas y gestiona preferencias del escáner ISBN.',
    descriptionEn: 'Block external lookups and manage ISBN scanner camera preferences.',
    keywords: [
      'privacidad',
      'privacy',
      'offline',
      'red',
      'network',
      'escaner',
      'scanner',
      'camara',
      'camera',
    ],
  },
  {
    id: 'advanced-system',
    tab: 'advanced',
    settingId: 'advanced-system',
    titleEs: 'Compresión de portadas y diagnóstico del sistema',
    titleEn: 'Cover compression & system diagnostics',
    descriptionEs: 'Ajusta la compresión de imágenes, caché y herramientas de experto.',
    descriptionEn: 'Tune image compression, cache controls, and expert diagnostics.',
    keywords: [
      'avanzado',
      'advanced',
      'experto',
      'expert',
      'compresion',
      'compression',
      'calidad',
      'quality',
      'diagnostico',
      'diagnostics',
    ],
  },
  {
    id: 'danger-zone',
    tab: 'advanced',
    settingId: 'danger-zone',
    titleEs: 'Zona de peligro y restablecimiento',
    titleEn: 'Danger zone & factory reset',
    descriptionEs: 'Borra sesiones de lectura o restablece toda la aplicación local.',
    descriptionEn: 'Clear reading sessions or factory-reset all local application data.',
    keywords: ['peligro', 'danger', 'reset', 'restablecer', 'borrar', 'delete', 'clear'],
  },
] as const;

export function isSettingsTabId(value: string | null): value is SettingsTabId {
  return value !== null && (SETTINGS_TAB_IDS as readonly string[]).includes(value);
}

export function normalizeSettingsSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterSettingsSearchEntries(
  entries: readonly SettingsSearchEntry[],
  rawQuery: string
): readonly SettingsSearchEntry[] {
  const normalizedQuery = normalizeSettingsSearchText(rawQuery);
  if (!normalizedQuery) {
    return [];
  }

  return entries.filter((entry) => {
    const searchableText = normalizeSettingsSearchText(
      [
        entry.titleEs,
        entry.titleEn,
        entry.descriptionEs,
        entry.descriptionEn,
        ...entry.keywords,
      ].join(' ')
    );
    return searchableText.includes(normalizedQuery);
  });
}
