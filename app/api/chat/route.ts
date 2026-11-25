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

const MAX_MESSAGES = 24;
const MAX_OUTPUT_TOKENS = 2048;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
/** Cap distinct caller keys so a spoof flood cannot grow the map without bound. */
const RATE_BUCKET_MAX_KEYS = 4_096;
const ALLOWED_ROLES = new Set(['user', 'assistant']);

/** Per-isolate sliding window. Bounds concurrent abuse on a single instance. */
const rateBuckets = new Map<string, number[]>();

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

/**
 * Prefer platform-set headers. On Vercel, `x-vercel-forwarded-for` and
 * `x-real-ip` are written from the TCP peer and are not client-spoofable.
 * Fall back to the rightmost `x-forwarded-for` hop (appended by a trusted
 * proxy); never the leftmost entry, which a client can forge.
 */
function callerKey(req: Request): string {
  const vercel = req.headers.get('x-vercel-forwarded-for')?.trim();
  if (vercel) {
    const first = vercel.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const hops = forwarded
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    const last = hops.at(-1);
    if (last) return last;
  }

  return 'anonymous';
}

function pruneRateBuckets(now: number) {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  for (const [key, stamps] of rateBuckets) {
    const recent = stamps.filter((t) => t > cutoff);
    if (recent.length === 0) rateBuckets.delete(key);
    else if (recent.length !== stamps.length) rateBuckets.set(key, recent);
  }

  while (rateBuckets.size > RATE_BUCKET_MAX_KEYS) {
    const oldest = rateBuckets.keys().next().value;
    if (oldest === undefined) break;
    rateBuckets.delete(oldest);
  }
}

function takeRateSlot(key: string, now = Date.now()): boolean {
  pruneRateBuckets(now);
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (rateBuckets.get(key) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return true;
}

function isMessagePart(part: unknown): boolean {
  return (
    typeof part === 'object' &&
    part !== null &&
    'type' in part &&
    typeof (part as { type: unknown }).type === 'string'
  );
}

function boundMessages(messages: unknown): ChatUIMessage[] {
  if (!Array.isArray(messages)) return [];
  const valid = messages.filter((m): m is ChatUIMessage => {
    if (typeof m !== 'object' || m === null) return false;
    const role = (m as { role?: unknown }).role;
    if (typeof role !== 'string' || !ALLOWED_ROLES.has(role)) return false;
    const parts = (m as { parts?: unknown }).parts;
    if (!Array.isArray(parts) || !parts.every(isMessagePart)) return false;
    return true;
  });
  return valid.slice(-MAX_MESSAGES);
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
  if (!takeRateSlot(callerKey(req))) {
    return Response.json(
      { error: 'Too many Ask AI requests. Try again in a minute.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }

  const reqJson = (await req.json()) as { messages?: unknown };
  const messages = boundMessages(reqJson.messages);

  const result = streamText({
    // Vercel AI Gateway (default global model routing). Local: set AI_GATEWAY_API_KEY.
    model: process.env.AI_GATEWAY_MODEL ?? 'anthropic/claude-sonnet-5.5',
    stopWhen: stepCountIs(5),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    abortSignal: req.signal,
    tools: {
      search: searchTool,
    },
    instructions: systemPrompt,
    messages: await convertToModelMessages<ChatUIMessage>(messages, {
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
