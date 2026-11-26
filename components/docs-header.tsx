'use client';

import Link from 'next/link';
import { ArrowUpRight, MessageCircleIcon } from 'lucide-react';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { Logo } from '@/components/brand/logo';
import { DocsFullSearchTrigger } from '@/components/search-trigger';
import { useAIChat } from '@/components/ai/search';

/**
 * Desktop top bar, after the Prisma docs: logo and "docs" on the left, a centred search pill,
 * Ask AI, theme switch and a Quickstart pill on the right. Below md the stock Fumadocs
 * mobile header is used instead (search, sidebar drawer).
 */
export function DocsTopBar() {
  const { open, setOpen } = useAIChat();

  return (
    <header
      id="docs-topbar"
      className="sticky top-(--fd-banner-height,0px) z-40 hidden h-17 grid-cols-[1fr_minmax(0,28rem)_1fr] items-center gap-4 border-b bg-fd-background/85 px-5 backdrop-blur-md md:grid"
    >
      <div className="flex items-center gap-3">
        <Link href="/" aria-label="OpenRoam home" className="inline-flex items-center">
          <Logo heightClassName="h-5" />
        </Link>
        <span aria-hidden className="text-fd-muted-foreground/50">
          /
        </span>
        <Link href="/docs" className="font-heading text-[15px] font-medium tracking-tight">
          docs
        </Link>
      </div>

      <DocsFullSearchTrigger className="h-10 w-full rounded-full bg-fd-card px-3" />

      <div className="flex items-center justify-end gap-2">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            <MessageCircleIcon className="size-4" />
            Ask AI
          </button>
        )}
        <ThemeSwitch className="shrink-0 border-fd-border px-1.5" />
        <Link
          href="/docs/quickstart"
          className="inline-flex h-9 items-center gap-1 rounded-full bg-fd-foreground px-4 text-sm font-medium text-fd-background transition-opacity hover:opacity-90"
        >
          Quickstart
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </header>
  );
}
