import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Lime symbol as a data URL for `fumadocs-ui/og` (Satori prefers PNG over SVG). */
export async function getOgBrandIcon() {
  const bytes = await readFile(join(process.cwd(), 'public/brand/symbol-lime-og.png'));
  const src = `data:image/png;base64,${bytes.toString('base64')}`;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse / Satori needs a plain img
    <img src={src} width={56} height={56} alt="" />
  );
}
