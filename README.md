<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lockup-color-on-dark.svg" />
    <img alt="OpenRoam" src="public/brand/lockup-ink.svg" width="240" />
  </picture>
</p>

# openroam-docs

The OpenRoam Partner API documentation site, planned for docs.openroam.com. It is built with
[Fumadocs](https://fumadocs.dev) on Next.js: hand-written guides in MDX, and an API reference generated
from the published OpenAPI specification.

The repository is private and nothing deploys it yet.

### CDN note (`Vary: Accept`)

`proxy.ts` sets `Vary: Accept` on Markdown negotiation rewrites. Next.js App Router can drop `Vary`
on HTML page responses, so when the site is deployed, set `Vary: Accept` at the CDN for `/docs/*`
so HTML and Markdown preferences do not share one cache key.

## Local development

Requirements: Node 22.22 or later (`.nvmrc`) and pnpm 10 (`corepack enable` picks the version in `package.json`).

```bash
pnpm install
pnpm dev                # http://localhost:3000, with hot reload
pnpm build && pnpm start  # the production build, as it would be served
```

| Command | What it does |
|---|---|
| `pnpm typecheck` | Generates the Next.js route types, then runs `tsc --noEmit` |
| `pnpm lint` | ESLint (Next.js core web vitals, TypeScript and a few house rules) |
| `pnpm build` | Production build; every guide and API page is prerendered |
| `pnpm check:words` | Fails on generic words that hint at who OpenRoam buys from (see below) |
| `pnpm check:links [base-url]` | Crawls a running site (default `http://localhost:3000`) and checks every internal link and `#fragment` |
| `pnpm sync:spec <path-or-url>` | Replaces `openapi/openapi.json` with the published specification |

Set `OPENROAM_DOCS_URL` to change the absolute site URL used in the sitemap, canonical links and Open
Graph images. It defaults to `https://docs.openroam.com`.

## The API specification

`openapi/openapi.json` is a byte-for-byte copy of `spec/openapi.json` on the `main` branch of
`OpenRoamHQ/openroam-sdks`, which the backend publishes. The API reference pages, their code samples,
the Markdown copies and `/openapi.json` are all generated from it.

**Never edit it by hand.** Change the backend, let it publish, then refresh the copy:

```bash
# from a local clone of openroam-sdks
git -C ../openroam-sdks fetch origin
git -C ../openroam-sdks show origin/main:spec/openapi.json | pnpm sync:spec -

# or from a file or a URL
pnpm sync:spec ../openroam-sdks/spec/openapi.json
pnpm sync:spec https://example.com/openapi.json
```

The script refuses anything that is not an OpenAPI 3 document with paths, and prints the number of
operations it wrote. Rebuild afterwards: new tags need a `meta.json` title in
`content/docs/api-reference/<tag>/` to read well in the sidebar.

The site shows the Sandbox and Production servers in the reference without changing the file: they are
set in memory in `lib/openapi.ts`. The interactive playground is off, so the site never sends requests
to the API and no keys belong in this repository.

## How the content is organised

```text
content/docs/
  (guides)/            the "Guides" tab; the folder name in brackets is not part of the URL
    meta.json          sidebar order and section headings
    index.mdx          /docs, the introduction
    quickstart.mdx     authentication, environments, orders, idempotency, errors, webhooks, ...
    products/          one guide per product: eSIMs, airtime, utility, gift cards, hotels, flights
  api-reference/       the "API reference" tab
    meta.json          sections: Shared, Products, Events
    index.mdx          /docs/api-reference
    <tag>/meta.json    the sidebar title of each tag; the pages come from the specification
```

- API pages are one per operation, at `/docs/api-reference/<tag>/<operation>`, and one per webhook
  event at `/docs/api-reference/webhooks/<event>`. The naming lives in `lib/openapi-names.ts`.
- Every page has a Markdown copy at the same URL plus `.md`, also served when a client sends
  `Accept: text/markdown`. `/llms.txt` lists the pages and `/llms-full.txt` holds them all.
- `/sitemap.xml`, `/robots.txt` and an Open Graph image per page are generated.

### AI (Fumadocs)

| Feature | What it does |
|---|---|
| llms.txt / `.md` / Accept negotiation | Docs as Markdown for agents; page actions copy Markdown or open in AI apps |
| Ask AI | In-docs chat at `/api/chat` (Glass layout). Uses Vercel AI Gateway; set `AI_GATEWAY_API_KEY` in `.env.local` (see `.env.example`) |
| MCP | Streamable HTTP MCP at `/api/mcp` (`list_pages`, `get_page`, `search`) for editors and agents |
| WebMCP | Browser tools (`search_docs`, `read_page`, `open_page`); Chrome flag `#enable-webmcp-testing` |

This is separate from the Partner API MCP product documented under [MCP server](/docs/mcp).

| Path | Responsibility |
|---|---|
| `lib/source.ts` | Content loader: MDX pages, generated API pages, the llms output |
| `lib/search.ts` | Shared Orama search index (tags: Guides / API reference) for `/api/search`, Ask AI and MCP |
| `lib/openapi.ts` | Reads the specification and sets the servers shown |
| `lib/openapi-markdown.ts` | Markdown copies of API pages for `.md` and the llms files |
| `lib/spec-meta.ts` | Spec last-modified time for API page "last updated" |
| `content/includes/` | Shared MDX fragments (`<include cwd>`) for hosts, auth and Sandbox scenarios |
| `components/api-page.tsx` | The API page renderer (code samples on, playground off) |
| `components/search.tsx` | Static search dialog with tag filters |
| `components/ai/` | Ask AI chat UI and Glass layout wrapper |
| `components/webmcp.tsx` | WebMCP tools for browser agents |
| `app/api/chat` | Ask AI route (AI Gateway + shared docs search tool) |
| `app/api/mcp` | Docs MCP server |
| `app/api/search` | Prerendered static search indexes |
| `app/theme.css` | OpenRoam colour tokens, light and dark |
| `lib/shared.ts` | Site name, URL, environments, routes |

## Theme

`app/theme.css` holds the OpenRoam colours as shadcn variables, which Fumadocs reads through its shadcn
preset. The values are copied from the `@openroam/tokens` package in `openroam-ui`
(`packages/tokens/src/source.ts`): the ink, paper and lime palette, lime as the accent in dark mode and
ink as the primary in light mode. Change them there first, then copy them here. Fonts are DM Sans
(primary) and Inter (secondary) via `next/font/google`, with Familjen Grotesk (headings) and Geist
Mono (code) through Fontsource.

The site defaults to dark mode. Docs use the Fumadocs Glass layout. Brand lockups, symbols and hero
gradients live in `public/brand/` (sourced from the OpenRoam media pack).

## Words partners must not see

Partner-facing text never names or hints at who OpenRoam buys from or pays through. `pnpm check:words`
covers the generic words (provider, supplier, upstream, processor) in the content, the specification
and, after a build, the rendered pages. The list of company names is private and is not kept in this
repository; it will run in CI from a secret.
