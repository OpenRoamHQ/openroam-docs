'use client';
import type { ReactNode } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type InferUITool, type Tool, type UIMessage } from 'ai';
import { type AIChatClientData, AIChatProvider, AIChatSearch } from './chat';

export { AIChatPanel, AIChatTrigger, useAIChat } from './chat';

export type SearchTool = Tool<
  { query: string; limit: number; tag?: 'guides' | 'api-reference' },
  { doc?: { url: string; title: string; content: string } | null }[]
>;

export type ChatUIMessage = UIMessage<
  never,
  { client: AIChatClientData },
  { search: InferUITool<SearchTool> }
>;

export function AIChat({ children }: { children: ReactNode }) {
  const chat = useChat<ChatUIMessage>({
    id: 'search',
    throttle: 40,
    transport: new DefaultChatTransport({
      api: '/api/chat', // chatRoute in lib/shared.ts
    }),
  });

  return (
    <AIChatProvider
      chat={chat}
      renderPart={renderPart}
      description="Ask about the Partner API. Answers cite these docs."
      suggestions={[
        'How do I authenticate?',
        'Sandbox vs Production (Live)',
        'Cancel an order item',
        'Verify a webhook signature',
      ]}
    >
      {children}
    </AIChatProvider>
  );
}

function renderPart(part: ChatUIMessage['parts'][number], live: boolean) {
  if (part.type === 'tool-search') return <AIChatSearch part={part} live={live} />;
}
