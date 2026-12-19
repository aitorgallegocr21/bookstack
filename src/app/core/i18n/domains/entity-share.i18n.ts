export interface EntityShareI18n {
  entityShare: {
    triggerAction: string;
    triggerBookAria: string;
    triggerSagaAria: string;
    modalTitleBook: string;
    modalTitleSaga: string;
    modalSubtitle: string;
    closeAria: string;
    tabCard: string;
    tabSummary: string;
    tabSnapshot: string;
    tabEbook: string;
    cardPreviewAlt: string;
    cardRendering: string;
    cardRenderError: string;
    cardOfflineNote: string;
    shareAction: string;
    copyImageAction: string;
    downloadPngAction: string;
    summaryTitle: string;
    summaryHint: string;
    includeSynopsisLabel: string;
    includeQuoteLabel: string;
    selectQuoteLabel: string;
    noQuotesAvailable: string;
    noSynopsisAvailable: string;
    copySummaryAction: string;
    synopsisPrefix: string;
    quotePrefix: string;
    averageRatingPrefix: string;
    pagesUnit: string;
    volumesUnit: string;
    snapshotTitle: string;
    snapshotDescription: string;
    snapshotPrivacyBadge: string;
    snapshotPrivacyNote: string;
    shareSnapshotAction: string;
    downloadSnapshotAction: string;
    ebookTitle: string;
    ebookLegalNoticeTitle: string;
    ebookLegalNoticeBody: string;
    shareEbookAction: string;
    downloadEbookAction: string;
    ebookMissingError: string;
    feedbackShared: string;
    feedbackCopied: string;
    feedbackDownloaded: string;
    feedbackShareFailed: string;
    feedbackCopyFailed: string;
    feedbackDownloadFailed: string;
  };
}

export const ES_ENTITY_SHARE: EntityShareI18n = {
  entityShare: {
    triggerAction: 'Compartir',
    triggerBookAria: 'Compartir libro',
    triggerSagaAria: 'Compartir saga',
    modalTitleBook: 'Compartir libro',
    modalTitleSaga: 'Compartir saga',
    modalSubtitle: 'Elige cómo compartir esta ficha sin exponer tus notas ni registros privados.',
    closeAria: 'Cerrar ventana de compartir',
    tabCard: 'Tarjeta visual',
    tabSummary: 'Resumen',
    tabSnapshot: 'Ficha .json',
    tabEbook: 'eBook',
    cardPreviewAlt: 'Vista previa de la tarjeta para compartir',
    cardRendering: 'Generando tarjeta visual…',
    cardRenderError: 'No se pudo generar la tarjeta visual en este navegador.',
    cardOfflineNote:
      'Modo sin conexión activo: las portadas remotas se sustituyen por una portada tipográfica.',
    shareAction: 'Compartir',
    copyImageAction: 'Copiar imagen',
    downloadPngAction: 'Descargar PNG',
    summaryTitle: 'Resumen sin spoilers',
    summaryHint: 'La sinopsis y las citas están desactivadas por defecto para evitar spoilers.',
    includeSynopsisLabel: 'Incluir sinopsis',
    includeQuoteLabel: 'Incluir cita',
    selectQuoteLabel: 'Cita seleccionada',
    noQuotesAvailable: 'Este libro aún no tiene citas guardadas.',
    noSynopsisAvailable: 'No hay sinopsis disponible.',
    copySummaryAction: 'Copiar resumen',
    synopsisPrefix: 'Sinopsis',
    quotePrefix: 'Cita',
    averageRatingPrefix: 'Media',
    pagesUnit: 'págs.',
    volumesUnit: 'vols.',
    snapshotTitle: 'Instantánea portable (.json)',
    snapshotDescription:
      'Exporta solo los metadatos bibliográficos para importarlos en otro Pawlum desde Ajustes → Datos.',
    snapshotPrivacyBadge: 'Privacidad protegida',
    snapshotPrivacyNote:
      'No incluye notas privadas, sesiones de lectura, préstamos, anotaciones ni progreso del lector.',
    shareSnapshotAction: 'Compartir .json',
    downloadSnapshotAction: 'Descargar .json',
    ebookTitle: 'Compartir archivo eBook local',
    ebookLegalNoticeTitle: 'Aviso legal de uso responsable',
    ebookLegalNoticeBody:
      'Comparte únicamente archivos libres de DRM, de dominio público o cuya redistribución personal esté autorizada por su licencia.',
    shareEbookAction: 'Compartir archivo',
    downloadEbookAction: 'Exportar copia',
    ebookMissingError: 'No se encontró el archivo eBook en el almacenamiento local.',
    feedbackShared: 'Compartido correctamente.',
    feedbackCopied: 'Copiado al portapapeles.',
    feedbackDownloaded: 'Archivo descargado.',
    feedbackShareFailed: 'No se pudo abrir el menú de compartir.',
    feedbackCopyFailed: 'No se pudo copiar al portapapeles.',
    feedbackDownloadFailed: 'No se pudo descargar el archivo.',
  },
};

export const EN_ENTITY_SHARE: EntityShareI18n = {
  entityShare: {
    triggerAction: 'Share',
    triggerBookAria: 'Share book',
    triggerSagaAria: 'Share saga',
    modalTitleBook: 'Share book',
    modalTitleSaga: 'Share saga',
    modalSubtitle: 'Choose how to share this entry without exposing your private notes or logs.',
    closeAria: 'Close share modal',
    tabCard: 'Visual card',
    tabSummary: 'Summary',
    tabSnapshot: '.json snapshot',
    tabEbook: 'eBook',
    cardPreviewAlt: 'Share card preview',
    cardRendering: 'Rendering visual card…',
    cardRenderError: 'Could not render the visual card in this browser.',
    cardOfflineNote:
      'Offline mode active: remote covers are replaced with a typographic cover fallback.',
    shareAction: 'Share',
    copyImageAction: 'Copy image',
    downloadPngAction: 'Download PNG',
    summaryTitle: 'Spoiler-safe summary',
    summaryHint: 'Synopsis and quotes are off by default to prevent accidental spoilers.',
    includeSynopsisLabel: 'Include synopsis',
    includeQuoteLabel: 'Include quote',
    selectQuoteLabel: 'Selected quote',
    noQuotesAvailable: 'This book has no saved quotes yet.',
    noSynopsisAvailable: 'No synopsis available.',
    copySummaryAction: 'Copy summary',
    synopsisPrefix: 'Synopsis',
    quotePrefix: 'Quote',
    averageRatingPrefix: 'Average',
    pagesUnit: 'pp.',
    volumesUnit: 'vols.',
    snapshotTitle: 'Portable snapshot (.json)',
    snapshotDescription:
      'Export bibliographic metadata only so it can be merged into another Pawlum via Settings → Data.',
    snapshotPrivacyBadge: 'Privacy protected',
    snapshotPrivacyNote:
      'Excludes private notes, reading logs, loans, annotations, and reader progress.',
    shareSnapshotAction: 'Share .json',
    downloadSnapshotAction: 'Download .json',
    ebookTitle: 'Share local eBook file',
    ebookLegalNoticeTitle: 'Responsible use legal notice',
    ebookLegalNoticeBody:
      'Only share DRM-free, public-domain, or personally authorized files that your license allows you to redistribute.',
    shareEbookAction: 'Share file',
    downloadEbookAction: 'Export copy',
    ebookMissingError: 'The local eBook file could not be found in storage.',
    feedbackShared: 'Shared successfully.',
    feedbackCopied: 'Copied to clipboard.',
    feedbackDownloaded: 'File downloaded.',
    feedbackShareFailed: 'Could not open the system share sheet.',
    feedbackCopyFailed: 'Could not copy to clipboard.',
    feedbackDownloadFailed: 'Could not download the file.',
  },
};
