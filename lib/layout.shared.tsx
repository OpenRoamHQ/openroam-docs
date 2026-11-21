import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName } from './shared';

function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-heading font-semibold">
      <span aria-hidden className="size-3 rounded-full bg-brand ring-1 ring-foreground/20" />
      {appName}
    </span>
  );
}

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
      url: '/docs',
    },
    links: [
      { text: 'Guides', url: '/docs', active: 'nested-url' },
      { text: 'API reference', url: '/docs/api-reference', active: 'nested-url' },
    ],
  };
}
