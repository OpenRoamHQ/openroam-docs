'use client';
import { DocsLayout as Layout, type DocsLayoutProps } from 'fumadocs-ui/layouts/docs';
import { DocsTopBar } from '@/components/docs-header';
import { SearchTrigger, DocsFullSearchTrigger } from '@/components/search-trigger';
import { AIChat, AIChatPanel, useAIChat } from './search';

export function DocsLayout(props: DocsLayoutProps) {
  return (
    <AIChat>
      <ChatLayout {...props} />
    </AIChat>
  );
}

function ChatLayout(props: DocsLayoutProps) {
  const { open, setOpen } = useAIChat();

  return (
    <>
      {/* Desktop top bar. It sits above the layout, below the announcement banner. */}
      <DocsTopBar />
      <Layout
        {...props}
        // Sidebar dropdown switches Guides / API reference. Never the top tab strip.
        tabMode="auto"
        aiChat={{ open, onOpenChange: setOpen, panel: <AIChatPanel /> }}
        slots={{
          ...props.slots,
          searchTrigger: {
            sm: SearchTrigger,
            full: DocsFullSearchTrigger,
          },
        }}
      />
    </>
  );
}
