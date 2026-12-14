# BookStack

> 🌐 **Idioma:** [English](README.md) | Español

Aplicación web moderna, minimalista y **Local-First** para el seguimiento de lectura personal, registro de sesiones, analítica de hábitos y gestión de biblioteca privada.

![Angular](https://img.shields.io/badge/Angular-22%2B-DD0031?style=flat-square&logo=angular)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-38B2AC?style=flat-square&logo=tailwind-css)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Características Principales

- **Panel Principal Interactivo (Dashboard):** Tarjeta destacada de "Leyendo ahora" con actualizador rápido de página en línea, selector de lecturas paralelas activas, estados vacíos inteligentes (bienvenida inicial vs. seleccionar de pendientes), racha diaria de lectura con llama animada e indicadores semanales, metas anuales combinadas (libros y páginas) con editor modal, y feed de actividad reciente.
- **Exploración Versátil de Catálogo y Densidad de Vista:** Alterna fluidamente entre tres modos de vista (Estantería Visual en Cuadrícula, Fichas Detalladas Multimedia y Lista Compacta de Alta Densidad). Incorpora renderizado progresivo por ventanas de 36 tarjetas (`IntersectionObserver`), búsqueda global con debounce de `120ms` sobre título, autor y saga, chips de estado rápido con contadores dinámicos, un **Modal de Filtros Avanzados** (formato, valoración mínima, géneros Top-8 expandibles con búsqueda, pertenencia a saga, completitud de portada y metadatos, años de publicación y lectura, extensión y editorial) con chips activos eliminables en 1 clic, ordenación integral con 7 criterios, persistencia de preferencias en LocalStorage y estado vacío específico sin resultados con restablecimiento en 1 clic.
- **Gestión de Sagas y Series (`/series`):** Galería Bento de escala variable (`1×1` compacto, `2×1` medio, `2×2` escaparate) que agrupa tus series automáticamente con Radar de Volúmenes Faltantes, acción en 1 clic "Continuar lectura", un **Modal de Filtros Avanzados de Sagas** (estado de publicación, extensión, valoración, formato, géneros expandibles, autor, año de lectura y portadas faltantes) con chips activos eliminables en 1 clic, modal interactivo de detalle de saga (línea temporal cronológica, renumeración en línea, prefill `+ Añadir Vol. X` y vinculador de libros sueltos), autocompletado de series y portabilidad completa en IndexedDB v2 y backups JSON/`.ZIP`.
- **Estudio de Analítica Modular (`/stats`):** Analítica 100% local impulsada por Angular Signals y visualizaciones nativas SVG/CSS con **16 widgets Bento personalizables** mediante arrastrar y soltar o botones accesibles de reordenación, ocultar/mostrar, cambio de ancho y 3 plantillas en 1 clic persistidas en `AppPreferencesService` (con filas Bento equilibradas en escritorio y leyendas de formato sin truncamiento adaptadas al contenedor). Incluye filtros de horizonte temporal, deltas comparativos respecto al período anterior, **distribución híbrida proporcional de páginas y sesiones diarias inferidas** (con insignia sutil "Estimado" en el mapa de calor), **revelación adaptativa de tiempo y velocidad (`pp/h`)**, **Previsión de Meta Anual**, **Mapa de Actividad de 365 días**, gráfico de velocidad en Barras o Área Acumulada, **ADN de Géneros**, **Autores Principales** en 3 modos, rankings expandibles de **Top 10 Libros Más Largos y Mejor Valorados** (con selector Completados/Todos), **Extensión y Longevidad**, **Épocas de Publicación**, **Perfil de Crítico**, **Analítica de Sagas**, **Previsión de Pendientes (TBR)**, **Salón de la Fama** con portadas `--book-tint`, **Modal de Exploración (Drill-Down)** y acceso directo al **Detalle del Libro** desde widgets y modales, además de un **Modal de Vista Previa de Tarjeta de Lectura en PNG** con **4 estilos curados** (`editorial-light`, `editorial-dark`, `warm-parchment`, `accent-bold`).
- **Taxonomía de Géneros y Etiquetas (`Book.genre`):** Selector `<app-tag-chips-input>` reutilizable con autocompletado de biblioteca y sugerencias bilingües al crear o editar, etiquetas clicables en el detalle del libro y filtrado directo en `/books?genre=`.
- **Gestión de Biblioteca:** Organiza tus libros por estado (_Por leer_, _Leyendo_, _Completado_, _Abandonado_) con vista previa de portadas, valoraciones y formatos.
- **Almacenamiento Local de eBooks, Extractor Multi-Formato y Exportación `.ZIP` Estructurada:** Adjunta 1 archivo eBook sin DRM por libro (`.EPUB`, `.MOBI`, `.AZW3`/`KF8`, `.FB2`, `.CBZ`) en un almacén IndexedDB aislado `ebookFiles`, extrae metadatos/portada/índice localmente mediante `foliate-js` cargado bajo demanda, fusiona campos de forma selectiva preservando las páginas de tu edición física (`<app-ebook-attach-modal>`), gestiona el almacenamiento por libro en `/settings`, incluye eBooks en copias `.ZIP` completas (compatibles con cifrado AES-GCM) y exporta tu biblioteca digital organizada en carpetas `<Autor>/<Saga>/01 - <Título>.<ext>`.
- **Lector Integrado de eBooks Sin Distracciones (`/reader/:id`):** Lector `100dvh` cargado bajo demanda con `foliate-js`, modos paginado (1/2 columnas) y scroll continuo, zoom para cómics (`ajustar a página`/`ancho`), HUD editorial auto-ocultable configurable con controles explícitos para ocultar/mostrar menú, zona táctil central normalizada al viewport, barra de progreso ultrafina (`2px`) al ocultar el HUD, barra de capítulos y tiempo estimado, índice interactivo (TOC), búsqueda de texto completo en el libro, marcadores CFI ligeros (también en móvil), 5 temas de lectura (`Seguir app`, `Papel de día`, `Sepia cálido`, `Noche editorial`, `OLED puro`) y 4 familias tipográficas sincronizadas con `AppPreferencesService`, reanudación exacta por CFI con proyección a páginas físicas y registro automático de sesiones de lectura (`ReadingLog`).
- **Escáner ISBN Nativo y Autocompletado Multi-Fuente (5 Proveedores):** Escáner de códigos de barras ISBN-10/13 por cámara o foto mediante `getUserMedia()` + `BarcodeDetector` nativo y ponyfill local `ZXing-WASM` (`barcode-detector`) con arranque repetido `<500 ms`, enfoque automático progresivo y control de linterna (torch), junto con una cascada progresiva de metadatos en 5 fuentes (**Open Library**, **Google Books**, **Wikidata**, **Apple Books ES** e **Internet Archive / Crossref**) con resultados incrementales en streaming, timeouts escalonados, cancelación por `AbortController`, fusión entre ediciones, ranking equilibrado de 8 resultados, enriquecimiento bajo demanda, compresión local de portadas, aviso de duplicados y protección inteligente de campos personales al editar.
- **Registro de Sesiones y Progreso Bidireccional:** Registra sesiones con páginas leídas y tiempo invertido; BookStack recalcula automáticamente `currentPage`, el porcentaje de avance y las transiciones de estado.
- **Analítica de Lectura:** Métricas reactivas de velocidad de lectura (`pp/h`), distribución por estado y actividad mensual.
- **Optimización de Portadas en Cliente:** Pipeline HTML5 Canvas que comprime las portadas subidas ($\le 400\text{px}$, WebP/JPEG) antes de guardarlas localmente.
- **Diseño Editorial Moderno y Shell Acoplable en 4 Bordes:** Superficies semánticas `@theme` con 5 paletas de acento WCAG AA (`blue`, `indigo`, `emerald`, `amber`, `rose`), modo de tema `Claro` / `Oscuro` / `Sistema`, tintado adaptativo por color de portada $O(1)$ por clave (`--book-tint` mediante canvas `16×16`) con intensificación en hover por CSS puro sin coste de JS y soporte estricto de movimiento reducido, transiciones editoriales de ruta aceleradas por GPU (`withViewTransitions`) y micro-interacciones `@media (hover: hover)`, dock de escritorio acoplable en 4 bordes (`izquierda`/`derecha` colapsable `68px` ↔ `240px`, o barra flotante `arriba`/`abajo` con arrastre magnético y menú de disposición con autocierre) y dock móvil unificado simétrico en 2 bordes (`arriba`/`abajo`, $< 768\text{px}$) con píldora de arrastre centrada y cuadrículas `@container`.
- **Privacidad Total Local-First y PWA Offline:** Tus datos nunca salen de tu navegador gracias a transacciones por lotes ACID en `IndexedDB` v6 con índices secundarios (con almacenes aislados `ebookFiles`, `ebookMetadata` ligero y `bookCovers` en `Blob` con caché LRU acotada mediante `ObjectURL`, sincronización en tiempo real entre pestañas por `BroadcastChannel`, guardas `pagehide`/`beforeunload`, Factory Reset completo y validación `zod` en modo `jitless`), mientras `@angular/service-worker` cachea el app shell, muestra avisos de nueva versión (`SwUpdate`), ofrece un botón de instalación integrada (`beforeinstallprompt`) y configura accesos rápidos del sistema (`shortcuts`) + apertura directa de `.epub`/`.cbz` (`file_handlers` / `launchQueue`). Incluye títulos `<title>` dinámicos por ruta e idioma, enlace accesible `Ir al contenido principal`, avisos pasivos de conectividad sin internet, atajos de teclado globales (`N`, `/`, `?`) + Paleta de Comandos `@defer` (`Ctrl/Cmd+K`), notificación **Deshacer (5 s)** al eliminar libros o registros, sanitizador XHTML/HTML para eBooks (`script-src 'none'`), límites de descompresión ZIP, divulgación transparente en `/about` y consentimiento explícito de cámara para el escáner.
- **Centro de Control de Ajustes, Privacidad y Copias Cifradas (`/settings`):** Centro Master-Detail en 5 categorías (**General y Apariencia**, **Catálogo y Lectura**, **Datos y Copias**, **Privacidad y Escáner**, **Avanzado y Sistema**) con navegación Bento sin scroll horizontal en móvil/tablet, sincronización por URL `?tab=`, búsqueda instantánea bilingüe, recordatorio pasivo cada 30 días, `AppPreferencesService` unificado (tintado adaptativo de portadas, movimiento reducido, valores por defecto de catálogo/lectura y confirmaciones granulares), **Modo 100% sin conexión**, activación y reordenación de los 5 proveedores de metadatos, privacidad de cámara y ajustes de escáner, protección `navigator.storage.persist()`, exportación/importación en 4 modos (`.ZIP` con verificación SHA-256 `integrity.json` frente a manipulación, JSON Completo, JSON Ligero, CSV RFC 4180) procesada en un **Web Worker** dedicado con **cifrado OWASP `PBKDF2` (`600_000` iteraciones) + `AES-GCM-256` AAD por contraseña** (retrocompatible con v1), medidor local de fortaleza de contraseña y sincronización de preferencias opcionales, **Auto-Enriquecimiento Integral**, **Auditor de Salud de Datos en 1 clic** (con limpieza de activos huérfanos), ajuste de compresión de portadas, reseteos selectivos y exportación de diagnóstico anónimo.
- **Internacionalización (`es` / `en`):** Interfaz en español (`es`) por defecto con diccionarios modulares completos reactivos en español e inglés intercambiables en tiempo real desde `/settings`.

---

## Stack Tecnológico

- **Frontend:** Angular 22+ (Standalone Components, Signals, Control Flow `@if`/`@for`, `OnPush`, Lazy Routes)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Iconos:** Registro de datos SVG puro de Lucide (`src/app/core/icons/`)
- **Validación:** `zod`
- **Base de Datos Local:** `IndexedDB` del navegador + fallback en `LocalStorage`
- **Testing y Calidad:** Vitest 5, Playwright E2E, ESLint + `angular-eslint`, Prettier

---

## Instalación y Ejecución Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/aitorgallegocr21/bookstack.git
cd bookstack

# 2. Cambiar a la rama de desarrollo activo
git checkout develop

# 3. Instalar dependencias
npm install

# 4. Iniciar servidor de desarrollo
npm run dev
```

---

## Comandos de Calidad y Verificación

| Comando                    | Descripción                                                                               |
| :------------------------- | :---------------------------------------------------------------------------------------- |
| `npm run verify:quiet`     | Puerta optimizada en tokens (auto-fix formato/lint + salida compacta de validación/build) |
| `npm run verify`           | Puerta de calidad completa (`check` + `lint` + `format` + `test` + `build`)               |
| `npm run verify:fast`      | Validación rápida (`check` + `lint` + `format` + `test`)                                  |
| `npm run test:file -- <f>` | Ejecutar Vitest sobre un único archivo spec sin ruido de progreso                         |
| `npm run check`            | Comprobación estricta de tipos TypeScript (`app` y `spec`)                                |
| `npm run lint`             | ESLint + `angular-eslint` + reglas de accesibilidad en plantillas                         |
| `npm run format`           | Verificación de Prettier y ordenamiento de clases Tailwind v4                             |
| `npm test`                 | Ejecutar suite unitaria y de componentes con Vitest                                       |
| `npm run test:e2e`         | Ejecutar pruebas End-to-End en navegador con Playwright                                   |
| `npm run build`            | Compilación de producción en `dist/bookstack/browser`                                     |

---

## Flujo de Ramas y Documentación

- **`main`:** Rama de producción desplegada automáticamente en GitHub Pages. Se actualiza exclusivamente mediante Pull Requests verificados en GitHub desde `develop`.
- **`develop`:** Rama principal de integración para el desarrollo diario de funcionalidades, correcciones y refactorizaciones.
- **Documentación Técnica (en inglés):** Consulta [`AGENTS.md`](AGENTS.md), [`CONTEXT.md`](CONTEXT.md), [`docs/TASKS.md`](docs/TASKS.md), [`docs/ROADMAP.md`](docs/ROADMAP.md) y [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

---

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
