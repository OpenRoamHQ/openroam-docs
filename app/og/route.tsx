import { generateOGImage } from 'fumadocs-ui/og';
import { getOgBrandIcon } from '@/lib/og-brand';
import { appDescription, appName } from '@/lib/shared';

export const revalidate = false;

/** Default share image for the marketing home and bare site URL. */
export async function GET() {
  return generateOGImage({
    title: appName,
    description: appDescription,
    site: appName,
    primaryColor: 'rgba(198, 242, 78, 0.35)',
    primaryTextColor: 'rgb(198, 242, 78)',
    icon: await getOgBrandIcon(),
  });
}
