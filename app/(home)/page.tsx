import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { appDescription } from '@/lib/shared';

const products = [
  { name: 'eSIMs', href: '/docs/products/esims', blurb: 'Data plans for a country, a region or the world' },
  { name: 'Airtime', href: '/docs/products/airtime', blurb: 'Mobile credit sent to a phone number' },
  { name: 'Utility', href: '/docs/products/utility', blurb: 'Prepaid bills, such as electricity' },
  { name: 'Gift cards', href: '/docs/products/gift-cards', blurb: 'Digital codes, optionally sent as a gift' },
  { name: 'Hotels', href: '/docs/products/hotels', blurb: 'Confirmed hotel bookings' },
  { name: 'Flights', href: '/docs/products/flights', blurb: 'Ticketed flight bookings' },
] as const;

const steps = [
  {
    label: '01',
    title: 'Search',
    body: 'Find items and offers. Order with an offer publicId.',
  },
  {
    label: '02',
    title: 'Quote',
    body: 'Validate inputs and read the current price without buying.',
  },
  {
    label: '03',
    title: 'Order',
    body: 'Buy with an Idempotency-Key, then follow fulfillment.',
  },
] as const;

export default function HomePage() {
  return (
    /* Marketing stays dark even if the docs theme toggle is light. */
    <main className="home-surface dark relative flex flex-1 flex-col overflow-hidden">
      <section className="relative isolate flex min-h-[min(88vh,52rem)] flex-col justify-center px-5 pb-24 pt-20 md:px-8">
        <div aria-hidden className="home-aurora pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden className="home-fade pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48" />

        <div className="home-fade-up mx-auto flex w-full max-w-5xl flex-col gap-12">
          <Logo heightClassName="h-7 md:h-8" />

          <div className="flex max-w-2xl flex-col gap-6">
            <p className="home-kicker text-sm font-medium tracking-wide">Partner API</p>
            <h1 className="font-heading text-4xl font-medium tracking-tight text-balance sm:text-5xl md:text-6xl md:leading-[1.05]">
              Search, quote and order, for every product.
            </h1>
            <p className="home-muted max-w-lg text-base leading-relaxed text-pretty md:text-lg">
              {appDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/docs/quickstart" className="home-btn-primary">
                Quickstart
              </Link>
              <Link href="/docs/api-reference" className="home-btn-secondary">
                API reference
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 md:px-8 md:pb-28">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8 flex flex-col gap-2 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">Popular</h2>
              <p className="home-muted mt-1 text-sm">Start here, then pick a product guide.</p>
            </div>
            <Link href="/docs" className="home-muted text-sm transition-colors hover:text-foreground">
              Introduction →
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.href}>
                <Link href={product.href} className="home-card group">
                  <span className="font-heading text-[15px] font-medium tracking-tight">{product.name}</span>
                  <span className="home-muted text-sm leading-relaxed text-pretty">{product.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-divider px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8 max-w-xl md:mb-10">
            <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">
              The same three steps for every product.
            </h2>
            <p className="home-muted mt-2 text-sm">Search, quote, then order. One model across the catalogue.</p>
          </div>

          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((step) => (
              <li key={step.title} className="home-card">
                <span className="home-kicker font-mono text-[11px] tracking-[0.14em]">{step.label}</span>
                <h3 className="font-heading text-[15px] font-medium tracking-tight">{step.title}</h3>
                <p className="home-muted text-sm leading-relaxed text-pretty">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link href="/docs/quickstart" className="home-btn-primary">
              Start in Sandbox
            </Link>
            <Link href="/docs/sdks" className="home-link-quiet">
              SDKs
            </Link>
            <Link href="/docs/mcp" className="home-link-quiet">
              MCP
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
