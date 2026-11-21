import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // This folder is the workspace root, even when a lockfile sits in a parent folder.
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  // Code samples and the specification route read openapi/openapi.json at build time.
  outputFileTracingIncludes: { '/*': ['./openapi/openapi.json'] },
  async rewrites() {
    return [
      {
        source: '/docs/:path*.md',
        destination: '/llms.mdx/docs/:path*.md',
      },
      {
        source: '/docs/:path*.txt',
        destination: '/llms.mdx/docs/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
