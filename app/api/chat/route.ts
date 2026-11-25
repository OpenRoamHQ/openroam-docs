import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  toUIMessageStream,
  type InferToolOutput,
} from 'ai';
import { z } from 'zod';
import { Document, type DocumentData } from 'flexsearch';
import { renderOperationMarkdown } from '@/lib/openapi-markdown';
import { shortDescription, source } from '@/lib/source';
import type { ChatUIMessage, SearchTool } from '../../../components/ai/search';

interface CustomDocument extends DocumentData {
  url: string;
  title: string;
  description: string;
  content: string;
}

const searchServer = createSearchServer();

async function createSearchServer() {
  const search = new Document<CustomDocument>({
    document: {
      id: 'url',
      index: ['title', 'description', 'content'],
      store: true,
    },
  });

  const docs = await chunkedAll(
    source.getPages().map(async (page) => {
      if (page.type === 'openapi') {
        return {
          title: page.data.title ?? page.url,
          description: shortDescription(page.data.description),
          url: page.url,
          content: await renderOperationMarkdown(page.url, page.data),
        } satisfies CustomDocument;
      }

      if (!('getText' in page.data)) return null;

      return {
        title: page.data.title ?? page.url,
        description: typeof page.data.description === 'string' ? page.data.description : '',
        url: page.url,
        content: await page.data.getText('processed'),
      } satisfies CustomDocument;
    }),
  );

  for (const doc of docs) {
    if (doc) search.add(doc);
  }

  return search;
}

async function chunkedAll<O>(promises: Promise<O>[]): Promise<O[]> {
  const SIZE = 50;
  const out: O[] = [];
  for (let i = 0; i < promises.length; i += SIZE) {
    out.push(...(await Promise.all(promises.slice(i, i + SIZE))));
  }
  return out;
}

const systemPrompt = [
  'You are an assistant for the OpenRoam Partner API documentation.',
  'Use the `search` tool to retrieve relevant docs before answering when needed.',
  'A user message may begin with [Client Context], the page they are reading. For questions about "this page", search its title.',
  'The `search` tool returns raw JSON from the docs. Ground answers in those results and cite sources as markdown links using the document `url` field when available.',
  'Only name the documented API hosts: https://api.sandbox.openroam.com and https://api.openroam.com.',
  'If you cannot find the answer in search results, say you do not know and suggest a better search query.',
].join('\n');

export async function POST(req: Request) {
  const reqJson = await req.json();

  const result = streamText({
    // Vercel AI Gateway (default global model routing). Local: set AI_GATEWAY_API_KEY.
    model: process.env.AI_GATEWAY_MODEL ?? 'anthropic/claude-sonnet-5.5',
    stopWhen: stepCountIs(5),
    tools: {
      search: searchTool,
    },
    instructions: systemPrompt,
    messages: await convertToModelMessages<ChatUIMessage>(reqJson.messages ?? [], {
      convertDataPart(part) {
        if (part.type === 'data-client')
          return {
            type: 'text',
            text: `[Client Context: ${JSON.stringify(part.data)}]`,
          };
      },
    }),
    toolChoice: 'auto',
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}

const searchTool = tool({
  description: 'Search the docs content and return raw JSON results.',
  inputSchema: z.object({
    query: z.string(),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, limit }): Promise<InferToolOutput<SearchTool>> {
    const search = await searchServer;
    return await search.searchAsync(query, { limit, merge: true, enrich: true });
  },
}) satisfies SearchTool;
