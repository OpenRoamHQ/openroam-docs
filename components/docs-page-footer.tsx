'use client';

import { useMemo } from 'react';
import { usePathname } from 'fumadocs-core/framework';
import { Footer, type FooterProps } from 'fumadocs-ui/layouts/docs/page/slots/footer';
import { useFooterItems } from 'fumadocs-ui/utils/use-footer-items';

type FooterItem = NonNullable<NonNullable<FooterProps['items']>['next']>;

function normalizePath(url: string): string {
  if (url.length > 1 && url.endsWith('/')) return url.slice(0, -1);
  return url;
}

function isApiReferenceUrl(url: string): boolean {
  const path = normalizePath(url);
  return path === '/docs/api-reference' || path.startsWith('/docs/api-reference/');
}

/** Title + method (already on the page-tree name) is enough; hide dumped OpenAPI markdown. */
function compactFooterItem(item: FooterItem | undefined): FooterItem | undefined {
  if (!item) return undefined;
  if (!isApiReferenceUrl(item.url)) return item;
  return { name: item.name, url: item.url };
}

/**
 * Next/prev for docs pages. OpenAPI neighbours omit the operation description so the
 * card stays title + method instead of a wall of `{ services }` inline code.
 */
export function DocsPageFooter(props: FooterProps) {
  const footerList = useFooterItems();
  const pathname = usePathname();
  const items = useMemo(() => {
    if (props.items) {
      return {
        previous: compactFooterItem(props.items.previous),
        next: compactFooterItem(props.items.next),
      };
    }

    const idx = footerList.findIndex(
      (item) => normalizePath(item.url) === normalizePath(pathname),
    );
    if (idx === -1) return {};
    return {
      previous: compactFooterItem(footerList[idx - 1]),
      next: compactFooterItem(footerList[idx + 1]),
    };
  }, [footerList, pathname, props.items]);

  return <Footer {...props} items={items} />;
}
