'use client';
import { useEffect } from 'react';
import { useRouter } from 'fumadocs-core/framework';
import { fetchClient } from 'fumadocs-core/search/client/fetch';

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
        description: 'Read a docs page as Markdown by its URL',
        inputSchema: {
          type: 'object',
          properties: { url: { type: 'string' } },
          required: ['url'],
        },
        async execute({ url }: { url: string }) {
          // search results have the hash of a heading
          const res = await fetch(`${url.replace(/[?#].*$/, '')}.md`);
          if (!res.ok) throw new Error(`page not found: ${url}`);
          return res.text();
        },
      },
      {
        name: 'open_page',
        description: 'Navigate to a docs page by its URL',
        inputSchema: {
          type: 'object',
          properties: { url: { type: 'string' } },
          required: ['url'],
        },
        async execute({ url }: { url: string }) {
          await router.push(url);
          return `opened ${url}`;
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
