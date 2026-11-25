'use client';

import DefaultSearchDialog from 'fumadocs-ui/components/dialog/search-default';
import type { SharedProps } from 'fumadocs-ui/components/dialog/search';
import { searchTags } from '@/lib/search-tags';

/** Static Orama search with Guides / API reference tag filters. */
export default function CustomSearchDialog(props: SharedProps) {
  return (
    <DefaultSearchDialog
      {...props}
      type="static"
      defaultTag="guides"
      tags={searchTags.map((tag) => ({ name: tag.label, value: tag.value }))}
    />
  );
}
