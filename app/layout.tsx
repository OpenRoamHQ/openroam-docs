import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { appDescription, appName, siteUrl } from '@/lib/shared';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/familjen-grotesk';
import './global.css';
import { WebMCP } from '@/components/webmcp';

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
    <html lang="en" suppressHydrationWarning>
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
