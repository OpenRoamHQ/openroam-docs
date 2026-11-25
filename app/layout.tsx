import type { Metadata } from 'next';
import Link from 'next/link';
import { DM_Sans, Inter } from 'next/font/google';
import { Banner } from 'fumadocs-ui/components/banner';
import { DocsRoot } from '@/components/docs-root';
import { WebMCP } from '@/components/webmcp';
import { appDescription, appName, siteUrl } from '@/lib/shared';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/familjen-grotesk';
import './global.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: appName, template: `%s | ${appName}` },
  description: appDescription,
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/brand/symbol-lime.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/brand/app-icon-lime.svg', type: 'image/svg+xml' },
    ],
  },
  openGraph: {
    title: appName,
    description: appDescription,
    images: [{ url: '/og' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: appName,
    description: appDescription,
    images: ['/og'],
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <DocsRoot>
          <Banner
            id="cancellation-api-2026-11"
            variant="rainbow"
            rainbowColors={[
              'rgba(198, 242, 78, 0.45)',
              'rgba(198, 242, 78, 0.45)',
              'transparent',
              'rgba(26, 29, 7, 0.35)',
              'transparent',
              'rgba(198, 242, 78, 0.45)',
              'transparent',
            ]}
          >
            Cancellation API changed — see the{' '}
            <Link href="/docs/changelog" className="underline underline-offset-2">
              Changelog
            </Link>
            .
          </Banner>
          {children}
          <WebMCP />
        </DocsRoot>
      </body>
    </html>
  );
}
