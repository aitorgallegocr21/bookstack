import { describe, it, expect, vi } from 'vitest';
import type { FoliateBook } from 'foliate-js/view.js';
import {
  EBOOK_IFRAME_CSP,
  attachEbookSanitizer,
  sanitizeEbookDocumentMarkup,
} from './foliate-sanitizer.utils';

describe('foliate-sanitizer.utils', () => {
  it('strips scripts, iframes, event handlers, javascript: URIs, and meta refresh, and injects strict CSP', () => {
    const dirtyHtml = `<!DOCTYPE html>
      <html>
        <head>
          <title>Chapter 1</title>
          <meta http-equiv="refresh" content="0;url=https://evil.example" />
          <meta http-equiv="Content-Security-Policy" content="script-src 'unsafe-inline'" />
          <script>alert(1)</script>
        </head>
        <body onload="alert(2)">
          <img src="x" onerror="fetch('https://evil.example')" />
          <a href="javascript:alert(3)">Click</a>
          <a href="java\tscript:alert(4)">Obfuscated</a>
          <a href="https://example.com">Safe Link</a>
          <iframe src="https://evil.example"></iframe>
          <object data="https://evil.example"></object>
          <p onclick="evil()">Hello BookStack</p>
        </body>
      </html>`;

    const clean = sanitizeEbookDocumentMarkup(dirtyHtml, 'text/html');

    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/<iframe/i);
    expect(clean).not.toMatch(/<object/i);
    expect(clean).not.toMatch(/http-equiv="refresh"/i);
    expect(clean).not.toMatch(/onerror=/i);
    expect(clean).not.toMatch(/onload=/i);
    expect(clean).not.toMatch(/onclick=/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).toContain(`content="${EBOOK_IFRAME_CSP}"`);
    expect(clean).toContain('href="https://example.com"');
    expect(clean).toContain('Hello BookStack');
  });

  it('sanitizes XHTML documents via DOMParser/XMLSerializer', () => {
    const xhtml = `<?xml version="1.0" encoding="utf-8"?>
      <html xmlns="http://www.w3.org/1999/xhtml">
        <head><title>EPUB</title></head>
        <body><script>window.top.location='evil'</script><p>Clean</p></body>
      </html>`;

    const clean = sanitizeEbookDocumentMarkup(xhtml, 'application/xhtml+xml');
    expect(clean).not.toMatch(/<script/i);
    expect(clean).toContain('Content-Security-Policy');
    expect(clean).toContain('<p>Clean</p>');
  });

  it('leaves non-markup MIME types such as text/css untouched', () => {
    const css = 'body { color: red; }';
    expect(sanitizeEbookDocumentMarkup(css, 'text/css')).toBe(css);
  });

  it('attaches sanitizer listener to book.transformTarget for EPUBs', async () => {
    const target = new EventTarget();
    const book: FoliateBook = { transformTarget: target };

    attachEbookSanitizer(book);
    // Second call should be a no-op (idempotent)
    attachEbookSanitizer(book);

    const detail = {
      type: 'application/xhtml+xml',
      data: '<html xmlns="http://www.w3.org/1999/xhtml"><body><script>evil()</script><p>OK</p></body></html>' as
        string | Promise<string>,
    };
    target.dispatchEvent(new CustomEvent('data', { detail }));

    const result = await detail.data;
    expect(typeof result).toBe('string');
    expect(result).not.toMatch(/<script/i);
    expect(result).toContain('Content-Security-Policy');
  });

  it('wraps section.load for non-EPUB books without transformTarget', async () => {
    const dirtyBlob = new Blob(['<html><body><script>xss()</script><p>Mobi</p></body></html>'], {
      type: 'text/html',
    });
    const dirtyUrl = 'blob:null/dirty-section';
    const cleanUrl = 'blob:null/clean-section';

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(dirtyBlob, { headers: { 'content-type': 'text/html' } }));
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce(cleanUrl);
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    const book: FoliateBook = {
      sections: [{ id: 0, load: () => dirtyUrl }],
    };

    attachEbookSanitizer(book);
    const loadedUrl = await book.sections?.[0]?.load?.();

    expect(loadedUrl).toBe(cleanUrl);
    expect(fetchSpy).toHaveBeenCalledWith(dirtyUrl);
    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(revokeSpy).toHaveBeenCalledWith(dirtyUrl);

    fetchSpy.mockRestore();
    createUrlSpy.mockRestore();
    revokeSpy.mockRestore();
  });
});
