import 'server-only';

import { createFromSource } from 'fumadocs-core/search/server';
import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure';
import { pageSearchTag } from './search-tags';
import { shortDescription, source } from './source';

export type { SearchTag } from './search-tags';
export { searchTags, pageSearchTag } from './search-tags';

async function structuredDataOf(page: {
  data: {
    title?: string;
    description?: unknown;
    structuredData?: StructuredData | (() => Promise<StructuredData>);
    load?: () => Promise<{ structuredData?: StructuredData }>;
  };
}): Promise<StructuredData> {
  const { data } = page;
  if (data.structuredData) {
    return typeof data.structuredData === 'function'
      ? await data.structuredData()
      : data.structuredData;
  }
  if (typeof data.load === 'function') {
    const loaded = await data.load();
    if (loaded.structuredData) return loaded.structuredData;
  }
  throw new Error(`Cannot find structured data for search index: ${data.title ?? 'unknown page'}`);
}

/**
 * One Orama index for `/api/search`, Ask AI and docs MCP. Tags match the layout tabs so partners
 * can filter Guides away from the large API surface.
 */
export const searchServer = createFromSource(source, {
  async buildIndex(page) {
    const description =
      typeof page.data.description === 'string'
        ? page.data.description
        : shortDescription(page.data.description);

    return {
      id: page.url,
      title: page.data.title ?? page.url,
      description,
      url: page.url,
      structuredData: await structuredDataOf(page),
      tag: pageSearchTag(page),
    };
  },
});
