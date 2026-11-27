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
 * Production (Live). Flights are not on Sandbox: those paths override the document servers with
 * Production only, so curl on `/v1/flights/*` uses that host. This is done here, in memory, and
 * the file on disk stays exactly as published.
 */
async function loadPartnerApi() {
  const file = path.join(process.cwd(), 'openapi', 'openapi.json');
  const document = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>;

  // In-memory only: clarify the partner key placeholder for the Authorization panel.
  // The file on disk stays byte-for-byte as published (`pnpm sync:spec`).
  const components = document.components as
    | { securitySchemes?: Record<string, Record<string, unknown>> }
    | undefined;
  const partnerKey = components?.securitySchemes?.PartnerApiKey;
  if (partnerKey) {
    partnerKey.description =
      'Partner API key in the `X-Partner-Key` header. Examples on this site use `$OPENROAM_API_KEY`.';
  }

  const productionServer = {
    url: environments.production.apiUrl,
    description: environments.production.name,
  };
  const paths = document.paths as Record<string, Record<string, unknown>> | undefined;
  if (paths) {
    for (const [path, pathItem] of Object.entries(paths)) {
      if (path.startsWith('/v1/flights')) {
        pathItem.servers = [productionServer];
      }
    }
  }

  return {
    ...document,
    servers: [
      { url: environments.sandbox.apiUrl, description: environments.sandbox.name },
      productionServer,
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
