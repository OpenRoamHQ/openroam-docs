import { source } from '@/lib/source';
import { DocsLayout } from '@/components/ai/layout';
import { Footer } from '@/components/footer';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  // The sidebar tab dropdown already switches Guides / API reference from the page tree.
  // Do not also pass those as `links`, or they collide in the sidebar.
  return (
    <>
      <DocsLayout tree={source.getPageTree()} {...baseOptions()}>
        {children}
      </DocsLayout>
      <Footer />
    </>
  );
}
