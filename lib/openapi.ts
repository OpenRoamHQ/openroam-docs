import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createOpenAPI } from 'fumadocs-openapi/server';
import { environments } from './shared';

/**
 * The Partner API reference is generated from `openapi/openapi.json`, a copy of the published
 * specification. Never edit that file: refresh it with `pnpm sync:spec` (see README.md).
 *
 * The specification lists Production as its only server. The reference also offers Sandbox and
 * lists it first, so copied code samples point at test money by default. Production is shown as
 * Production (Live). This is done here, in memory, and the file on disk stays exactly as published.
 */
async function loadPartnerApi() {
  const file = path.join(process.cwd(), 'openapi', 'openapi.json');
  const document = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>;

  return {
    ...document,
    servers: [
      { url: environments.sandbox.apiUrl, description: environments.sandbox.name },
      { url: environments.production.apiUrl, description: environments.production.name },
    ],
  };
}

// note: this is a server-side API
export const openapi = createOpenAPI({
  // The id ends up in URLs (`/api/openapi/partner-api`), so it stays URL-safe.
  input: { 'partner-api': loadPartnerApi },
  // The document is large: pages load it once per browser session from /api/openapi/[id]
  // instead of carrying it in every page's props.
  includeDocument: false,
});
