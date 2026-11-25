import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { apiReferenceFolder, docsRoute } from './shared';
import { openapi } from './openapi';
import { renderOperationMarkdown } from './openapi-markdown';
import { apiReferencePageName, webhookEventNamesPlugin } from './openapi-names';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    // Git last-modified for guide pages (needs a non-shallow clone in CI).
    lastModified: true,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    // One page per operation, in a folder per tag: /docs/api-reference/<tag>/<operation>, and
    // one per webhook event under /docs/api-reference/webhooks.
    openapi: await openapi.staticSource({
      baseDir: apiReferenceFolder,
      per: 'operation',
      name: apiReferencePageName,
    }),
  },
  {
    baseUrl: docsRoute,
    plugins: [lucideIconsPlugin(), openapi.loaderPlugin(), webhookEventNamesPlugin()],
  },
);

/**
 * The first sentence of a description, on one line: for the lists in llms.txt, and for the header and
 * meta description of API pages, whose full description the page body already shows.
 */
export function shortDescription(description: unknown): string {
  if (typeof description !== 'string') return '';
  const line = description.split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? '';
  const sentence = /^.*?[.!?](?=\s|$)/.exec(line)?.[0] ?? line;
  return sentence.length > 200 ? `${sentence.slice(0, 197)}...` : sentence;
}

export const docsLlms = llms(source, {
  // Collapse Guides and API reference into section indexes (`/docs/llms.txt`,
  // `/docs/api-reference/llms.txt`) so agents discover without one flat dump.
  section: (folder) => (folder.root ? { collapse: true } : false),
  renderDescription: (item) => shortDescription(item.description),
  renderPage: async (page) => {
    if (page.type === 'openapi') {
      return renderOperationMarkdown(page.url, page.data);
    }

    return `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`;
  },
});
