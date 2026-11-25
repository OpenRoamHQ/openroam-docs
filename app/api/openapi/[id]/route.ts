import { openapi } from '@/lib/openapi';

export const revalidate = false;
export const dynamicParams = false;

/** The bundled specification, which API reference pages load once per browser session. */
export async function GET(_req: Request, { params }: RouteContext<'/api/openapi/[id]'>) {
  return Response.json((await openapi.getSchema((await params).id)).bundled, {
    headers: {
      // Spec is build-time static; browsers and CDNs can keep it for a long time.
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800, immutable',
    },
  });
}

export async function generateStaticParams() {
  return Object.keys(await openapi.getSchemas()).map((id) => ({ id }));
}
