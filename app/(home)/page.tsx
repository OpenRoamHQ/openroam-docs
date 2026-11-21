import Link from 'next/link';
import { appDescription } from '@/lib/shared';

const products = [
  { name: 'eSIMs', href: '/docs/products/esims' },
  { name: 'Airtime', href: '/docs/products/airtime' },
  { name: 'Utility', href: '/docs/products/utility' },
  { name: 'Gift cards', href: '/docs/products/gift-cards' },
  { name: 'Hotels', href: '/docs/products/hotels' },
  { name: 'Flights', href: '/docs/products/flights' },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-4 py-16">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-fd-muted-foreground">OpenRoam Partner API</p>
        <h1 className="font-heading text-4xl font-semibold tracking-tight md:text-5xl">
          Search, quote and order, for every product.
        </h1>
        <p className="max-w-2xl text-lg text-fd-muted-foreground">{appDescription}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/docs/quickstart"
            className="rounded-lg bg-brand px-4 py-2 font-medium text-brand-foreground transition-opacity hover:opacity-90"
          >
            Quickstart
          </Link>
          <Link
            href="/docs/api-reference"
            className="rounded-lg border bg-fd-card px-4 py-2 font-medium transition-colors hover:bg-fd-accent"
          >
            API reference
          </Link>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {products.map((product) => (
          <li key={product.href}>
            <Link
              href={product.href}
              className="block rounded-lg border bg-fd-card px-4 py-3 font-medium transition-colors hover:bg-fd-accent"
            >
              {product.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
