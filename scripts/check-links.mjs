#!/usr/bin/env node
// Checks every internal link of the built site, fragments included.
//
//   pnpm build && pnpm start          (in one terminal)
//   pnpm check:links [base-url]       (default http://localhost:3000)
//
// It reads the page list from sitemap.xml, fetches each page and its Markdown copy, and checks that
// every link to this site answers 200 and that every #fragment names an id on the target page.
// The base URL may also be set with OPENROAM_DOCS_CHECK_URL.

const base = (process.argv[2] ?? process.env.OPENROAM_DOCS_CHECK_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

const pages = new Map(); // path -> Promise<{ status, html }>
function fetchPage(pathname) {
  if (!pages.has(pathname)) {
    pages.set(
      pathname,
      fetch(base + pathname, { redirect: 'manual' }).then(async (response) => ({
        status: response.status,
        body: response.headers.get('content-type')?.includes('text/html') ? await response.text() : '',
      })),
    );
  }
  return pages.get(pathname);
}

const sitemap = await fetch(`${base}/sitemap.xml`).then((response) => {
  if (!response.ok) throw new Error(`${base}/sitemap.xml answered ${response.status}. Is the site running?`);
  return response.text();
});
const sources = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
// The Markdown copies hold the same links in Markdown form.
const markdownSources = sources.filter((p) => p.startsWith('/docs')).map((p) => `${p}.md`);

const links = []; // { from, href }
for (const from of sources) {
  const { status, body } = await fetchPage(from);
  if (status !== 200) {
    links.push({ from: 'sitemap.xml', href: from });
    continue;
  }
  for (const match of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) links.push({ from, href: match[1] });
}
for (const from of [...markdownSources, '/llms.txt']) {
  const response = await fetch(base + from);
  if (!response.ok) {
    links.push({ from: 'markdown copy', href: from });
    continue;
  }
  const text = await response.text();
  for (const match of text.matchAll(/\]\((\/[^)\s]*)\)/g)) links.push({ from, href: match[1] });
}

const broken = [];
const checked = new Set();
for (const { from, href } of links) {
  let url;
  try {
    url = new URL(href.replaceAll('&amp;', '&'), base + from);
  } catch {
    broken.push(`${from} -> ${href} (not a URL)`);
    continue;
  }
  if (url.origin !== new URL(base).origin) continue;
  const key = `${from} ${url.pathname}${url.hash}`;
  if (checked.has(key)) continue;
  checked.add(key);

  const { status, body } = await fetchPage(url.pathname);
  if (status !== 200) {
    broken.push(`${from} -> ${url.pathname} (${status})`);
    continue;
  }
  const fragment = decodeURIComponent(url.hash.slice(1));
  if (fragment && body && !body.includes(`id="${fragment}"`)) {
    broken.push(`${from} -> ${url.pathname}#${fragment} (no such id)`);
  }
}

if (broken.length > 0) {
  console.error(broken.join('\n'));
  console.error(`\n${broken.length} broken link(s).`);
  process.exit(1);
}
console.log(`check:links passed: ${sources.length} pages, ${checked.size} links checked.`);
