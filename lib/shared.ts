import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'OpenRoam Docs';
export const appDescription =
  'Build on the OpenRoam Partner API: one API to search, quote and order eSIMs, airtime, bill payments, gift cards, hotels and flights.';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
/** Ask AI chat endpoint (Fumadocs). */
export const chatRoute = '/api/chat';
/** Docs MCP server for AI agents (Fumadocs). */
export const mcpRoute = '/api/mcp';

/** The folder of the generated API reference, under `docsRoute`. */
export const apiReferenceFolder = 'api-reference';

/**
 * The public origin of the site, used for the sitemap, robots.txt and absolute metadata links.
 * Set OPENROAM_DOCS_URL at build time for another host, such as a preview deployment.
 */
export const siteUrl = (process.env.OPENROAM_DOCS_URL ?? 'https://docs.openroam.com').replace(/\/+$/, '');

/** The Partner API hosts partners use. Every path starts with `/v1`. */
export const environments = {
  sandbox: { name: 'Sandbox', apiUrl: 'https://api.sandbox.openroam.com' },
  production: { name: 'Production (Live)', apiUrl: 'https://api.openroam.com' },
} as const;

export const gitConfig = {
  user: 'OpenRoamHQ',
  repo: 'openroam-docs',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
