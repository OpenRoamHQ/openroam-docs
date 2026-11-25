'use client';
import { useEffect } from 'react';
import { useRouter } from 'fumadocs-core/framework';
import { fetchClient } from 'fumadocs-core/search/client/fetch';
import { docsRoute } from '@/lib/shared';

interface ModelContextTool<Input> {
  name: string;
  description: string;
  inputSchema?: object;
  execute: (input: Input) => Promise<unknown>;
}

declare global {
  interface Document {
    /** WebMCP, see https://webmachinelearning.github.io/webmcp/ */
    modelContext?: {
      registerTool: <Input>(
        tool: ModelContextTool<Input>,
        options?: { signal?: AbortSignal },
      ) => Promise<void>;
    };
  }
}

/**
 * Path for same-origin docs navigation and Markdown reads.
 * Rejects schemes (`javascript:`), other origins, and non-docs paths.
 */
function docsPath(url: string): string {
  const parsed = new URL(url, window.location.origin);
  if (parsed.origin !== window.location.origin) {
    throw new Error(`only same-origin ${docsRoute} pages are allowed`);
  }
  const path = parsed.pathname.replace(/\/+$/, '') || '/';
  if (path !== docsRoute && !path.startsWith(`${docsRoute}/`)) {
    throw new Error(`only ${docsRoute} pages are allowed`);
  }
  return `${path}${parsed.search}${parsed.hash}`;
}

/** expose the docs to AI agents in the browser */
export function WebMCP() {
  const router = useRouter();

  useEffect(() => {
    const context = document.modelContext;
    if (!context) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const client = fetchClient();

    const tools: ModelContextTool<never>[] = [
      {
        name: 'search_docs',
        description: 'Search the docs, returns matching pages and headings with their URLs',
        inputSchema: {
          type: 'object',
          properties: { query: { type: 'string' } },
          required: ['query'],
        },
        async execute({ query }: { query: string }) {
          return client.search(query);
        },
      },
      {
        name: 'read_page',
        description: `Read a same-origin ${docsRoute} page as Markdown by its path or URL`,
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: `Path or URL under ${docsRoute}, for example ${docsRoute}/orders`,
            },
          },
          required: ['url'],
        },
        async execute({ url }: { url: string }) {
          const path = docsPath(url).replace(/[?#].*$/, '');
          const res = await fetch(`${path}.md`);
          if (!res.ok) throw new Error(`page not found: ${url}`);
          return res.text();
        },
      },
      {
        name: 'open_page',
        description: `Navigate to a same-origin ${docsRoute} page by its path or URL`,
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: `Path or URL under ${docsRoute}, for example ${docsRoute}/orders`,
            },
          },
          required: ['url'],
        },
        async execute({ url }: { url: string }) {
          const path = docsPath(url);
          await router.push(path);
          return `opened ${path}`;
        },
      },
    ];

    for (const tool of tools) {
      context.registerTool(tool, options).catch((error: unknown) => {
        // the cleanup aborts pending registrations, like in Strict Mode
        if (error !== controller.signal.reason) console.error(error);
      });
    }

    return () => controller.abort();
  }, [router]);

  return null;
}
