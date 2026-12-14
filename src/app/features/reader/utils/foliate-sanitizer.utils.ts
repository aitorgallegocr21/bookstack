import type { FoliateBook } from 'foliate-js/view.js';

export const EBOOK_IFRAME_CSP =
  "default-src 'none'; script-src 'none'; style-src 'unsafe-inline' blob:; img-src blob: data:; font-src blob: data:; media-src blob: data:;";

const SANITIZABLE_MIME_TYPES = new Set([
  'text/html',
  'application/xhtml+xml',
  'application/xml',
  'text/xml',
  'image/svg+xml',
]);

const FORBIDDEN_TAG_SELECTOR = 'script, iframe, object, embed, applet, base';
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'data']);
const DANGEROUS_URI_PATTERN = /^(?:javascript|vbscript):|^data:text\/html/i;

const sanitizedBooks = new WeakSet<object>();

export function isSanitizableEbookMimeType(mimeType?: string): boolean {
  if (!mimeType) {
    return false;
  }
  const normalized = mimeType.split(';', 1)[0].trim().toLowerCase();
  return SANITIZABLE_MIME_TYPES.has(normalized);
}

function isDangerousUri(rawValue: string): boolean {
  // Strip ASCII control chars and whitespace before matching scheme (e.g., "java\tscript:")
  const collapsed = Array.from(rawValue)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code > 0x20 && code !== 0x7f;
    })
    .join('');
  return DANGEROUS_URI_PATTERN.test(collapsed);
}

/**
 * Parses and sanitizes XHTML/HTML/SVG eBook chapter markup before it is mounted in a
 * same-origin `foliate-js` iframe, stripping active scripts, event handlers, dangerous URIs,
 * meta refreshes, and injecting a strict `script-src 'none'` Content-Security-Policy meta tag.
 */
export function sanitizeEbookDocumentMarkup(markup: string, mimeType: string): string {
  if (!markup || !isSanitizableEbookMimeType(mimeType)) {
    return markup;
  }

  const normalizedMime = mimeType.split(';', 1)[0].trim().toLowerCase();
  const parser = new DOMParser();

  let doc: Document;
  let parsedAsXml = false;

  if (
    normalizedMime === 'application/xhtml+xml' ||
    normalizedMime === 'application/xml' ||
    normalizedMime === 'text/xml' ||
    normalizedMime === 'image/svg+xml'
  ) {
    const xmlType = normalizedMime === 'image/svg+xml' ? 'image/svg+xml' : 'application/xhtml+xml';
    const xmlDoc = parser.parseFromString(markup, xmlType);
    if (!xmlDoc.querySelector('parsererror')) {
      doc = xmlDoc;
      parsedAsXml = true;
    } else {
      doc = parser.parseFromString(markup, 'text/html');
    }
  } else {
    doc = parser.parseFromString(markup, 'text/html');
  }

  for (const el of Array.from(doc.querySelectorAll(FORBIDDEN_TAG_SELECTOR))) {
    el.remove();
  }

  for (const meta of Array.from(doc.querySelectorAll('meta[http-equiv]'))) {
    const httpEquiv = meta.getAttribute('http-equiv')?.trim().toLowerCase();
    if (httpEquiv === 'refresh' || httpEquiv === 'content-security-policy') {
      meta.remove();
    }
  }

  const allElements = doc.getElementsByTagName('*');
  for (const el of Array.from(allElements)) {
    for (const attr of Array.from(el.attributes)) {
      const attrName = attr.name.toLowerCase();
      if (attrName.startsWith('on') || attrName === 'srcdoc') {
        el.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRS.has(attrName) && isDangerousUri(attr.value)) {
        el.removeAttribute(attr.name);
      }
    }
  }

  const root = doc.documentElement;
  if (root && root.localName.toLowerCase() !== 'svg') {
    const ns = root.namespaceURI;
    const meta = ns ? doc.createElementNS(ns, 'meta') : doc.createElement('meta');
    meta.setAttribute('http-equiv', 'Content-Security-Policy');
    meta.setAttribute('content', EBOOK_IFRAME_CSP);

    let head: Element | null = doc.head ?? doc.querySelector('head');
    if (!head) {
      head = ns ? doc.createElementNS(ns, 'head') : doc.createElement('head');
      root.insertBefore(head, root.firstChild);
    }
    head.insertBefore(meta, head.firstChild);
  }

  if (parsedAsXml) {
    return new XMLSerializer().serializeToString(doc);
  }

  const html = root ? root.outerHTML : markup;
  return doc.doctype ? `<!DOCTYPE html>\n${html}` : html;
}

/**
 * Attaches eBook markup sanitization to a `foliate-js` book instance:
 * - EPUB: listens on `book.transformTarget` `'data'` events.
 * - MOBI/AZW3/FB2/CBZ: wraps `section.load()` to sanitize returned `blob:` HTML/XHTML documents.
 */
export function attachEbookSanitizer(book: FoliateBook | null | undefined): void {
  if (!book || sanitizedBooks.has(book)) {
    return;
  }
  sanitizedBooks.add(book);

  if (book.transformTarget && typeof book.transformTarget.addEventListener === 'function') {
    book.transformTarget.addEventListener('data', (event: Event) => {
      const detail = (
        event as CustomEvent<{ data?: string | Blob | Promise<string | Blob>; type?: string }>
      ).detail;
      if (!detail || detail.data === undefined || !isSanitizableEbookMimeType(detail.type)) {
        return;
      }
      const mimeType = detail.type ?? 'application/xhtml+xml';
      detail.data = Promise.resolve(detail.data).then(async (raw): Promise<string | Blob> => {
        if (typeof raw === 'string') {
          return sanitizeEbookDocumentMarkup(raw, mimeType);
        }
        if (raw instanceof Blob) {
          const text = await raw.text();
          const sanitized = sanitizeEbookDocumentMarkup(text, mimeType);
          return new Blob([sanitized], { type: mimeType });
        }
        return '';
      });
    });
    return;
  }

  if (Array.isArray(book.sections)) {
    for (const section of book.sections) {
      if (!section || typeof section.load !== 'function') {
        continue;
      }
      const originalLoad = section.load.bind(section);
      section.load = async () => {
        const loaded = await originalLoad();
        if (typeof loaded !== 'string' || !loaded.startsWith('blob:')) {
          return loaded;
        }
        try {
          const response = await fetch(loaded);
          const contentType = response.headers.get('content-type') ?? '';
          const mimeType = contentType || 'text/html';
          if (!isSanitizableEbookMimeType(mimeType)) {
            return loaded;
          }
          const rawMarkup = await response.text();
          const sanitizedMarkup = sanitizeEbookDocumentMarkup(rawMarkup, mimeType);
          const cleanUrl = URL.createObjectURL(new Blob([sanitizedMarkup], { type: mimeType }));
          URL.revokeObjectURL(loaded);
          return cleanUrl;
        } catch {
          return loaded;
        }
      };
    }
  }
}
