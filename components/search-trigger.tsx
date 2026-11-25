'use client';

import type { ComponentProps } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Search } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { SearchTrigger as StockSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { cn } from '@/lib/cn';

/**
 * Glass header search pill: “Search or ask AI” + keyboard hint.
 * Stock FullSearchTrigger hardcodes the “Search” label, so we mirror it here.
 */
export function SearchOrAskAiTrigger({
  hideIfDisabled,
  className,
  ...props
}: ComponentProps<'button'> & { hideIfDisabled?: boolean }) {
  const { enabled, hotKey, dialogHandle } = useSearchContext();

  if (hideIfDisabled && !enabled) return null;

  return (
    <Dialog.Trigger
      handle={dialogHandle}
      type="button"
      data-search-full=""
      {...props}
      className={cn(
        'inline-flex items-center gap-2 rounded-lg border bg-fd-secondary/50 p-1.5 ps-2 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground',
        className,
      )}
    >
      <Search className="size-4 shrink-0" />
      <span className="truncate">Search or ask AI</span>
      <div className="ms-auto inline-flex gap-0.5">
        {hotKey.map((k, i) => (
          <kbd key={i} className="rounded-md border bg-fd-background px-1.5">
            {k.display}
          </kbd>
        ))}
      </div>
    </Dialog.Trigger>
  );
}

/** Stock icon trigger for the mobile Glass header slot. */
export const SearchTrigger = StockSearchTrigger;
