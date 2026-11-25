import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { DM_Sans, Inter } from 'next/font/google';
import { appDescription, appName, siteUrl } from '@/lib/shared';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/familjen-grotesk';
import './global.css';
import { WebMCP } from '@/components/webmcp';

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
    icon: [{ url: '/brand/symbol-lime.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/brand/app-icon-lime.svg' }],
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
        <RootProvider
          theme={{
            defaultTheme: 'dark',
            enableSystem: false,
          }}
        >
          {children}
          <WebMCP />
        </RootProvider>
      </body>
    </html>
  );
}
