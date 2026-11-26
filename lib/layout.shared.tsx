import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Logo } from '@/components/brand/logo';

/** Shared chrome (logo). Home also gets Guides / API reference links. */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
      url: '/',
      transparentMode: 'top',
    },
  };
}

/** Top-nav links for the marketing HomeLayout only. The docs sidebar uses layout tabs instead. */
export function homeOptions(): BaseLayoutProps {
  return {
    ...baseOptions(),
    links: [
      { text: 'Guides', url: '/docs', active: 'nested-url' },
      { text: 'API reference', url: '/docs/api-reference', active: 'nested-url' },
    ],
  };
}
