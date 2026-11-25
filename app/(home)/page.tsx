import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CircleAlert,
  KeyRound,
  Link2,
  Package,
  Radio,
  Rocket,
  ShieldCheck,
  Terminal,
  Webhook,
  type LucideIcon,
} from 'lucide-react';
import { HomeSteps } from '@/components/home-steps';
import { appDescription } from '@/lib/shared';

const startHere = [
  {
    title: 'Authenticate',
    href: '/docs/authentication',
    blurb: 'Send your partner key on every request with X-Partner-Key.',
  },
  {
    title: 'Quickstart in Sandbox',
    href: '/docs/quickstart',
    blurb: 'Search, quote and order an eSIM against the Sandbox host.',
  },
  {
    title: 'First product order',
    href: '/docs/orders',
    blurb: 'How orders, items and fulfillment work once you leave the quickstart.',
  },
  {
    title: 'Webhooks',
    href: '/docs/webhooks',
    blurb: 'Get fulfillment updates without polling every order.',
  },
] as const;

const pickYourPath: {
  title: string;
  href: string;
  blurb: string;
  icon: LucideIcon;
}[] = [
  {
    title: 'Authentication',
    href: '/docs/authentication',
    blurb: 'X-Partner-Key on every call',
    icon: KeyRound,
  },
  {
    title: 'Quickstart',
    href: '/docs/quickstart',
    blurb: 'First order in Sandbox',
    icon: Rocket,
  },
  {
    title: 'Orders',
    href: '/docs/orders',
    blurb: 'Items, price and fulfillment',
    icon: Package,
  },
  {
    title: 'Webhooks',
    href: '/docs/webhooks',
    blurb: 'Signatures, retries, events',
    icon: Webhook,
  },
  {
    title: 'API reference',
    href: '/docs/api-reference',
    blurb: 'Every operation from OpenAPI',
    icon: BookOpen,
  },
  {
    title: 'SDKs',
    href: '/docs/sdks',
    blurb: 'Official Partner API clients',
    icon: Terminal,
  },
  {
    title: 'Environments',
    href: '/docs/environments',
    blurb: 'Sandbox and Production hosts',
    icon: ShieldCheck,
  },
  {
    title: 'MCP',
    href: '/docs/mcp',
    blurb: 'Connect an AI agent',
    icon: Radio,
  },
  {
    title: 'Idempotency',
    href: '/docs/idempotency',
    blurb: 'Safe retries on order writes',
    icon: Link2,
  },
  {
    title: 'Errors',
    href: '/docs/errors',
    blurb: 'Shared error shape and codes',
    icon: CircleAlert,
  },
];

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
    href: '/docs/quickstart',
  },
  {
    label: '02',
    title: 'Quote',
    body: 'Validate inputs and read the current price without buying.',
    href: '/docs/orders',
  },
  {
    label: '03',
    title: 'Order',
    body: 'Buy with an Idempotency-Key, then follow fulfillment.',
    href: '/docs/orders',
  },
] as const;

function PathArrow() {
  return (
    <ArrowRight
      aria-hidden
      className="home-card-arrow size-4 shrink-0 text-[color:var(--brand)]"
      strokeWidth={2}
    />
  );
}

export default function HomePage() {
  return (
    /* Marketing stays dark even if the docs theme toggle is light. */
    <main className="home-surface dark relative flex flex-1 flex-col overflow-hidden">
      <section className="relative isolate flex min-h-[min(88vh,52rem)] flex-col justify-center px-5 pb-24 pt-20 md:px-8">
        <div aria-hidden className="home-aurora pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden className="home-fade pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48" />

        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <p className="home-enter home-enter-1 home-kicker text-sm font-medium tracking-wide">
            Partner API
          </p>
          <h1 className="home-enter home-enter-2 font-heading max-w-2xl text-4xl font-medium tracking-tight text-balance sm:text-5xl md:text-6xl md:leading-[1.05]">
            Search, quote and order, for every product.
          </h1>
          <div className="home-enter home-enter-3 flex max-w-2xl flex-col gap-6">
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

      <section className="px-5 pb-16 md:px-8 md:pb-20">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8 flex flex-col gap-2 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">Start here</h2>
              <p className="home-muted mt-1 text-sm">
                Four paths that get a partner live. Same order as the guides index.
              </p>
            </div>
            <Link href="/docs" className="home-link-quiet">
              Introduction
              <ArrowRight aria-hidden className="size-3.5 opacity-70" strokeWidth={2} />
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {startHere.map((path) => (
              <li key={path.href}>
                <Link href={path.href} className="home-card group">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-heading text-[15px] font-medium tracking-tight">{path.title}</span>
                    <PathArrow />
                  </span>
                  <span className="home-muted text-sm leading-relaxed text-pretty">{path.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-divider px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-12">
          <div className="max-w-xs lg:pt-1">
            <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">Pick your path</h2>
            <p className="home-muted mt-2 text-sm leading-relaxed text-pretty">
              Jump to the guide that matches the job. Auth, Sandbox, orders, webhooks, reference and tools —
              one dense map for partners.
            </p>
          </div>

          <ul className="home-path-grid">
            {pickYourPath.map((dest) => {
              const Icon = dest.icon;
              return (
                <li key={dest.href + dest.title}>
                  <Link href={dest.href} className="home-path-tile group">
                    <span className="home-path-icon" aria-hidden>
                      <Icon className="size-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1 overflow-hidden">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="font-heading min-w-0 flex-1 truncate text-[13px] font-medium tracking-tight">
                          {dest.title}
                        </span>
                        <PathArrow />
                      </span>
                      <span className="home-muted mt-0.5 block text-xs leading-snug text-pretty">
                        {dest.blurb}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="home-divider px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8 flex flex-col gap-2 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">Browse products</h2>
              <p className="home-muted mt-1 text-sm">Product guides after you know the shared order model.</p>
            </div>
            <Link href="/docs" className="home-link-quiet">
              Introduction
              <ArrowRight aria-hidden className="size-3.5 opacity-70" strokeWidth={2} />
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.href}>
                <Link href={product.href} className="home-card group">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-heading text-[15px] font-medium tracking-tight">{product.name}</span>
                    <PathArrow />
                  </span>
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

          <HomeSteps>
            {steps.map((step) => (
              <li key={step.title} className="home-step">
                <Link href={step.href} className="home-card group">
                  <span className="flex items-start justify-between gap-3">
                    <span className="home-kicker font-mono text-[11px] tracking-[0.14em]">{step.label}</span>
                    <PathArrow />
                  </span>
                  <h3 className="font-heading text-[15px] font-medium tracking-tight">{step.title}</h3>
                  <p className="home-muted text-sm leading-relaxed text-pretty">{step.body}</p>
                </Link>
              </li>
            ))}
          </HomeSteps>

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
