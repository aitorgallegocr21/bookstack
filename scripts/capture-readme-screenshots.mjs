#!/usr/bin/env node
/**
 * Reproducible README Showcase Screenshot Generator for BookStack.
 *
 * Usage:
 *   npm run screenshots:readme
 *
 * Starts (or reuses) a local Angular dev server on http://127.0.0.1:4200,
 * seeds deterministic English (`en`) demo data in IndexedDB + LocalStorage
 * with locally rendered Canvas covers and a minimal English EPUB binary
 * (zero external network calls), and captures 6 curated screenshots under
 * `docs/assets/screenshots/`.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = resolve(__dirname, '..');
const OUTPUT_DIR = resolve(ROOT_DIR, 'docs/assets/screenshots');
const BASE_URL = 'http://127.0.0.1:4200';
const SERVER_WAIT_TIMEOUT_MS = 90_000;

function resolveExecutablePath() {
  const candidates = [
    process.env['PLAYWRIGHT_CHROME_PATH'],
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  return candidates.find((candidate) => existsSync(candidate));
}

async function isServerReachable(url) {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForServer(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isServerReachable(url)) {
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out after ${timeoutMs}ms waiting for ${url}`);
}

async function ensureDevServer() {
  if (await isServerReachable(BASE_URL)) {
    return { spawned: null };
  }

  console.log('Starting local Angular dev server on http://127.0.0.1:4200...');
  const spawned = spawn('npx', ['ng', 'serve', '--host', '127.0.0.1', '--port', '4200'], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: false,
  });

  let stderrTail = '';
  spawned.stderr?.on('data', (chunk) => {
    stderrTail = (stderrTail + chunk.toString()).slice(-2000);
  });

  try {
    await waitForServer(BASE_URL, SERVER_WAIT_TIMEOUT_MS);
    return { spawned };
  } catch (err) {
    spawned.kill('SIGTERM');
    throw new Error(`${err.message}\nServer stderr:\n${stderrTail}`);
  }
}

function createStoredZip(entries) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const { name, content } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const dataBuf = Buffer.from(content, 'utf8');
    const crc = crc32(dataBuf) >>> 0;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8
    localHeader.writeUInt16LE(0, 8); // STORE
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localChunks.push(localHeader, nameBuf, dataBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10); // STORE
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralDir = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralDir, eocd]);
}

async function buildDemoEpubBase64() {
  const entries = [
    { name: 'mimetype', content: 'application/epub+zip' },
    {
      name: 'META-INF/container.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`,
    },
    {
      name: 'OEBPS/content.opf',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0" xml:lang="en">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:bookstack-demo-dune-messiah</dc:identifier>
    <dc:title>Dune Messiah</dc:title>
    <dc:creator>Frank Herbert</dc:creator>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">2025-01-15T12:00:00Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="ch1" href="chapter1.xhtml" media-type="application/xhtml+xml"/>
    <item id="ch2" href="chapter2.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="ch1"/>
    <itemref idref="ch2"/>
  </spine>
</package>`,
    },
    {
      name: 'OEBPS/nav.xhtml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en">
<head><title>Contents</title></head>
<body>
  <nav epub:type="toc">
    <h1>Table of Contents</h1>
    <ol>
      <li><a href="chapter1.xhtml">Chapter I — The Conspiracy of Silence</a></li>
      <li><a href="chapter2.xhtml">Chapter II — Gardens of Arrakeen</a></li>
    </ol>
  </nav>
</body>
</html>`,
    },
    {
      name: 'OEBPS/chapter1.xhtml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head><title>Chapter I — The Conspiracy of Silence</title></head>
<body>
  <h1>Chapter I — The Conspiracy of Silence</h1>
  <p>Twelve years after the Jihad swept across the known universe, the desert planet of Arrakis stood at the center of an empire built upon prophecy and spice. From the high balconies of the Keep in Arrakeen, the morning light fell across stone terraces where water was no longer hoarded in silence, yet the old Fremen instincts lingered in every shadow.</p>
  <p>Muad'Dib walked the gallery alone, listening to the distant hum of ornithopters rising over the Shield Wall. Every decision weighed like desert stone. Prescience revealed not a single golden thread, but a labyrinth of converging futures where even victory demanded an unbearable price.</p>
  <p>In the quiet chamber below, parchment scrolls and crystalline filmbooks lay stacked beside brass astrolabes—records of worlds transformed, of ecological dreams slowly turning green beneath a relentless sun, and of conspirators gathering in the dark corners of the Guild.</p>
  <p>"A ruler who sees too clearly," Paul murmured to the empty hall, "learns that power is merely the freedom to choose which trap closes last."</p>
  <p>Beyond the battlements, the morning wind carried the dry scent of cinnamon and warm limestone across the city. Caravan bells chimed softly near the eastern gate where pilgrims waited beneath woven awnings for the first audiences of the day.</p>
  <p>Alia had warned him that the old houses of the Landsraad were already testing the edges of the Imperium's patience. Their envoys spoke in courteous riddles, yet every gift concealed a ledger of grievances.</p>
  <p>Paul turned back toward the study, resting one hand on the cool slate sill. If the golden path demanded endurance, then endurance would have to begin with a single quiet hour before the council convened.</p>
</body>
</html>`,
    },
    {
      name: 'OEBPS/chapter2.xhtml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head><title>Chapter II — Gardens of Arrakeen</title></head>
<body>
  <h1>Chapter II — Gardens of Arrakeen</h1>
  <p>Down in the Conservatory, narrow channels of cool water wound between rows of date palms and silver-leafed sage. The air smelled of damp earth and spice-blossom, a miracle that still startled visitors born beneath the harsh skies of distant star systems.</p>
  <p>Chani paused beside the stone basin, watching the ripples settle before turning toward the archway. "The council waits," she said softly. "And Stilgar has brought fresh reports from the deep bled."</p>
</body>
</html>`,
    },
  ];

  return createStoredZip(entries).toString('base64');
}

function buildDemoDataset() {
  const now = new Date();
  const isoDay = (daysAgo) => {
    const d = new Date(now.getTime() - daysAgo * 86_400_000);
    return d.toISOString().slice(0, 10);
  };
  const isoTimestamp = (daysAgo) => {
    const d = new Date(now.getTime() - daysAgo * 86_400_000);
    return d.toISOString();
  };

  const books = [
    {
      id: 'book-dune-messiah',
      isbn: '9780593098233',
      title: 'Dune Messiah',
      author: 'Frank Herbert',
      publisher: 'Ace Books',
      publicationYear: 1969,
      totalPages: 320,
      currentPage: 196,
      status: 'reading',
      format: 'ebook',
      formats: ['ebook', 'physical'],
      series: { id: 'series-dune', name: 'Dune Chronicles', volumeNumber: 2 },
      coverUrl: 'idb-cover://book-dune-messiah',
      rating: 9,
      genre: ['Sci-Fi', 'Classic'],
      startDate: isoDay(11),
      ebook: {
        format: 'epub',
        fileName: 'dune-messiah.epub',
        sizeBytes: 2600,
        uploadedAt: isoTimestamp(11),
        estimatedPages: 320,
        progressFraction: 0.38,
      },
      createdAt: isoTimestamp(20),
      updatedAt: isoTimestamp(0),
      palette: ['#9A3412', '#EA580C', '#FDE68A'],
    },
    {
      id: 'book-project-hail-mary',
      isbn: '9780593135204',
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      publisher: 'Ballantine Books',
      publicationYear: 2021,
      totalPages: 496,
      currentPage: 284,
      status: 'reading',
      format: 'audiobook',
      formats: ['audiobook', 'ebook'],
      coverUrl: 'idb-cover://book-project-hail-mary',
      rating: 9,
      genre: ['Sci-Fi', 'Thriller'],
      startDate: isoDay(18),
      createdAt: isoTimestamp(25),
      updatedAt: isoTimestamp(1),
      palette: ['#0F172A', '#1D4ED8', '#93C5FD'],
    },
    {
      id: 'book-dune',
      isbn: '9780441172719',
      title: 'Dune',
      author: 'Frank Herbert',
      publisher: 'Chilton Books',
      publicationYear: 1965,
      totalPages: 688,
      currentPage: 688,
      status: 'completed',
      format: 'physical',
      series: { id: 'series-dune', name: 'Dune Chronicles', volumeNumber: 1 },
      coverUrl: 'idb-cover://book-dune',
      rating: 10,
      genre: ['Sci-Fi', 'Classic'],
      startDate: isoDay(64),
      endDate: isoDay(28),
      createdAt: isoTimestamp(70),
      updatedAt: isoTimestamp(28),
      palette: ['#78350F', '#D97706', '#FEF3C7'],
    },
    {
      id: 'book-children-of-dune',
      isbn: '9780593098240',
      title: 'Children of Dune',
      author: 'Frank Herbert',
      publisher: 'Ace Books',
      publicationYear: 1976,
      totalPages: 444,
      currentPage: 0,
      status: 'pending',
      format: 'ebook',
      series: { id: 'series-dune', name: 'Dune Chronicles', volumeNumber: 3 },
      coverUrl: 'idb-cover://book-children-of-dune',
      genre: ['Sci-Fi', 'Classic'],
      createdAt: isoTimestamp(15),
      updatedAt: isoTimestamp(15),
      palette: ['#134E4A', '#0D9488', '#CCFBF1'],
    },
    {
      id: 'book-way-of-kings',
      isbn: '9780765326355',
      title: 'The Way of Kings',
      author: 'Brandon Sanderson',
      publisher: 'Tor Books',
      publicationYear: 2010,
      totalPages: 1007,
      currentPage: 1007,
      status: 'completed',
      format: 'physical',
      series: { id: 'series-stormlight', name: 'The Stormlight Archive', volumeNumber: 1 },
      coverUrl: 'idb-cover://book-way-of-kings',
      rating: 10,
      genre: ['Fantasy', 'Epic'],
      startDate: isoDay(170),
      endDate: isoDay(125),
      createdAt: isoTimestamp(175),
      updatedAt: isoTimestamp(125),
      palette: ['#1E3A8A', '#3B82F6', '#DBEAFE'],
    },
    {
      id: 'book-words-of-radiance',
      isbn: '9780765326362',
      title: 'Words of Radiance',
      author: 'Brandon Sanderson',
      publisher: 'Tor Books',
      publicationYear: 2014,
      totalPages: 1087,
      currentPage: 1087,
      status: 'completed',
      format: 'physical',
      series: { id: 'series-stormlight', name: 'The Stormlight Archive', volumeNumber: 2 },
      coverUrl: 'idb-cover://book-words-of-radiance',
      rating: 10,
      genre: ['Fantasy', 'Epic'],
      startDate: isoDay(118),
      endDate: isoDay(72),
      createdAt: isoTimestamp(120),
      updatedAt: isoTimestamp(72),
      palette: ['#7F1D1D', '#DC2626', '#FEE2E2'],
    },
    {
      id: 'book-babel',
      isbn: '9780063021426',
      title: 'Babel',
      author: 'R. F. Kuang',
      publisher: 'Harper Voyager',
      publicationYear: 2022,
      totalPages: 545,
      currentPage: 545,
      status: 'completed',
      format: 'ebook',
      coverUrl: 'idb-cover://book-babel',
      rating: 9,
      genre: ['Fantasy', 'Historical'],
      startDate: isoDay(240),
      endDate: isoDay(205),
      createdAt: isoTimestamp(245),
      updatedAt: isoTimestamp(205),
      palette: ['#1F2937', '#6B7280', '#F3F4F6'],
    },
    {
      id: 'book-piranesi',
      isbn: '9781635575637',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      publisher: 'Bloomsbury',
      publicationYear: 2020,
      totalPages: 245,
      currentPage: 245,
      status: 'completed',
      format: 'physical',
      coverUrl: 'idb-cover://book-piranesi',
      rating: 9,
      genre: ['Fantasy', 'Mystery'],
      startDate: isoDay(300),
      endDate: isoDay(282),
      createdAt: isoTimestamp(305),
      updatedAt: isoTimestamp(282),
      palette: ['#312E81', '#6366F1', '#E0E7FF'],
    },
    {
      id: 'book-three-body',
      isbn: '9780765377067',
      title: 'The Three-Body Problem',
      author: 'Cixin Liu',
      publisher: 'Tor Books',
      publicationYear: 2008,
      totalPages: 400,
      currentPage: 0,
      status: 'pending',
      format: 'physical',
      coverUrl: 'idb-cover://book-three-body',
      genre: ['Sci-Fi', 'Hard SF'],
      createdAt: isoTimestamp(10),
      updatedAt: isoTimestamp(10),
      palette: ['#064E3B', '#059669', '#D1FAE5'],
    },
  ];

  // Build deterministic 12-month reading logs + continuous recent 14-day streak
  const readingLogs = [];
  const logBookCycle = [
    'book-dune-messiah',
    'book-project-hail-mary',
    'book-dune',
    'book-way-of-kings',
    'book-words-of-radiance',
    'book-babel',
    'book-piranesi',
  ];

  for (let day = 0; day < 14; day++) {
    const bookId = day % 2 === 0 ? 'book-dune-messiah' : 'book-project-hail-mary';
    const pagesRead = 22 + ((day * 7) % 28);
    readingLogs.push({
      id: `log-streak-${day}`,
      bookId,
      date: isoDay(day),
      pagesRead,
      timeSpentMinutes: Math.round(pagesRead * 1.4),
      createdAt: isoTimestamp(day),
    });
  }

  for (let offset = 16; offset < 350; offset += 4) {
    const bookId = logBookCycle[offset % logBookCycle.length];
    const pagesRead = 18 + ((offset * 11) % 44);
    readingLogs.push({
      id: `log-hist-${offset}`,
      bookId,
      date: isoDay(offset),
      pagesRead,
      timeSpentMinutes: Math.round(pagesRead * 1.35),
      createdAt: isoTimestamp(offset),
    });
  }

  return { books, readingLogs };
}

async function seedBrowserState(page, demoData, epubBase64) {
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

  await page.evaluate(
    async ({ books, readingLogs, epubB64 }) => {
      // 1. Seed LocalStorage preferences (English locale, Light theme, Offline mode)
      localStorage.clear();
      localStorage.setItem('bookstack_locale_v1', 'en');
      localStorage.setItem('bookstack_theme_v1', 'light');
      localStorage.setItem('bookstack_accent_v1', 'indigo');
      localStorage.setItem('bookstack:reader-tap-hint-seen', '1');
      localStorage.setItem(
        'bookstack_app_preferences_v1',
        JSON.stringify({
          adaptiveCoverTint: true,
          keyboardShortcutsEnabled: true,
          reducedMotion: 'system',
          defaultBookFormat: 'physical',
          defaultBookStatus: 'pending',
          showCardQuickActions: true,
          showCardProgressBar: true,
          trackReadingTime: true,
          offlineMode: true,
          metadataProviders: [
            { id: 'googlebooks', enabled: true },
            { id: 'openlibrary', enabled: true },
            { id: 'applebooks', enabled: true },
            { id: 'wikidata', enabled: true },
            { id: 'archive', enabled: true },
          ],
          scannerPreferPhotoMode: false,
          scannerAutoTorch: false,
          coverMaxDimension: 360,
          coverQuality: 0.7,
          metadataSearchQuota: 8,
          includePreferencesInBackup: true,
          lastBackupExportedAt: null,
          ebookMetadataMergePolicy: 'ask',
          ebookPreservePhysicalPages: true,
          ebookAutoLogSessions: true,
          readerPreferences: {
            theme: 'sepia',
            layout: 'paginated',
            fontFamily: 'serif',
            fontSizePx: 17,
            lineHeight: 1.6,
            marginPx: 40,
            textAlign: 'justify',
            autoHideHud: false,
          },
        })
      );

      // 2. Render bespoke editorial covers onto Canvas (zero external network calls)
      async function renderCoverBlob(book) {
        const canvas = document.createElement('canvas');
        canvas.width = 360;
        canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const [c1, c2, c3] = book.palette;

        const grad = ctx.createLinearGradient(0, 0, 360, 540);
        grad.addColorStop(0, c1);
        grad.addColorStop(1, c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 360, 540);

        // Subtle spine highlight & geometric emblem
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, 0, 22, 540);

        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(36, 36, 288, 468);

        ctx.beginPath();
        ctx.arc(180, 320, 74, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fill();
        ctx.strokeStyle = c3;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Title wrap
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 34px Georgia, serif';
        const words = book.title.split(' ');
        const lines = [];
        let current = '';
        for (const w of words) {
          const test = current ? `${current} ${w}` : w;
          if (ctx.measureText(test).width > 250) {
            lines.push(current);
            current = w;
          } else {
            current = test;
          }
        }
        if (current) lines.push(current);

        let y = 110;
        for (const line of lines.slice(0, 4)) {
          ctx.fillText(line, 52, y);
          y += 42;
        }

        // Author
        ctx.fillStyle = c3;
        ctx.font = '600 18px system-ui, sans-serif';
        ctx.fillText(book.author.toUpperCase(), 52, 465);

        return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      }

      const coverEntries = [];
      for (const book of books) {
        const blob = await renderCoverBlob(book);
        coverEntries.push({
          bookId: book.id,
          blob,
          mimeType: 'image/png',
          sizeBytes: blob.size,
          updatedAt: book.updatedAt,
        });
      }

      // 3. Decode EPUB binary
      const epubBytes = Uint8Array.from(atob(epubB64), (c) => c.charCodeAt(0));
      const epubBlob = new Blob([epubBytes], { type: 'application/epub+zip' });
      const epubBook = books[0];

      // 4. Write all records into bookstackDB v6
      await new Promise((resolve, reject) => {
        const req = indexedDB.open('bookstackDB', 6);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          for (const storeName of ['books', 'readingLogs', 'seriesMetadata']) {
            if (!db.objectStoreNames.contains(storeName)) {
              db.createObjectStore(storeName, { keyPath: 'id' });
            }
          }
          for (const storeName of ['ebookFiles', 'ebookMetadata', 'bookCovers']) {
            if (!db.objectStoreNames.contains(storeName)) {
              db.createObjectStore(storeName, { keyPath: 'bookId' });
            }
          }
        };
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(
            ['books', 'readingLogs', 'bookCovers', 'ebookFiles', 'ebookMetadata'],
            'readwrite'
          );

          const bookStore = tx.objectStore('books');
          bookStore.clear();
          for (const { palette: _palette, ...cleanBook } of books) {
            if (cleanBook.id === epubBook.id && cleanBook.ebook) {
              cleanBook.ebook = { ...cleanBook.ebook, sizeBytes: epubBlob.size };
            }
            bookStore.put(cleanBook);
          }

          const logStore = tx.objectStore('readingLogs');
          logStore.clear();
          for (const log of readingLogs) {
            logStore.put(log);
          }

          const coverStore = tx.objectStore('bookCovers');
          coverStore.clear();
          for (const entry of coverEntries) {
            coverStore.put(entry);
          }

          const ebookFileStore = tx.objectStore('ebookFiles');
          ebookFileStore.clear();
          ebookFileStore.put({
            bookId: epubBook.id,
            fileName: 'dune-messiah.epub',
            mimeType: 'application/epub+zip',
            format: 'epub',
            sizeBytes: epubBlob.size,
            uploadedAt: epubBook.createdAt,
            blob: epubBlob,
          });

          const ebookMetaStore = tx.objectStore('ebookMetadata');
          ebookMetaStore.clear();
          ebookMetaStore.put({
            bookId: epubBook.id,
            fileName: 'dune-messiah.epub',
            mimeType: 'application/epub+zip',
            format: 'epub',
            sizeBytes: epubBlob.size,
            uploadedAt: epubBook.createdAt,
          });

          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      });
    },
    { books: demoData.books, readingLogs: demoData.readingLogs, epubB64: epubBase64 }
  );
}

async function waitForUiReady(page) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(450);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  if (overflow) {
    throw new Error(`Horizontal overflow detected at ${page.url()}`);
  }
}

async function main() {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const { spawned } = await ensureDevServer();
  const executablePath = resolveExecutablePath();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const consoleErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`console.error: ${msg.text()}`);
      }
    });

    const epubBase64 = await buildDemoEpubBase64();
    const demoData = buildDemoDataset();
    await seedBrowserState(page, demoData, epubBase64);

    // 1. Dashboard Light (1280x800)
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByText('Dune Messiah').first().waitFor({ state: 'visible', timeout: 15_000 });
    await waitForUiReady(page);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'dashboard-light.png'),
      animations: 'disabled',
    });

    // 2. Dashboard Dark (1280x800)
    await page.evaluate(() => localStorage.setItem('bookstack_theme_v1', 'dark'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Dune Messiah').first().waitFor({ state: 'visible', timeout: 15_000 });
    await waitForUiReady(page);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'dashboard-dark.png'),
      animations: 'disabled',
    });

    // Restore Light theme for remaining desktop/mobile shots
    await page.evaluate(() => localStorage.setItem('bookstack_theme_v1', 'light'));

    // 3. Catalog Desktop (1280x800)
    await page.goto(`${BASE_URL}/books`, { waitUntil: 'networkidle' });
    await page.getByText('The Way of Kings').first().waitFor({ state: 'visible', timeout: 15_000 });
    await waitForUiReady(page);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'catalog-desktop.png'),
      animations: 'disabled',
    });

    // 4. Analytics Desktop (1280x800)
    await page.goto(`${BASE_URL}/stats`, { waitUntil: 'networkidle' });
    await waitForUiReady(page);
    await page.waitForTimeout(350);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'analytics-desktop.png'),
      animations: 'disabled',
    });

    // 5. Integrated eBook Reader Desktop (1280x800, Sepia theme)
    await page.goto(`${BASE_URL}/reader/book-dune-messiah`, { waitUntil: 'networkidle' });
    await page.getByTestId('reader-progress-badge').waitFor({ state: 'visible', timeout: 20_000 });
    await waitForUiReady(page);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'reader-desktop.png'),
      animations: 'disabled',
    });

    // 6. Mobile Showcase (390x844, Catalog with floating mobile dock)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/books`, { waitUntil: 'networkidle' });
    await page.getByText('Dune Messiah').first().waitFor({ state: 'visible', timeout: 15_000 });
    await waitForUiReady(page);
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'mobile-showcase.png'),
      animations: 'disabled',
    });

    if (consoleErrors.length > 0) {
      throw new Error(`Console/page errors during capture:\n${consoleErrors.join('\n')}`);
    }

    const files = [
      'dashboard-light.png',
      'dashboard-dark.png',
      'catalog-desktop.png',
      'analytics-desktop.png',
      'reader-desktop.png',
      'mobile-showcase.png',
    ];

    let totalBytes = 0;
    console.log('\nGenerated README showcase screenshots:');
    for (const file of files) {
      const size = statSync(resolve(OUTPUT_DIR, file)).size;
      totalBytes += size;
      console.log(`  - ${file}: ${(size / 1024).toFixed(1)} KB`);
    }
    console.log(`Total size: ${(totalBytes / 1024).toFixed(1)} KB`);
  } finally {
    await browser.close();
    if (spawned) {
      spawned.kill('SIGTERM');
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
