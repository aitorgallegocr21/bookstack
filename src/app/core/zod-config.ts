import * as z from 'zod';

/**
 * Configure Zod in jitless mode before any schema modules are evaluated so
 * Zod never invokes `new Function()` under strict CSP (`script-src 'self'`).
 */
z.config({ jitless: true });
