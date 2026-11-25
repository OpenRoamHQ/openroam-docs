import { source } from '@/lib/source';
import { DocsLayout } from '@/components/ai/layout';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  // Glass already renders Guides / API reference as layout tabs from the page tree.
  // Do not also pass those as `links`, or they collide in the sidebar.
  return (
    <DocsLayout tree={source.getPageTree()} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
