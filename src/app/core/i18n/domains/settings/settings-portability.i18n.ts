export interface SettingsPortabilityI18n {
  portability: {
    sectionTitle: string;
    sectionDescription: string;
    includePreferencesLabel: string;
    includePreferencesDescription: string;
    lastBackupLabel: string;
    lastBackupNever: string;
    restorePreferencesLabel: string;
    restorePreferencesDescription: string;
    dangerZoneShortcutTitle: string;
    dangerZoneShortcutDescription: string;
    dangerZoneShortcutAction: string;
    exportTitle: string;
    exportSubtitle: string;
    exportZipWithEbooksTitle: string;
    exportZipWithEbooksDescription: string;
    exportZipWithEbooksEmptyDescription: string;
    exportZipWithEbooksAction: string;
    exportZipWithoutEbooksTitle: string;
    exportZipWithoutEbooksDescription: string;
    exportZipWithoutEbooksAction: string;
    exportMoreOptionsShow: string;
    exportMoreOptionsHide: string;
    exportMoreOptionsHint: string;
    exportJsonTitle: string;
    exportJsonDescription: string;
    exportJsonAction: string;
    exportLightJsonTitle: string;
    exportLightJsonDescription: string;
    exportLightJsonAction: string;
    exportCsvTitle: string;
    exportCsvDescription: string;
    exportCsvAction: string;
    exportGoodreadsCsvTitle: string;
    exportGoodreadsCsvDescription: string;
    exportGoodreadsCsvAction: string;
    exportZipTitle: string;
    exportZipDescription: string;
    exportZipAction: string;
    exportSuccessJson: string;
    exportSuccessLightJson: string;
    exportSuccessCsv: string;
    exportSuccessGoodreadsCsv: string;
    exportSuccessZip: string;
    exportErrorGeneric: string;
    importTitle: string;
    importDescription: string;
    importDropzoneLabel: string;
    importDropzoneActiveLabel: string;
    importDropzoneDragHint: string;
    importFileHint: string;
    importSelectFileAction: string;
    importSelectedFileLabel: string;
    previewTitle: string;
    previewValidBooks: string;
    previewNewBooks: string;
    previewDuplicateBooks: string;
    previewInvalidBooks: string;
    previewValidLogs: string;
    previewValidSeriesMetadata: string;
    previewRehydratedCovers: string;
    previewGoalsIncluded: string;
    previewPreferencesIncluded: string;
    previewYes: string;
    previewNo: string;
    conflictModeLabel: string;
    modeMergeLabel: string;
    modeMergeDescription: string;
    modeOverwriteLabel: string;
    modeOverwriteDescription: string;
    modeOverwriteWarning: string;
    autoEnrichAfterImportLabel: string;
    autoEnrichAfterImportDescription: string;
    confirmImportAction: string;
    cancelImportAction: string;
    importSuccessMessage: string;
    confirmOverwriteTitle: string;
    confirmOverwriteMessage: string;
    confirmOverwriteAction: string;
    confirmOverwritePreviewTitle: string;
    confirmOverwritePreviewSubtitle: string;
    importErrorInvalidFile: string;
    importErrorNoValidRecords: string;
    importErrorExecution: string;
    encryptionToggleLabel: string;
    encryptionToggleDescription: string;
    encryptionPasswordLabel: string;
    encryptionPasswordPlaceholder: string;
    encryptionConfirmPasswordLabel: string;
    encryptionConfirmPasswordPlaceholder: string;
    encryptionShowPasswordLabel: string;
    encryptionHidePasswordLabel: string;
    encryptionStrengthLabel: string;
    encryptionStrengthWeak: string;
    encryptionStrengthFair: string;
    encryptionStrengthGood: string;
    encryptionStrengthStrong: string;
    passphraseHints: {
      minLength: string;
      addLength: string;
      addUppercase: string;
      addLowercase: string;
      addDigits: string;
      addSymbols: string;
      avoidRepetition: string;
    };
    zipIntegrityVerifiedLabel: string;
    zipIntegrityLegacyLabel: string;
    zipIntegrityCorruptedTitle: string;
    zipIntegrityCorruptedDescription: string;
    zipIntegrityBlockedHint: string;
    encryptionMinLengthHint: string;
    encryptionMismatchError: string;
    encryptionUnrecoverableWarning: string;
    encryptionUnavailableError: string;
    exportSuccessEncryptedJson: string;
    exportSuccessEncryptedZip: string;
    decryptCardTitle: string;
    decryptCardDescription: string;
    decryptPasswordLabel: string;
    decryptAction: string;
    decryptingAction: string;
    decryptErrorInvalidPassword: string;
    decryptErrorUnsupportedFormat: string;
    includeEbooksInZipLabel: string;
    includeEbooksInZipEmptyHint: string;
    exportEbookLibraryTitle: string;
    exportEbookLibraryDescription: string;
    exportEbookLibraryPreview: string;
    exportEbookLibraryAction: string;
    exportEbookLibraryEmptyHint: string;
    exportSuccessEbookLibrary: string;
    previewEbooksIncluded: string;
    previewDetectedSourceLabel: string;
    presetSourceGoodreads: string;
    presetSourceStorygraph: string;
    presetSourceCalibre: string;
    presetSourceBookstackCsv: string;
    presetSourceBookShare: string;
    presetSourceSagaShare: string;
    unknownAuthorFallback: string;
    untitledBookFallback: string;
    externalMigrationTitle: string;
    externalMigrationSubtitle: string;
    externalImportGoodreadsDescription: string;
    externalImportGoodreadsAction: string;
    externalImportStorygraphDescription: string;
    externalImportStorygraphAction: string;
    externalImportCalibreDescription: string;
    externalImportCalibreAction: string;
    externalTrademarkDisclaimer: string;
  };
}

export const ES_SETTINGS_PORTABILITY: SettingsPortabilityI18n = {
  portability: {
    sectionTitle: 'Portabilidad y copias de seguridad',
    sectionDescription:
      'Exporta o restaura tu biblioteca completa en JSON o la tabla de libros en CSV.',
    includePreferencesLabel: 'Incluir preferencias de la app en copias',
    includePreferencesDescription:
      'Guarda tema, acento, dock, vista, privacidad y escáner dentro de las copias JSON y ZIP.',
    lastBackupLabel: 'Última copia',
    lastBackupNever: 'Sin copias registradas',
    restorePreferencesLabel: 'Restaurar preferencias guardadas',
    restorePreferencesDescription:
      'Aplica el idioma, tema, diseño y ajustes de privacidad incluidos en este respaldo.',
    dangerZoneShortcutTitle:
      '¿Necesitas borrar sesiones, restablecer ajustes o vaciar tu biblioteca?',
    dangerZoneShortcutDescription:
      'Accede directamente a la Zona de peligro en Avanzado y sistema.',
    dangerZoneShortcutAction: 'Ir a Zona de peligro',
    exportTitle: 'Exportar datos',
    exportSubtitle: 'Copias completas en .ZIP con o sin tus eBooks adjuntos.',
    exportZipWithEbooksTitle: 'ZIP completo con eBooks',
    exportZipWithEbooksDescription: 'Biblioteca, portadas, sesiones y tus {count} eBooks ({size}).',
    exportZipWithEbooksEmptyDescription:
      'Adjunta un eBook a cualquier libro para incluir archivos EPUB/PDF.',
    exportZipWithEbooksAction: 'Exportar ZIP con eBooks',
    exportZipWithoutEbooksTitle: 'ZIP portátil sin eBooks',
    exportZipWithoutEbooksDescription:
      'Respaldo rápido con libros, portadas, sesiones, sagas, metas y ajustes.',
    exportZipWithoutEbooksAction: 'Exportar ZIP sin eBooks',
    exportMoreOptionsShow: 'Más formatos de exportación',
    exportMoreOptionsHide: 'Ocultar otros formatos',
    exportMoreOptionsHint: 'JSON, CSV, eBooks',
    exportJsonTitle: 'Copia completa (.json)',
    exportJsonDescription:
      'Incluye libros, portadas en Base64, sesiones de lectura, metas anuales y preferencias.',
    exportJsonAction: 'Descargar JSON completo',
    exportLightJsonTitle: 'JSON ligero (solo texto)',
    exportLightJsonDescription:
      'Respaldo compacto sin imágenes Base64, ideal para IA, edición rápida o control de versiones.',
    exportLightJsonAction: 'Descargar JSON ligero',
    exportCsvTitle: 'Catálogo completo (.csv)',
    exportCsvDescription:
      'Formato compatible con Excel y Google Sheets con editorial, año y género en UTF-8.',
    exportCsvAction: 'Descargar CSV',
    exportGoodreadsCsvTitle: 'Exportar para Goodreads (.csv)',
    exportGoodreadsCsvDescription:
      'Genera una tabla compatible con la importación oficial de Goodreads (estanterías, valoración 1-5 e ISBN).',
    exportGoodreadsCsvAction: 'Exportar CSV Goodreads',
    exportZipTitle: 'Paquete portátil (.zip)',
    exportZipDescription:
      'Archivo 100% offline con backup.json, catalog.csv y carpeta /covers con portadas separadas.',
    exportZipAction: 'Descargar ZIP portátil',
    exportSuccessJson: 'Copia de seguridad JSON descargada correctamente.',
    exportSuccessLightJson: 'Copia JSON ligera descargada correctamente.',
    exportSuccessCsv: 'Catálogo CSV exportado correctamente.',
    exportSuccessGoodreadsCsv: 'Catálogo compatible con Goodreads exportado correctamente.',
    exportSuccessZip: 'Paquete portátil .ZIP exportado correctamente.',
    exportErrorGeneric: 'No se pudo generar la copia de seguridad.',
    importTitle: 'Importar datos',
    importDescription:
      'Selecciona un archivo .json, .csv o .zip para previsualizar y validar los registros antes de aplicar cambios.',
    importDropzoneLabel: 'Selecciona o arrastra un respaldo (.zip, .json, .csv)',
    importDropzoneActiveLabel: 'Suelta el archivo aquí para analizarlo',
    importDropzoneDragHint: 'Arrastra y suelta aquí tu archivo o pulsa para seleccionarlo.',
    importFileHint: 'Tus datos actuales no se modificarán hasta confirmar la importación.',
    importSelectFileAction: 'Elegir archivo',
    importSelectedFileLabel: 'Archivo seleccionado',
    previewTitle: 'Resumen de validación',
    previewValidBooks: 'Libros válidos',
    previewNewBooks: 'Nuevos',
    previewDuplicateBooks: 'Existentes / actualizables',
    previewInvalidBooks: 'Libros descartados',
    previewValidLogs: 'Sesiones válidas',
    previewValidSeriesMetadata: 'Sagas personalizadas',
    previewRehydratedCovers: 'Portadas incluidas',
    previewGoalsIncluded: 'Metas anuales incluidas',
    previewPreferencesIncluded: 'Preferencias incluidas',
    previewYes: 'Sí',
    previewNo: 'No',
    conflictModeLabel: 'Modo de importación',
    modeMergeLabel: 'Combinar (recomendado)',
    modeMergeDescription:
      'Actualiza los registros coincidentes e incorpora los nuevos conservando el resto de tu biblioteca.',
    modeOverwriteLabel: 'Reemplazar todo',
    modeOverwriteDescription:
      'Sustituye por completo tu biblioteca y sesiones actuales por el contenido del archivo.',
    modeOverwriteWarning:
      'Atención: esta acción sobrescribirá todos tus libros y sesiones actuales.',
    autoEnrichAfterImportLabel: 'Enriquecer metadatos y portadas automáticamente tras importar',
    autoEnrichAfterImportDescription:
      'Completa páginas, año, editorial, ISBN y portadas faltantes consultando los 5 catálogos públicos.',
    confirmImportAction: 'Confirmar importación',
    cancelImportAction: 'Cancelar',
    importSuccessMessage: 'Importación completada correctamente.',
    confirmOverwriteTitle: 'Sobrescribir biblioteca actual',
    confirmOverwriteMessage:
      'El modo sobrescribir reemplazará toda tu biblioteca local actual con la copia de seguridad. Esta acción no se puede deshacer.',
    confirmOverwriteAction: 'Sobrescribir biblioteca',
    confirmOverwritePreviewTitle: 'Biblioteca local actual',
    confirmOverwritePreviewSubtitle: '{books} libros · {logs} sesiones',
    importErrorInvalidFile: 'El archivo seleccionado no tiene un formato JSON o CSV válido.',
    importErrorNoValidRecords: 'No se encontraron registros válidos para importar.',
    importErrorExecution: 'No se pudo completar la importación. Se restauró el estado previo.',
    encryptionToggleLabel: 'Proteger copia con contraseña (AES-256)',
    encryptionToggleDescription:
      'Cifra las exportaciones .JSON y .ZIP localmente con PBKDF2 + AES-GCM-256 antes de descargarlas.',
    encryptionPasswordLabel: 'Contraseña de cifrado',
    encryptionPasswordPlaceholder: 'Mínimo 8 caracteres',
    encryptionConfirmPasswordLabel: 'Confirmar contraseña',
    encryptionConfirmPasswordPlaceholder: 'Repite la contraseña',
    encryptionShowPasswordLabel: 'Mostrar contraseña',
    encryptionHidePasswordLabel: 'Ocultar contraseña',
    encryptionStrengthLabel: 'Seguridad',
    encryptionStrengthWeak: 'Débil',
    encryptionStrengthFair: 'Media',
    encryptionStrengthGood: 'Buena',
    encryptionStrengthStrong: 'Fuerte',
    passphraseHints: {
      minLength: 'Al menos 8 caracteres',
      addLength: 'Usa 12+ caracteres para mayor seguridad',
      addUppercase: 'Añade mayúsculas',
      addLowercase: 'Añade minúsculas',
      addDigits: 'Añade números',
      addSymbols: 'Añade símbolos',
      avoidRepetition: 'Evita caracteres repetidos',
    },
    zipIntegrityVerifiedLabel: 'Integridad SHA-256 verificada',
    zipIntegrityLegacyLabel: 'Archivo .ZIP clásico (sin manifiesto SHA-256)',
    zipIntegrityCorruptedTitle: 'Archivo .ZIP alterado o dañado',
    zipIntegrityCorruptedDescription:
      'La verificación SHA-256 falló en los siguientes archivos: {paths}',
    zipIntegrityBlockedHint:
      'La importación se ha bloqueado para evitar sobrescribir tu biblioteca con datos dañados.',
    encryptionMinLengthHint: 'Introduce al menos 8 caracteres para cifrar la copia.',
    encryptionMismatchError: 'Las contraseñas no coinciden.',
    encryptionUnrecoverableWarning:
      '100% Local-First: Pawlum no guarda esta contraseña. Si la olvidas, la copia no podrá recuperarse.',
    encryptionUnavailableError: 'Web Crypto API no está disponible en este navegador o contexto.',
    exportSuccessEncryptedJson: 'Copia JSON cifrada (.enc.json) exportada correctamente.',
    exportSuccessEncryptedZip: 'Paquete .ZIP cifrado (.enc.json) exportado correctamente.',
    decryptCardTitle: 'Esta copia de seguridad está cifrada',
    decryptCardDescription:
      'Introduce tu contraseña para descifrar "{file}" localmente antes de previsualizar los registros.',
    decryptPasswordLabel: 'Contraseña de la copia',
    decryptAction: 'Desbloquear y previsualizar',
    decryptingAction: 'Descifrando...',
    decryptErrorInvalidPassword:
      'Contraseña incorrecta o archivo cifrado alterado. Inténtalo de nuevo.',
    decryptErrorUnsupportedFormat:
      'El archivo cifrado tiene un formato no compatible o parámetros inválidos.',
    includeEbooksInZipLabel: 'Incluir archivos eBook adjuntos ({count} archivos · {size})',
    includeEbooksInZipEmptyHint: 'No hay archivos eBook adjuntos todavía.',
    exportEbookLibraryTitle: 'Biblioteca de eBooks (.zip por Autor y Saga)',
    exportEbookLibraryDescription:
      'Exporta únicamente tus archivos eBook adjuntos organizados desde la raíz en carpetas limpias.',
    exportEbookLibraryPreview: 'Autor/Saga/01 - Título.epub · Autor/Título.epub',
    exportEbookLibraryAction: 'Exportar biblioteca eBooks (.ZIP)',
    exportEbookLibraryEmptyHint:
      'Adjunta al menos un archivo eBook para habilitar esta exportación.',
    exportSuccessEbookLibrary: 'Biblioteca de eBooks exportada correctamente en formato .ZIP.',
    previewEbooksIncluded: 'eBooks incluidos',
    previewDetectedSourceLabel: 'Origen detectado',
    presetSourceGoodreads: 'Goodreads CSV',
    presetSourceStorygraph: 'The StoryGraph CSV',
    presetSourceCalibre: 'Calibre CSV',
    presetSourceBookstackCsv: 'BookStack CSV',
    presetSourceBookShare: 'Ficha de libro Pawlum (.json)',
    presetSourceSagaShare: 'Ficha de saga Pawlum (.json)',
    unknownAuthorFallback: 'Sin autor',
    untitledBookFallback: 'Sin título',
    externalMigrationTitle: 'Plataformas externas y migración',
    externalMigrationSubtitle:
      'Migra tu biblioteca desde otras plataformas o exporta tu catálogo en CSV universal.',
    externalImportGoodreadsDescription:
      'Importa valoraciones, estanterías, fechas de lectura e ISBNs desde Goodreads.',
    externalImportGoodreadsAction: 'Importar CSV de Goodreads',
    externalImportStorygraphDescription:
      'Importa estados, medias estrellas, etiquetas, estados de ánimo e ISBNs.',
    externalImportStorygraphAction: 'Importar CSV de StoryGraph',
    externalImportCalibreDescription:
      'Importa sagas con índice, editoriales, etiquetas, valoraciones e ISBNs.',
    externalImportCalibreAction: 'Importar CSV de Calibre',
    externalTrademarkDisclaimer:
      'Goodreads, The StoryGraph y Calibre son marcas registradas de sus respectivos propietarios. Pawlum es un proyecto independiente de código abierto sin afiliación ni respaldo oficial.',
  },
};

export const EN_SETTINGS_PORTABILITY: SettingsPortabilityI18n = {
  portability: {
    sectionTitle: 'Data portability & backups',
    sectionDescription:
      'Export or restore your full library in JSON or your book catalog table in CSV.',
    includePreferencesLabel: 'Include app preferences in backups',
    includePreferencesDescription:
      'Saves theme, accent, dock, view, privacy, and scanner settings inside JSON and ZIP backups.',
    lastBackupLabel: 'Last backup',
    lastBackupNever: 'No backups recorded yet',
    restorePreferencesLabel: 'Restore saved app preferences',
    restorePreferencesDescription:
      'Applies the language, theme, layout, and privacy settings stored in this backup.',
    dangerZoneShortcutTitle: 'Need to clear logs, reset preferences, or wipe your library?',
    dangerZoneShortcutDescription: 'Jump directly to the Danger Zone in Advanced & System.',
    dangerZoneShortcutAction: 'Go to Danger Zone',
    exportTitle: 'Export data',
    exportSubtitle: 'Full .ZIP backups with or without your attached eBooks.',
    exportZipWithEbooksTitle: 'Full ZIP with eBooks',
    exportZipWithEbooksDescription: 'Library, covers, sessions, and your {count} eBooks ({size}).',
    exportZipWithEbooksEmptyDescription: 'Attach an eBook to any book to include EPUB/PDF files.',
    exportZipWithEbooksAction: 'Export ZIP with eBooks',
    exportZipWithoutEbooksTitle: 'Portable ZIP without eBooks',
    exportZipWithoutEbooksDescription:
      'Fast backup with books, covers, sessions, sagas, goals, and settings.',
    exportZipWithoutEbooksAction: 'Export ZIP without eBooks',
    exportMoreOptionsShow: 'More export formats',
    exportMoreOptionsHide: 'Hide other formats',
    exportMoreOptionsHint: 'JSON, CSV, eBooks',
    exportJsonTitle: 'Full backup (.json)',
    exportJsonDescription:
      'Includes books, Base64 covers, reading sessions, annual goals, and preferences.',
    exportJsonAction: 'Download full JSON',
    exportLightJsonTitle: 'Lightweight JSON (text-only)',
    exportLightJsonDescription:
      'Compact backup without Base64 images, ideal for AI tools, quick editing, or diffs.',
    exportLightJsonAction: 'Download light JSON',
    exportCsvTitle: 'Complete catalog (.csv)',
    exportCsvDescription:
      'Compatible with Excel and Google Sheets with publisher, year, and genre in UTF-8.',
    exportCsvAction: 'Download CSV',
    exportGoodreadsCsvTitle: 'Export for Goodreads (.csv)',
    exportGoodreadsCsvDescription:
      'Generates a table compatible with official Goodreads import (shelves, 1-5 star ratings, and ISBN).',
    exportGoodreadsCsvAction: 'Export Goodreads CSV',
    exportZipTitle: 'Portable bundle (.zip)',
    exportZipDescription:
      '100% offline archive with backup.json, catalog.csv, and a /covers folder.',
    exportZipAction: 'Download portable ZIP',
    exportSuccessJson: 'JSON backup downloaded successfully.',
    exportSuccessLightJson: 'Lightweight JSON backup downloaded successfully.',
    exportSuccessCsv: 'CSV catalog exported successfully.',
    exportSuccessGoodreadsCsv: 'Goodreads-compatible CSV exported successfully.',
    exportSuccessZip: 'Portable .ZIP bundle exported successfully.',
    exportErrorGeneric: 'Could not generate the backup file.',
    importTitle: 'Import data',
    importDescription:
      'Select a .json, .csv, or .zip file to preview and validate records before applying changes.',
    importDropzoneLabel: 'Select or drop a backup file (.zip, .json, .csv)',
    importDropzoneActiveLabel: 'Drop your file here to analyze',
    importDropzoneDragHint: 'Drag and drop your file here or click to browse.',
    importFileHint: 'Your current data will not be modified until you confirm the import.',
    importSelectFileAction: 'Choose file',
    importSelectedFileLabel: 'Selected file',
    previewTitle: 'Validation summary',
    previewValidBooks: 'Valid books',
    previewNewBooks: 'New',
    previewDuplicateBooks: 'Existing / updatable',
    previewInvalidBooks: 'Skipped books',
    previewValidLogs: 'Valid sessions',
    previewValidSeriesMetadata: 'Custom series',
    previewRehydratedCovers: 'Covers included',
    previewGoalsIncluded: 'Annual goals included',
    previewPreferencesIncluded: 'Preferences included',
    previewYes: 'Yes',
    previewNo: 'No',
    conflictModeLabel: 'Import mode',
    modeMergeLabel: 'Merge (recommended)',
    modeMergeDescription:
      'Updates matching records and adds new ones while preserving the rest of your library.',
    modeOverwriteLabel: 'Overwrite all',
    modeOverwriteDescription:
      'Replaces your entire current library and reading sessions with the file contents.',
    modeOverwriteWarning:
      'Warning: this action will overwrite all your current books and reading sessions.',
    autoEnrichAfterImportLabel: 'Automatically enrich missing metadata & covers after import',
    autoEnrichAfterImportDescription:
      'Backfills missing pages, year, publisher, ISBN, and covers from the 5 public catalogs.',
    confirmImportAction: 'Confirm import',
    cancelImportAction: 'Cancel',
    importSuccessMessage: 'Import completed successfully.',
    confirmOverwriteTitle: 'Overwrite current library',
    confirmOverwriteMessage:
      'Overwrite mode will replace your entire current local library with the backup contents. This action cannot be undone.',
    confirmOverwriteAction: 'Overwrite library',
    confirmOverwritePreviewTitle: 'Current local library',
    confirmOverwritePreviewSubtitle: '{books} books · {logs} sessions',
    importErrorInvalidFile: 'The selected file is not a valid JSON or CSV backup.',
    importErrorNoValidRecords: 'No valid records were found to import.',
    importErrorExecution: 'Could not complete the import. Previous state was restored.',
    encryptionToggleLabel: 'Protect backup with a password (AES-256)',
    encryptionToggleDescription:
      'Encrypts .JSON and .ZIP exports locally with PBKDF2 + AES-GCM-256 before downloading.',
    encryptionPasswordLabel: 'Encryption password',
    encryptionPasswordPlaceholder: 'Minimum 8 characters',
    encryptionConfirmPasswordLabel: 'Confirm password',
    encryptionConfirmPasswordPlaceholder: 'Re-enter password',
    encryptionShowPasswordLabel: 'Show password',
    encryptionHidePasswordLabel: 'Hide password',
    encryptionStrengthLabel: 'Strength',
    encryptionStrengthWeak: 'Weak',
    encryptionStrengthFair: 'Fair',
    encryptionStrengthGood: 'Good',
    encryptionStrengthStrong: 'Strong',
    passphraseHints: {
      minLength: 'At least 8 characters',
      addLength: 'Use 12+ characters for stronger protection',
      addUppercase: 'Add uppercase letters',
      addLowercase: 'Add lowercase letters',
      addDigits: 'Add numbers',
      addSymbols: 'Add symbols',
      avoidRepetition: 'Avoid repeated characters',
    },
    zipIntegrityVerifiedLabel: 'SHA-256 integrity verified',
    zipIntegrityLegacyLabel: 'Legacy .ZIP archive (no SHA-256 manifest)',
    zipIntegrityCorruptedTitle: 'Corrupted or tampered .ZIP archive',
    zipIntegrityCorruptedDescription:
      'SHA-256 verification failed for the following entries: {paths}',
    zipIntegrityBlockedHint:
      'Import has been blocked to prevent overwriting your library with corrupted data.',
    encryptionMinLengthHint: 'Enter at least 8 characters to encrypt your backup.',
    encryptionMismatchError: 'Passwords do not match.',
    encryptionUnrecoverableWarning:
      '100% Local-First: Pawlum never stores this password. If forgotten, the backup cannot be recovered.',
    encryptionUnavailableError: 'Web Crypto API is unavailable in this browser or context.',
    exportSuccessEncryptedJson: 'Encrypted JSON backup (.enc.json) exported successfully.',
    exportSuccessEncryptedZip: 'Encrypted .ZIP bundle (.enc.json) exported successfully.',
    decryptCardTitle: 'This backup is encrypted',
    decryptCardDescription:
      'Enter your password to decrypt "{file}" locally before previewing records.',
    decryptPasswordLabel: 'Backup password',
    decryptAction: 'Unlock and preview',
    decryptingAction: 'Decrypting...',
    decryptErrorInvalidPassword: 'Incorrect password or tampered encrypted file. Please try again.',
    decryptErrorUnsupportedFormat:
      'The encrypted file has an unsupported format or invalid parameters.',
    includeEbooksInZipLabel: 'Include attached eBook files ({count} files · {size})',
    includeEbooksInZipEmptyHint: 'No attached eBook files yet.',
    exportEbookLibraryTitle: 'eBook Library (.zip by Author & Saga)',
    exportEbookLibraryDescription:
      'Export only your attached eBook binaries organized from the archive root in clean folders.',
    exportEbookLibraryPreview: 'Author/Saga/01 - Title.epub · Author/Title.epub',
    exportEbookLibraryAction: 'Export eBook Library (.ZIP)',
    exportEbookLibraryEmptyHint: 'Attach at least one eBook file to enable this export.',
    exportSuccessEbookLibrary: 'eBook library exported successfully as a structured .ZIP archive.',
    previewEbooksIncluded: 'eBooks included',
    previewDetectedSourceLabel: 'Detected source',
    presetSourceGoodreads: 'Goodreads CSV',
    presetSourceStorygraph: 'The StoryGraph CSV',
    presetSourceCalibre: 'Calibre CSV',
    presetSourceBookstackCsv: 'BookStack CSV',
    presetSourceBookShare: 'Pawlum Book Snapshot (.json)',
    presetSourceSagaShare: 'Pawlum Saga Snapshot (.json)',
    unknownAuthorFallback: 'Unknown Author',
    untitledBookFallback: 'Untitled',
    externalMigrationTitle: 'External platforms & migration',
    externalMigrationSubtitle:
      'Migrate your library from other platforms or export your catalog as universal CSV.',
    externalImportGoodreadsDescription:
      'Import ratings, bookshelves, read dates, and ISBNs from Goodreads.',
    externalImportGoodreadsAction: 'Import Goodreads CSV',
    externalImportStorygraphDescription:
      'Import read status, half-star ratings, tags, moods, and ISBNs.',
    externalImportStorygraphAction: 'Import StoryGraph CSV',
    externalImportCalibreDescription:
      'Import series indices, publishers, tags, ratings, and ISBNs.',
    externalImportCalibreAction: 'Import Calibre CSV',
    externalTrademarkDisclaimer:
      'Goodreads, The StoryGraph, and Calibre are trademarks of their respective owners. Pawlum is an independent open-source project with no affiliation or endorsement.',
  },
};
