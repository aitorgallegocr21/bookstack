export interface SettingsSystemI18n {
  privacyScanner: {
    offlineCardTitle: string;
    offlineCardDescription: string;
    offlineToggleLabel: string;
    offlineToggleDescription: string;
    offlineStatusActive: string;
    offlineStatusOnline: string;
    providersCardTitle: string;
    providersCardDescription: string;
    providersOfflineHint: string;
    providersAllDisabledWarning: string;
    providersResetOrder: string;
    providerMoveUpAria: string;
    providerMoveDownAria: string;
    providerToggleAria: string;
    providers: {
      googlebooks: { name: string; description: string };
      openlibrary: { name: string; description: string };
      applebooks: { name: string; description: string };
      wikidata: { name: string; description: string };
      archive: { name: string; description: string };
    };
    scannerCardTitle: string;
    scannerCardDescription: string;
    cameraConsentLabel: string;
    cameraConsentGranted: string;
    cameraConsentNotGranted: string;
    cameraConsentRevoke: string;
    cameraConsentRevokedDone: string;
    rememberedCameraLabel: string;
    rememberedCameraStored: string;
    rememberedCameraNone: string;
    rememberedCameraForget: string;
    rememberedCameraForgottenDone: string;
    preferPhotoModeLabel: string;
    preferPhotoModeDescription: string;
    autoTorchLabel: string;
    autoTorchDescription: string;
  };
  dangerZone: {
    sectionTitle: string;
    sectionDescription: string;
    clearLogsTitle: string;
    clearLogsDescription: string;
    clearLogsAction: string;
    factoryResetTitle: string;
    factoryResetDescription: string;
    factoryResetAction: string;
    modalClearLogsTitle: string;
    modalClearLogsMessage: string;
    modalFactoryResetTitle: string;
    modalFactoryResetMessage: string;
    modalBackupFirstAction: string;
    modalBackupDownloaded: string;
    modalConfirmClearLogsAction: string;
    modalConfirmFactoryResetAction: string;
    modalCancelAction: string;
    clearLogsSuccess: string;
    factoryResetSuccess: string;
  };
  advanced: {
    compressionTitle: string;
    compressionDescription: string;
    maxDimensionLabel: string;
    maxDimensionUnit: string;
    qualityLabel: string;
    compressionHint: string;
    quotaTitle: string;
    quotaDescription: string;
    quotaLabel: string;
    quotaOptionSuffix: string;
    resetsTitle: string;
    resetsDescription: string;
    clearColorCacheTitle: string;
    clearColorCacheDescription: string;
    clearColorCacheAction: string;
    clearColorCacheConfirmTitle: string;
    clearColorCacheConfirmMessage: string;
    clearColorCacheConfirmAction: string;
    clearColorCacheSuccess: string;
    clearLogsTitle: string;
    clearLogsDescription: string;
    clearLogsAction: string;
    clearLogsConfirmTitle: string;
    clearLogsConfirmMessage: string;
    clearLogsConfirmAction: string;
    clearLogsSuccess: string;
    resetPrefsTitle: string;
    resetPrefsDescription: string;
    resetPrefsAction: string;
    resetPrefsConfirmTitle: string;
    resetPrefsConfirmMessage: string;
    resetPrefsConfirmAction: string;
    resetPrefsSuccess: string;
    cancelAction: string;
    dismissStatusLabel: string;
    diagnosticsTitle: string;
    diagnosticsDescription: string;
    diagnosticsPrivacyNote: string;
    diagnosticsAction: string;
    diagnosticsExporting: string;
    diagnosticsSuccess: string;
    installTitle: string;
    installDescription: string;
    installAction: string;
    installingAction: string;
    installAccepted: string;
    installDismissed: string;
  };
}

export const ES_SETTINGS_SYSTEM: SettingsSystemI18n = {
  privacyScanner: {
    offlineCardTitle: 'Modo Offline 100%',
    offlineCardDescription:
      'Bloquea por completo cualquier petición de red saliente a catálogos públicos y servidores de portadas.',
    offlineToggleLabel: 'Activar Modo Offline 100%',
    offlineToggleDescription:
      'Solo funcionarán las funciones locales: creación manual, subida de portadas, escáner ISBN local, IndexedDB y copias de seguridad.',
    offlineStatusActive: '100% Offline Activo',
    offlineStatusOnline: 'Catálogos Públicos Permitidos',
    providersCardTitle: 'Proveedores de metadatos públicos (5 fuentes)',
    providersCardDescription:
      'Activa o desactiva cada catálogo público y ordena su prioridad al fusionar resultados y portadas.',
    providersOfflineHint:
      'El Modo Offline 100% está activo. Tu configuración de proveedores se conserva para cuando vuelvas a permitir consultas.',
    providersAllDisabledWarning:
      'Todos los proveedores están desactivados. No se realizarán búsquedas externas hasta activar al menos uno.',
    providersResetOrder: 'Restaurar orden por defecto',
    providerMoveUpAria: 'Subir prioridad de',
    providerMoveDownAria: 'Bajar prioridad de',
    providerToggleAria: 'Activar o desactivar',
    providers: {
      googlebooks: {
        name: 'Google Books',
        description: 'Amplia cobertura comercial, sinopsis y portadas de alta resolución.',
      },
      openlibrary: {
        name: 'Open Library',
        description: 'Catálogo abierto con ISBN por lotes, páginas medianas y ediciones.',
      },
      applebooks: {
        name: 'Apple Books ES',
        description: 'Ediciones minoristas en español con portadas limpias.',
      },
      wikidata: {
        name: 'Wikidata',
        description: 'Datos estructurados abiertos, sagas y volúmenes en español.',
      },
      archive: {
        name: 'Internet Archive / Crossref',
        description: 'Archivo histórico, ediciones descatalogadas y libros académicos.',
      },
    },
    scannerCardTitle: 'Privacidad de cámara y escáner ISBN',
    scannerCardDescription:
      'Gestiona el consentimiento local de cámara, el sensor trasero recordado y el comportamiento inicial del escáner.',
    cameraConsentLabel: 'Consentimiento local de cámara',
    cameraConsentGranted: 'Concedido en este navegador',
    cameraConsentNotGranted: 'Sin consentimiento guardado',
    cameraConsentRevoke: 'Revocar consentimiento',
    cameraConsentRevokedDone: 'Consentimiento de cámara restablecido',
    rememberedCameraLabel: 'Sensor trasero recordado',
    rememberedCameraStored: 'Sensor guardado:',
    rememberedCameraNone: 'Ningún sensor trasero recordado',
    rememberedCameraForget: 'Olvidar cámara recordada',
    rememberedCameraForgottenDone: 'Sensor trasero olvidado',
    preferPhotoModeLabel: 'Preferir modo foto al abrir el escáner',
    preferPhotoModeDescription:
      'No inicia la cámara en vivo automáticamente; muestra primero la subida de foto local.',
    autoTorchLabel: 'Encender linterna automáticamente',
    autoTorchDescription:
      'Activa el flash LED al abrir una cámara trasera compatible con linterna.',
  },
  dangerZone: {
    sectionTitle: 'Zona de peligro',
    sectionDescription:
      'Acciones destructivas irreversibles sobre los datos almacenados localmente en este dispositivo.',
    clearLogsTitle: 'Borrar sesiones de lectura',
    clearLogsDescription:
      'Elimina todo el historial de sesiones de lectura pero conserva tu catálogo de libros.',
    clearLogsAction: 'Borrar sesiones',
    factoryResetTitle: 'Restablecer aplicación de fábrica',
    factoryResetDescription:
      'Elimina todos los libros, portadas, sesiones, metas y preferencias locales.',
    factoryResetAction: 'Restablecer todo',
    modalClearLogsTitle: '¿Borrar todas las sesiones de lectura?',
    modalClearLogsMessage:
      'Se eliminarán todas las sesiones registradas y las métricas de actividad. Tu catálogo de libros se mantendrá intacto.',
    modalFactoryResetTitle: '¿Restablecer BookStack de fábrica?',
    modalFactoryResetMessage:
      'Esta acción eliminará permanentemente todos tus libros, portadas, sesiones de lectura, metas y ajustes locales.',
    modalBackupFirstAction: 'Descargar copia JSON primero',
    modalBackupDownloaded: 'Copia JSON descargada',
    modalConfirmClearLogsAction: 'Sí, borrar sesiones',
    modalConfirmFactoryResetAction: 'Sí, restablecer todo',
    modalCancelAction: 'Cancelar',
    clearLogsSuccess: 'Historial de sesiones de lectura eliminado.',
    factoryResetSuccess: 'Aplicación restablecida a su estado inicial.',
  },
  advanced: {
    compressionTitle: 'Optimización y compresión de portadas',
    compressionDescription:
      'Ajusta la resolución máxima y la calidad WebP/JPEG para equilibrar nitidez visual y espacio en IndexedDB.',
    maxDimensionLabel: 'Resolución máxima (lado mayor)',
    maxDimensionUnit: 'px',
    qualityLabel: 'Calidad de compresión',
    compressionHint:
      'Los cambios se aplican a las portadas nuevas que subas o enriquezcas; las portadas existentes no se modifican.',
    quotaTitle: 'Cuota de búsqueda de metadatos',
    quotaDescription:
      'Limita cuántos resultados devuelve cada consulta al añadir libros por ISBN o título.',
    quotaLabel: 'Resultados por búsqueda',
    quotaOptionSuffix: 'resultados',
    resetsTitle: 'Restablecimientos selectivos',
    resetsDescription:
      'Limpia cachés temporales o reinicia preferencias sin borrar tus libros, portadas ni sagas.',
    clearColorCacheTitle: 'Limpiar caché de colores de portada',
    clearColorCacheDescription:
      'Elimina las paletas cromáticas cacheadas en localStorage; se recalcularán automáticamente al navegar.',
    clearColorCacheAction: 'Limpiar caché',
    clearColorCacheConfirmTitle: '¿Limpiar caché de colores?',
    clearColorCacheConfirmMessage:
      'Se borrarán las paletas de color extraídas de portadas en localStorage. Tus libros y portadas no se verán afectados.',
    clearColorCacheConfirmAction: 'Sí, limpiar caché',
    clearColorCacheSuccess: 'Caché de colores de portada limpiada correctamente.',
    clearLogsTitle: 'Borrar solo historial de sesiones de lectura',
    clearLogsDescription:
      'Elimina únicamente los registros diarios de lectura manteniendo intactos todos tus libros y sagas.',
    clearLogsAction: 'Borrar sesiones',
    clearLogsConfirmTitle: '¿Borrar todo el historial de sesiones?',
    clearLogsConfirmMessage:
      'Se eliminarán permanentemente todas las sesiones de lectura registradas. Tus libros, portadas y sagas se conservarán intactos.',
    clearLogsConfirmAction: 'Sí, borrar sesiones',
    clearLogsSuccess: 'Historial de sesiones de lectura eliminado.',
    resetPrefsTitle: 'Restablecer todas las preferencias por defecto',
    resetPrefsDescription:
      'Devuelve tema, acento, dock, vista del catálogo, escáner, compresión y avisos a sus valores iniciales.',
    resetPrefsAction: 'Restablecer preferencias',
    resetPrefsConfirmTitle: '¿Restablecer preferencias de la aplicación?',
    resetPrefsConfirmMessage:
      'Se restaurarán las preferencias visuales, de lectura, privacidad y compresión a sus valores predeterminados. Tu biblioteca no se tocará.',
    resetPrefsConfirmAction: 'Sí, restablecer',
    resetPrefsSuccess: 'Todas las preferencias se han restablecido a sus valores por defecto.',
    cancelAction: 'Cancelar',
    dismissStatusLabel: 'Cerrar aviso',
    diagnosticsTitle: 'Informe técnico de diagnóstico',
    diagnosticsDescription:
      'Descarga una instantánea JSON con métricas de entorno, almacenamiento, escáner y preferencias para depuración.',
    diagnosticsPrivacyNote:
      'Estrictamente anónimo: nunca incluye títulos de libros, autores, ISBN, notas ni nombres de sagas.',
    diagnosticsAction: 'Exportar informe de diagnóstico (.json)',
    diagnosticsExporting: 'Generando informe...',
    diagnosticsSuccess: 'Informe técnico de diagnóstico descargado correctamente.',
    installTitle: 'Instalar BookStack como aplicación',
    installDescription:
      'Instala BookStack en tu dispositivo para acceso directo sin barras del navegador y apertura nativa de archivos .epub y .cbz.',
    installAction: 'Instalar BookStack',
    installingAction: 'Instalando...',
    installAccepted: 'BookStack se ha instalado correctamente en tu dispositivo.',
    installDismissed: 'Instalación cancelada. Puedes volver a intentarlo cuando quieras.',
  },
};

export const EN_SETTINGS_SYSTEM: SettingsSystemI18n = {
  privacyScanner: {
    offlineCardTitle: '100% Offline Mode',
    offlineCardDescription:
      'Completely blocks all outbound network requests to public book catalogs and cover servers.',
    offlineToggleLabel: 'Enable 100% Offline Mode',
    offlineToggleDescription:
      'Only local features remain active: manual creation, local cover uploads, local ISBN scanning, IndexedDB, and backups.',
    offlineStatusActive: '100% Offline Active',
    offlineStatusOnline: 'Public Metadata Allowed',
    providersCardTitle: 'Public metadata providers (5 sources)',
    providersCardDescription:
      'Enable or disable individual public catalogs and reorder their priority when merging results and covers.',
    providersOfflineHint:
      '100% Offline Mode is active. Your provider preferences are preserved for when online lookups are re-enabled.',
    providersAllDisabledWarning:
      'All 5 providers are turned off. External lookups are skipped until at least one provider is enabled.',
    providersResetOrder: 'Reset default order',
    providerMoveUpAria: 'Move priority up for',
    providerMoveDownAria: 'Move priority down for',
    providerToggleAria: 'Toggle provider',
    providers: {
      googlebooks: {
        name: 'Google Books',
        description: 'Broad retail coverage, descriptions, and high-resolution covers.',
      },
      openlibrary: {
        name: 'Open Library',
        description: 'Open catalog with batch ISBN lookups, page counts, and work editions.',
      },
      applebooks: {
        name: 'Apple Books ES',
        description: 'Spanish retail editions with clean publisher cover art.',
      },
      wikidata: {
        name: 'Wikidata',
        description: 'Structured open knowledge graph with series and volume order.',
      },
      archive: {
        name: 'Internet Archive / Crossref',
        description: 'Historical archive, out-of-print editions, and academic works.',
      },
    },
    scannerCardTitle: 'Camera & ISBN scanner privacy',
    scannerCardDescription:
      'Manage local camera consent, remembered rear camera sensor, and default scanner startup behavior.',
    cameraConsentLabel: 'Local camera consent',
    cameraConsentGranted: 'Granted in this browser',
    cameraConsentNotGranted: 'No saved consent',
    cameraConsentRevoke: 'Revoke consent',
    cameraConsentRevokedDone: 'Camera consent reset',
    rememberedCameraLabel: 'Remembered rear camera sensor',
    rememberedCameraStored: 'Saved sensor:',
    rememberedCameraNone: 'No remembered rear camera',
    rememberedCameraForget: 'Forget remembered camera',
    rememberedCameraForgottenDone: 'Remembered camera cleared',
    preferPhotoModeLabel: 'Prefer photo upload mode',
    preferPhotoModeDescription:
      'Skips auto-starting the live camera viewfinder and highlights static barcode photo upload.',
    autoTorchLabel: 'Auto-enable flashlight (Torch)',
    autoTorchDescription:
      'Automatically turns on the LED torch when starting a rear camera that supports it.',
  },
  dangerZone: {
    sectionTitle: 'Danger zone',
    sectionDescription:
      'Irreversible destructive actions affecting data stored locally on this device.',
    clearLogsTitle: 'Clear reading sessions',
    clearLogsDescription:
      'Deletes all reading session history while keeping your book catalog intact.',
    clearLogsAction: 'Clear sessions',
    factoryResetTitle: 'Factory reset application',
    factoryResetDescription:
      'Deletes all books, covers, reading sessions, goals, and local preferences.',
    factoryResetAction: 'Reset everything',
    modalClearLogsTitle: 'Clear all reading sessions?',
    modalClearLogsMessage:
      'All recorded reading sessions and activity metrics will be deleted. Your book catalog will remain intact.',
    modalFactoryResetTitle: 'Factory reset BookStack?',
    modalFactoryResetMessage:
      'This action will permanently delete all your books, covers, reading sessions, goals, and local settings.',
    modalBackupFirstAction: 'Download JSON backup first',
    modalBackupDownloaded: 'JSON backup downloaded',
    modalConfirmClearLogsAction: 'Yes, clear sessions',
    modalConfirmFactoryResetAction: 'Yes, reset everything',
    modalCancelAction: 'Cancel',
    clearLogsSuccess: 'Reading session history cleared.',
    factoryResetSuccess: 'Application reset to initial state.',
  },
  advanced: {
    compressionTitle: 'Cover optimization & compression',
    compressionDescription:
      'Tune maximum cover resolution and WebP/JPEG compression quality to balance sharpness against IndexedDB size.',
    maxDimensionLabel: 'Maximum resolution (longest edge)',
    maxDimensionUnit: 'px',
    qualityLabel: 'Compression quality',
    compressionHint:
      'New settings apply to newly uploaded or enriched covers; existing covers remain untouched.',
    quotaTitle: 'Metadata search quota',
    quotaDescription:
      'Limit how many results each lookup returns when adding books by ISBN or title.',
    quotaLabel: 'Results per search',
    quotaOptionSuffix: 'results',
    resetsTitle: 'Selective partial resets',
    resetsDescription:
      'Clear temporary caches or restore preferences without deleting any books, covers, or sagas.',
    clearColorCacheTitle: 'Clear cover color cache',
    clearColorCacheDescription:
      'Removes cached cover color palettes from localStorage; hues recompute lazily on next view.',
    clearColorCacheAction: 'Clear cache',
    clearColorCacheConfirmTitle: 'Clear cover color cache?',
    clearColorCacheConfirmMessage:
      'Extracted cover palettes in localStorage will be cleared. Your books and cover images remain untouched.',
    clearColorCacheConfirmAction: 'Yes, clear cache',
    clearColorCacheSuccess: 'Cover color cache cleared successfully.',
    clearLogsTitle: 'Clear reading session logs only',
    clearLogsDescription:
      'Deletes daily reading session records only while keeping all books, covers, and sagas intact.',
    clearLogsAction: 'Clear logs',
    clearLogsConfirmTitle: 'Clear all reading session logs?',
    clearLogsConfirmMessage:
      'All recorded reading sessions will be permanently deleted. Your books, covers, and sagas remain untouched.',
    clearLogsConfirmAction: 'Yes, clear logs',
    clearLogsSuccess: 'Reading session logs cleared.',
    resetPrefsTitle: 'Reset all preferences to defaults',
    resetPrefsDescription:
      'Restores theme, accent, dock position, catalog view, scanner, compression, and prompts to factory defaults.',
    resetPrefsAction: 'Reset preferences',
    resetPrefsConfirmTitle: 'Reset all app preferences?',
    resetPrefsConfirmMessage:
      'Visual, reading, privacy, and compression preferences will return to their default values. Your library stays untouched.',
    resetPrefsConfirmAction: 'Yes, reset',
    resetPrefsSuccess: 'All preferences have been reset to defaults.',
    cancelAction: 'Cancel',
    dismissStatusLabel: 'Dismiss notice',
    diagnosticsTitle: 'Technical diagnostic report',
    diagnosticsDescription:
      'Download a JSON snapshot with environment, storage, scanner, and preferences telemetry for debugging.',
    diagnosticsPrivacyNote:
      'Strictly anonymous: never includes book titles, authors, ISBNs, notes, or saga names.',
    diagnosticsAction: 'Export Diagnostic Report (.json)',
    diagnosticsExporting: 'Generating report...',
    diagnosticsSuccess: 'Technical diagnostic report downloaded successfully.',
    installTitle: 'Install BookStack as an app',
    installDescription:
      'Install BookStack on your device for standalone launch without browser chrome and native .epub / .cbz file opening.',
    installAction: 'Install BookStack',
    installingAction: 'Installing...',
    installAccepted: 'BookStack has been installed on your device.',
    installDismissed: 'Installation dismissed. You can try again anytime.',
  },
};
