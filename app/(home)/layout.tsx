import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { Footer } from '@/components/footer';
import { homeOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/'>) {
  // Keep the marketing shell on the dark OpenRoam surface (docs still toggle).
  return (
    <div className="home-surface dark flex min-h-screen flex-col">
      <HomeLayout {...homeOptions()}>{children}</HomeLayout>
      <Footer />
    </div>
  );
}
