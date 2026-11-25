import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Package,
  Rocket,
  Terminal,
  Webhook,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { HomeSteps } from '@/components/home-steps';
import { appDescription } from '@/lib/shared';

const paths: {
  title: string;
  href: string;
  blurb: string;
  icon: LucideIcon;
}[] = [
  {
    title: 'Authenticate',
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
];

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
      <section className="relative isolate flex min-h-[min(88vh,52rem)] flex-col justify-center px-5 pb-20 pt-16 md:px-8 md:pb-24">
        <div aria-hidden className="home-aurora pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden className="home-fade pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48" />

        <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
          <div className="home-enter home-enter-1">
            <Logo heightClassName="h-10 sm:h-12" className="home-brand" />
          </div>
          <p className="home-enter home-enter-1 home-kicker text-sm font-medium tracking-wide">
            Partner API
          </p>
          <h1 className="home-enter home-enter-2 font-heading max-w-2xl text-4xl font-medium tracking-tight text-balance sm:text-5xl md:text-[3.25rem] md:leading-[1.08]">
            Search, quote and order, for every product.
          </h1>
          <div className="home-enter home-enter-3 flex max-w-xl flex-col gap-6">
            <p className="home-muted text-base leading-relaxed text-pretty md:text-lg">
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

      <section className="home-divider px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-10 max-w-xl md:mb-12">
            <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">
              Choose a path
            </h2>
            <p className="home-muted mt-2 text-sm leading-relaxed text-pretty">
              Six guides that cover the common jobs. Auth, Sandbox, orders, webhooks, reference and
              SDKs.
            </p>
          </div>

          <ul className="home-path-grid">
            {paths.map((dest) => {
              const Icon = dest.icon;
              return (
                <li key={dest.href}>
                  <Link href={dest.href} className="home-path-tile group">
                    <span className="home-path-icon" aria-hidden>
                      <Icon className="size-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-heading text-[15px] font-medium tracking-tight">
                          {dest.title}
                        </span>
                        <PathArrow />
                      </span>
                      <span className="home-muted mt-1 block text-sm leading-snug text-pretty">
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

      <section className="home-divider px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8 max-w-xl md:mb-10">
            <h2 className="font-heading text-xl font-medium tracking-tight md:text-2xl">
              The same three steps for every product.
            </h2>
            <p className="home-muted mt-2 text-sm">
              Search, quote, then order. One model across the catalogue.
            </p>
          </div>

          <HomeSteps>
            {steps.map((step) => (
              <li key={step.title} className="home-step">
                <Link href={step.href} className="home-card group">
                  <span className="flex items-start justify-between gap-3">
                    <span className="home-kicker font-mono text-[11px] tracking-[0.14em]">
                      {step.label}
                    </span>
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
            <Link href="/docs" className="home-link-quiet">
              All guides
              <ArrowRight aria-hidden className="size-3.5 opacity-70" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
