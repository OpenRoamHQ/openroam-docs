import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { appName } from '@/lib/shared';

const columns = [
  {
    title: 'Get started',
    links: [
      { label: 'Introduction', href: '/docs' },
      { label: 'Quickstart', href: '/docs/quickstart' },
      { label: 'Authentication', href: '/docs/authentication' },
      { label: 'Environments', href: '/docs/environments' },
    ],
  },
  {
    title: 'Products',
    links: [
      { label: 'eSIMs', href: '/docs/products/esims' },
      { label: 'Airtime', href: '/docs/products/airtime' },
      { label: 'Utility', href: '/docs/products/utility' },
      { label: 'Gift cards', href: '/docs/products/gift-cards' },
      { label: 'Hotels', href: '/docs/products/hotels' },
      { label: 'Flights', href: '/docs/products/flights' },
    ],
  },
  {
    title: 'Build',
    links: [
      { label: 'API reference', href: '/docs/api-reference' },
      { label: 'Webhooks', href: '/docs/webhooks' },
      { label: 'SDKs', href: '/docs/sdks' },
      { label: 'MCP', href: '/docs/mcp' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Changelog', href: '/docs/changelog' },
      { label: 'Errors', href: '/docs/errors' },
      { label: 'OpenAPI spec', href: '/openapi.json' },
      { label: 'llms.txt', href: '/llms.txt' },
    ],
  },
] as const;

/** Site footer, shared by the docs and the landing page. Colours come from the theme tokens. */
export function Footer() {
  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="flex flex-col gap-4">
            <Logo heightClassName="h-5" />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              One API to search, quote and order eSIMs, airtime, bills, gift cards, hotels and flights.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <h2 className="font-heading text-xs font-medium tracking-wide text-muted-foreground">
                {column.title}
              </h2>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OpenRoam. All rights reserved.</p>
          <p>{appName}</p>
        </div>
      </div>
    </footer>
  );
}
