import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Idempotently patches `foliate-js` iframe sandbox attributes so Chromium/Firefox
 * receive `sandbox="allow-same-origin"` (eliminating the `allow-scripts` +
 * `allow-same-origin` sandbox escape warning), while preserving `allow-scripts`
 * strictly on Safari/WebKit where WebKit bug #218086 requires it (still guarded
 * by our injected `<meta http-equiv="Content-Security-Policy" content="... script-src 'none' ...">`).
 */
const TARGETS = [
  {
    path: resolve('node_modules/foliate-js/paginator.js'),
    search: "this.#iframe.setAttribute('sandbox', 'allow-same-origin allow-scripts')",
    replace:
      "this.#iframe.setAttribute('sandbox', /^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? 'allow-same-origin allow-scripts' : 'allow-same-origin')",
  },
  {
    path: resolve('node_modules/foliate-js/fixed-layout.js'),
    search: "iframe.setAttribute('sandbox', 'allow-same-origin allow-scripts')",
    replace:
      "iframe.setAttribute('sandbox', /^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? 'allow-same-origin allow-scripts' : 'allow-same-origin')",
  },
];

let patchedCount = 0;

for (const target of TARGETS) {
  if (!existsSync(target.path)) {
    continue;
  }

  const original = readFileSync(target.path, 'utf8');
  if (original.includes(target.replace)) {
    continue;
  }

  if (original.includes(target.search)) {
    const updated = original.replace(target.search, target.replace);
    writeFileSync(target.path, updated, 'utf8');
    patchedCount++;
  }
}

console.log(`[patch-foliate-sandbox] Done (patched ${patchedCount} file(s)).`);
