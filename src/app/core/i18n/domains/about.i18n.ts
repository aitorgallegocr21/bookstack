export interface AboutI18n {
  about: {
    title: string;
    subtitle: string;
    manifestoTitle: string;
    manifestoIntroPrefix: string;
    manifestoIntroStrong: string;
    manifestoPoints: {
      localDataTitle: string;
      localDataText: string;
      privacyTitle: string;
      privacyText: string;
      performanceTitle: string;
      performanceText: string;
      independenceTitle: string;
      independenceText: string;
      portabilityTitle: string;
      portabilityText: string;
    };
    authorshipTitle: string;
    authorMotto: string;
    githubProfileLabel: string;
    githubProfileAria: string;
    personalWebsiteLabel: string;
    personalWebsiteAria: string;
    instagramLabel: string;
    instagramAria: string;
    sourceCodeLabel: string;
    githubRepoAria: string;
    feedbackLabel: string;
    feedbackAria: string;
    featuresTitle: string;
    features: {
      catalog: string;
      sessions: string;
      analytics: string;
      organization: string;
      theme: string;
      persistence: string;
    };
    privacyTitle: string;
    privacyIntro: string;
    privacyItems: {
      localStorageTitle: string;
      localStorageText: string;
      externalLookupTitle: string;
      externalLookupText: string;
      cameraAccessTitle: string;
      cameraAccessText: string;
    };
    legalTitle: string;
    licenseHeading: string;
    licenseSummary: string;
    warrantyNotice: string;
    attributionsHeading: string;
    attributionsText: string;
    trademarkDisclaimer: string;
    ossTitle: string;
    ossSubtitle: string;
    ossLicenseLabel: string;
    ossContributingLabel: string;
    ossCodeOfConductLabel: string;
    ossSecurityLabel: string;
    ossReleasesLabel: string;
    footerTagline: string;
    installTitle: string;
    installDescription: string;
    installAction: string;
    installingAction: string;
  };
}

export const ES_ABOUT: AboutI18n = {
  about: {
    title: 'Acerca de Pawlum',
    subtitle: 'Gestor de lectura basado en la filosofía Local-First',
    manifestoTitle: 'Manifiesto Local-First',
    manifestoIntroPrefix: 'Diseñado bajo arquitectura ',
    manifestoIntroStrong: 'Local-First:',
    manifestoPoints: {
      localDataTitle: 'Datos locales:',
      localDataText:
        'Tu biblioteca, sesiones, sagas y archivos eBook locales (almacén ebookFiles) viven exclusivamente en tu dispositivo mediante IndexedDB y LocalStorage.',
      privacyTitle: 'Privacidad total:',
      privacyText:
        'Cero telemetría, cuentas o rastreadores. Las consultas de metadatos son opcionales, bajo demanda y sin credenciales.',
      performanceTitle: 'Instantáneo:',
      performanceText: 'Acceso inmediato a tu colección sin latencias de red.',
      independenceTitle: '100 % offline:',
      independenceText:
        'Seguimiento y lectura eBook completos sin conexión, con interruptor estricto de Modo Offline 100 % que bloquea toda red externa.',
      portabilityTitle: 'Portabilidad y cifrado:',
      portabilityText:
        'Exporta e importa en JSON ligero/completo, CSV (RFC 4180), paquetes .ZIP portables (portadas y eBooks), exportación estructurada estilo Calibre (.ZIP) y copias cifradas PBKDF2 + AES-GCM-256 (.enc.json).',
    },
    authorshipTitle: 'Autoría',
    authorMotto: 'Aprende y deja aprender.',
    githubProfileLabel: 'GitHub',
    githubProfileAria: 'Perfil de Aitor Gallego-Casilda Romero en GitHub',
    personalWebsiteLabel: 'Web personal',
    personalWebsiteAria: 'Página web personal de Aitor Gallego-Casilda Romero',
    instagramLabel: 'Instagram',
    instagramAria: 'Perfil de Instagram de Aitor Gallego-Casilda Romero',
    sourceCodeLabel: 'Código fuente',
    githubRepoAria: 'Código fuente de Pawlum en GitHub',
    feedbackLabel: 'Reportar un fallo o sugerir mejora',
    feedbackAria:
      'Abrir selector de issues de GitHub en una nueva pestaña para reportar un fallo o sugerir una mejora',
    featuresTitle: 'Características',
    features: {
      catalog: 'Catálogo editorial y gestión completa de sagas y series',
      sessions:
        'Lector eBook integrado sin distracciones (EPUB, MOBI, AZW3, FB2, CBZ), marcadores y seguimiento de sesiones',
      analytics: 'Estudio de Analíticas Bento y tarjetas editoriales de lectura',
      organization: 'Búsqueda en 5 fuentes de metadatos y escáner de códigos de barras por cámara',
      theme: 'Auditor de salud de datos y auto-enriquecimiento de portadas y fichas',
      persistence:
        'Tinte adaptativo por portada, modo claro/oscuro y shell con Dock en 4 bordes en IndexedDB',
    },
    privacyTitle: 'Privacidad y Permisos del Dispositivo',
    privacyIntro:
      'Pawlum minimiza la exposición de datos, ofrece un Modo Offline estricto y solicita permisos únicamente cuando activas funciones opcionales:',
    privacyItems: {
      localStorageTitle: 'Almacenamiento local (IndexedDB y LocalStorage):',
      localStorageText:
        'Todos tus libros, archivos eBook binarios locales (ebookFiles), sesiones, metas y preferencias permanecen en tu dispositivo con ejecución local sin telemetría hasta que los exportes o borres desde Ajustes.',
      externalLookupTitle: 'Consultas de metadatos externos (opcional):',
      externalLookupText:
        'Solo se ejecutan al lanzar manualmente una búsqueda por ISBN/título o enriquecimiento. Envían únicamente tu consulta y las cabeceras HTTP estándar (dirección IP) a Open Library (Internet Archive), Google Books API, Apple Books (iTunes Search API), Wikidata (SPARQL / Wikimedia Commons), Internet Archive Advanced Search y Crossref API con credentials: "omit" y referrerPolicy: "no-referrer".',
      cameraAccessTitle: 'Acceso a la cámara (opcional):',
      cameraAccessText:
        'Se utiliza exclusivamente en tu navegador mediante BarcodeDetector nativo o zxing-wasm local para decodificar códigos de barras ISBN en local. Ningún fotograma de vídeo se almacena ni se transmite.',
    },
    legalTitle: 'Aviso Legal, Licencia y Atribuciones',
    licenseHeading: 'Licencia AGPL-3.0 — Copyright © 2026 Aitor Gallego-Casilda Romero',
    licenseSummary:
      'Este proyecto es software libre bajo licencia GNU Affero General Public License v3.0 (AGPL-3.0). Puedes consultar el texto completo en el repositorio de GitHub.',
    warrantyNotice:
      'El software se proporciona «tal cual» (as is), sin garantías de ningún tipo. Recuerda exportar copias de seguridad periódicas (JSON, CSV, .ZIP o copias cifradas .enc.json con PBKDF2 + AES-GCM-256) desde Ajustes.',
    attributionsHeading: 'APIs de terceros y stack de código abierto',
    attributionsText:
      'Metadatos opcionales proporcionados por Open Library (Internet Archive), Google Books API, Apple Books (iTunes Search API), Wikidata (SPARQL / Wikimedia Commons), Internet Archive Advanced Search y Crossref API. Construido con Angular, Tailwind CSS v4, Zod, foliate-js y barcode-detector (zxing-wasm).',
    trademarkDisclaimer:
      'Goodreads, The StoryGraph y Calibre son marcas registradas de sus respectivos propietarios. Pawlum es un proyecto independiente de código abierto sin afiliación ni respaldo oficial.',
    ossTitle: 'Código abierto y comunidad',
    ossSubtitle: 'Documentación del repositorio, gobernanza y canales directos.',
    ossLicenseLabel: 'Licencia (AGPL-3.0)',
    ossContributingLabel: 'Guía de contribución',
    ossCodeOfConductLabel: 'Código de conducta',
    ossSecurityLabel: 'Política de seguridad',
    ossReleasesLabel: 'Versiones y cambios',
    footerTagline: 'Construido con dedicación. Propiedad tuya. Siempre.',
    installTitle: 'Instalar aplicación',
    installDescription:
      'Añade Pawlum a tu escritorio o pantalla de inicio para abrirlo como aplicación independiente.',
    installAction: 'Instalar Pawlum',
    installingAction: 'Instalando...',
  },
};

export const EN_ABOUT: AboutI18n = {
  about: {
    title: 'About Pawlum',
    subtitle: 'Reading tracker built around the Local-First philosophy',
    manifestoTitle: 'Local-First Manifesto',
    manifestoIntroPrefix: 'Engineered under ',
    manifestoIntroStrong: 'Local-First principles:',
    manifestoPoints: {
      localDataTitle: 'Local data:',
      localDataText:
        'Your library, reading logs, series, and locally attached eBook files (ebookFiles IndexedDB store) live exclusively on your device.',
      privacyTitle: 'Zero tracking:',
      privacyText:
        'Zero telemetry, cloud accounts, or trackers. Opt-in metadata lookups run on demand without credentials.',
      performanceTitle: 'Instant:',
      performanceText: 'Immediate access to your collection with zero network latency.',
      independenceTitle: '100% offline:',
      independenceText:
        'Full reading tracking and eBook reading offline, backed by a strict 100% Offline Mode toggle that blocks all external network calls.',
      portabilityTitle: 'Portability & encryption:',
      portabilityText:
        'Export and import lightweight/full JSON, RFC 4180 CSV, portable .ZIP bundles (covers + optional eBooks), Calibre-style structured eBooks .ZIP exports, and PBKDF2 + AES-GCM-256 encrypted backups (.enc.json).',
    },
    authorshipTitle: 'Authorship',
    authorMotto: 'Learn and let learn.',
    githubProfileLabel: 'GitHub',
    githubProfileAria: 'Aitor Gallego-Casilda Romero GitHub profile',
    personalWebsiteLabel: 'Personal Website',
    personalWebsiteAria: 'Aitor Gallego-Casilda Romero personal website',
    instagramLabel: 'Instagram',
    instagramAria: 'Aitor Gallego-Casilda Romero Instagram profile',
    sourceCodeLabel: 'Source Code',
    githubRepoAria: 'Pawlum source code on GitHub',
    feedbackLabel: 'Report a bug or suggest a feature',
    feedbackAria: 'Open GitHub issue chooser in a new tab to report a bug or suggest a feature',
    featuresTitle: 'Features',
    features: {
      catalog: 'Catalog & Sagas management with rich editorial metadata',
      sessions:
        'Integrated distraction-free eBook reader (EPUB, MOBI, AZW3, FB2, CBZ), bookmarks, and reading session tracking',
      analytics: 'Bento Analytics Studio and shareable editorial reading cards',
      organization: '5-source metadata lookup and local camera barcode scanner',
      theme: 'Data Health auditor and automatic cover & metadata enrichment',
      persistence:
        'Adaptive cover tinting, light/dark themes, and 4-edge Dock shell backed by IndexedDB',
    },
    privacyTitle: 'Privacy & Device Permissions',
    privacyIntro:
      'Pawlum minimizes data exposure, includes a strict 100% Offline Mode, and only requests permissions when you explicitly trigger optional features:',
    privacyItems: {
      localStorageTitle: 'Local Storage (IndexedDB & LocalStorage):',
      localStorageText:
        'All your books, locally attached binary eBooks (ebookFiles store), reading sessions, goals, and preferences stay on your device with zero-telemetry local execution until you export or clear them in Settings.',
      externalLookupTitle: 'External Metadata Queries (Opt-In):',
      externalLookupText:
        'Triggered only when you manually run an ISBN/title lookup or enrichment. Sends only your search query and standard HTTP request headers (IP address) to Open Library (Internet Archive), Google Books API, Apple Books (iTunes Search API), Wikidata (SPARQL / Wikimedia Commons), Internet Archive Advanced Search, and Crossref API with credentials: "omit" and referrerPolicy: "no-referrer".',
      cameraAccessTitle: 'Camera Access (Opt-In):',
      cameraAccessText:
        'Used exclusively in-browser via native BarcodeDetector or local zxing-wasm to decode ISBN barcodes locally. Video frames are never transmitted or stored.',
    },
    legalTitle: 'Legal Notice, License & Attributions',
    licenseHeading: 'AGPL-3.0 License — Copyright © 2026 Aitor Gallego-Casilda Romero',
    licenseSummary:
      'This project is open-source software licensed under the GNU Affero General Public License v3.0 (AGPL-3.0). See the full license text in the GitHub repository.',
    warrantyNotice:
      'The software is provided "as is", without warranty of any kind. Remember to export periodic backups (JSON, CSV, .ZIP, or PBKDF2 + AES-GCM-256 encrypted .enc.json) from Settings.',
    attributionsHeading: 'Third-Party APIs & Open-Source Stack',
    attributionsText:
      'Optional metadata provided by Open Library (Internet Archive), Google Books API, Apple Books (iTunes Search API), Wikidata (SPARQL / Wikimedia Commons), Internet Archive Advanced Search, and Crossref API. Built with Angular, Tailwind CSS v4, Zod, foliate-js, and barcode-detector (zxing-wasm).',
    trademarkDisclaimer:
      'Goodreads, The StoryGraph, and Calibre are trademarks of their respective owners. Pawlum is an independent open-source project with no affiliation or endorsement.',
    ossTitle: 'Open Source & Community',
    ossSubtitle: 'Repository governance documents, security policy, and direct channels.',
    ossLicenseLabel: 'License (AGPL-3.0)',
    ossContributingLabel: 'Contributing Guide',
    ossCodeOfConductLabel: 'Code of Conduct',
    ossSecurityLabel: 'Security Policy',
    ossReleasesLabel: 'Releases & Changelog',
    footerTagline: 'Built with care. Yours forever.',
    installTitle: 'Install application',
    installDescription:
      'Add Pawlum to your desktop or home screen to launch it as a standalone app.',
    installAction: 'Install Pawlum',
    installingAction: 'Installing...',
  },
};
