import { shortDescription, source } from '@/lib/source';
import { getSpecLastModified } from '@/lib/spec-meta';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { DocsPageFooter } from '@/components/docs-page-footer';
import { getMDXComponents } from '@/components/mdx';
import { OpenAPIPage } from '@/components/api-page';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getPageImageUrl } from '@/lib/shared';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const markdownUrl = `${page.url}.md`;
  // Copy the page as Markdown, or open it in an AI app. The repository is private, so there is
  // no "edit on GitHub" link.
  const pageActions = (
    <div className="flex flex-row flex-wrap items-center gap-2">
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      <ViewOptionsPopover markdownUrl={markdownUrl} />
    </div>
  );

  if (page.type === 'openapi') {
    const specUpdated = getSpecLastModified();
    // No right rail here: the reference needs the full width for its own request and response
    // column, so the page actions sit under the title.
    return (
      <DocsPage full slots={{ footer: DocsPageFooter }}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription className="mb-0">{shortDescription(page.data.description)}</DocsDescription>
        <div className="border-b pb-6">{pageActions}</div>
        <DocsBody>
          <OpenAPIPage {...page.data.getOpenAPIPageProps()} />
        </DocsBody>
        <PageLastUpdate date={specUpdated} />
      </DocsPage>
    );
  }

  const MDX = page.data.body;
  const lastModified = page.data.lastModified;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      tableOfContent={{ header: <div className="mb-6">{pageActions}</div> }}
      slots={{ footer: DocsPageFooter }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      {lastModified ? <PageLastUpdate date={lastModified} /> : null}
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.type === 'openapi' ? shortDescription(page.data.description) : page.data.description,
    alternates: {
      canonical: page.url,
      types: { 'text/markdown': `${page.url}.md` },
    },
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
