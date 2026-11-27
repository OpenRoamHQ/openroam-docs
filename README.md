<p align="center">
  <img alt="OpenRoam" src="public/brand/readme-lockup-light.svg#gh-light-mode-only" width="280" />
  <img alt="OpenRoam" src="public/brand/readme-lockup-dark.svg#gh-dark-mode-only" width="280" />
</p>

# OpenRoam Docs

Partner documentation for the OpenRoam Partner API — planned for
[docs.openroam.com](https://docs.openroam.com).

Partners use this site to learn how to search, quote and order eSIMs, airtime, utility, gift cards,
hotels and flights. Contributors use this repository to keep those guides and the API reference
accurate.

Built with [Fumadocs](https://fumadocs.dev) on Next.js: MDX guides plus an API reference generated
from the published OpenAPI specification. The repository is private; production deploy is not live
yet.

### CDN note (`Vary: Accept`)

`proxy.ts` sets `Vary: Accept` on Markdown negotiation rewrites. Next.js App Router can drop `Vary`
on HTML page responses, so when the site is deployed, set `Vary: Accept` at the CDN for `/docs/*`
so HTML and Markdown preferences do not share one cache key.

## Local run

Requirements: Node 22.22 or later (`.nvmrc`) and pnpm 10 (`corepack enable` picks the version in
`package.json`).

```bash
pnpm install
pnpm dev                  # http://localhost:3000, hot reload
pnpm build && pnpm start  # production build, as it would be served
```

Optional env (see `.env.example`):

| Variable | Purpose |
|---|---|
| `OPENROAM_DOCS_URL` | Absolute site URL for sitemap, canonical links and Open Graph (default `https://docs.openroam.com`) |
| `AI_GATEWAY_API_KEY` | Local Ask AI only (Vercel AI Gateway). Never commit a real key. |

## Checks

```bash
pnpm typecheck && pnpm lint && pnpm build && pnpm check:words
pnpm start &   # then, in another terminal:
pnpm check:links
```

| Command | What it does |
|---|---|
| `pnpm typecheck` | Next.js route types, then `tsc --noEmit` |
| `pnpm lint` | ESLint (Next.js, TypeScript and house rules) |
| `pnpm build` | Production build; every guide and API page is prerendered |
| `pnpm check:words` | Fails on words that hint at who OpenRoam buys from (see below) |
| `pnpm check:links [base-url]` | Crawls a running site (default `http://localhost:3000`) for broken internal links and `#fragment`s |
| `pnpm sync:spec <path-or-url>` | Replaces `openapi/openapi.json` with the published specification |

Agent rules that mirror these checks live in `AGENTS.md`.

## Spec sync

`openapi/openapi.json` is a byte-for-byte copy of `spec/openapi.source.json` on the `main` branch of
`OpenRoamHQ/openroam-sdks`: the specification as the backend publishes it. The API reference, code
samples, Markdown copies and `/openapi.json` all come from it.

Do not copy `spec/openapi.json` from that repository. It is the generator input, and a one-line package
description replaces its API overview.

**Never edit `openapi/openapi.json` by hand.** Change the backend, let it publish, then refresh:

```bash
# from a local clone of openroam-sdks
git -C ../openroam-sdks fetch origin
git -C ../openroam-sdks show origin/main:spec/openapi.source.json | pnpm sync:spec -

# or from a file or a URL
pnpm sync:spec ../openroam-sdks/spec/openapi.source.json
pnpm sync:spec https://example.com/openapi.json
```

The script refuses anything that is not an OpenAPI 3 document with paths, and prints how many
operations it wrote. Rebuild afterwards: new tags need a `meta.json` title in
`content/docs/api-reference/<tag>/` for a clear sidebar label.

Sandbox and Production (Live) hosts shown in the reference are set in memory in `lib/openapi.ts` —
the file on disk is not rewritten. The interactive playground stays **off**, so the site never sends
requests to the API and no keys belong in this repository.

Partners only see Sandbox (`https://api.sandbox.openroam.com`) and Production / Live
(`https://api.openroam.com`).

## Theme and fonts

`app/theme.css` holds the OpenRoam colours as shadcn variables (ink, paper, lime). Values are copied
from `@openroam/tokens` in `openroam-ui` (`packages/tokens/src/source.ts`): lime is the accent in
dark mode; ink is the primary in light mode. Change them there first, then copy them here.

| Role | Font | Loaded with |
|---|---|---|
| Body | Inter | `next/font/google` |
| Headings | Sora | `next/font/google` |
| Code | Geist Mono | Fontsource |

The site defaults to dark mode and uses the classic Fumadocs docs layout. Brand assets live in
`public/brand/` (site lockups, symbols, app icons, hero gradients, plus the plated README lockups
above). Do not recolour or stretch the marks.

## Structure

```text
content/docs/
  (guides)/            Guides tab; brackets keep the folder out of the URL
    meta.json          sidebar order and section headings
    index.mdx          /docs
    quickstart.mdx     get started
    products/          eSIMs, airtime, utility, gift cards, hotels, flights
  api-reference/       API reference tab
    meta.json          Shared, Products, Events
    index.mdx          /docs/api-reference
    <tag>/meta.json    sidebar title per tag; pages come from the specification
```

- One API page per operation at `/docs/api-reference/<tag>/<operation>`, and one per webhook event at
  `/docs/api-reference/webhooks/<event>` (naming in `lib/openapi-names.ts`).
- Every page has a Markdown copy at the same URL plus `.md`, also served when a client sends
  `Accept: text/markdown`. `/llms.txt` lists the pages; `/llms-full.txt` holds them all.
- `/sitemap.xml`, `/robots.txt` and an Open Graph image per page are generated.

### AI (Fumadocs)

These belong to the docs site. They are separate from the Partner API MCP product under
[MCP server](content/docs/(guides)/mcp.mdx).

| Feature | What it does |
|---|---|
| llms.txt / `.md` / Accept negotiation | Docs as Markdown for agents; page actions copy Markdown or open in AI apps |
| Ask AI | In-docs chat at `/api/chat` (classic Fumadocs layout). Uses Vercel AI Gateway; set `AI_GATEWAY_API_KEY` in `.env.local` |
| MCP | Streamable HTTP MCP at `/api/mcp` (`list_pages`, `get_page`, `search`) |
| WebMCP | Browser tools (`search_docs`, `read_page`, `open_page`); Chrome flag `#enable-webmcp-testing` |

### Key paths

| Path | Responsibility |
|---|---|
| `lib/source.ts` | Content loader: MDX, generated API pages, llms output |
| `lib/search.ts` | Shared Orama index for `/api/search`, Ask AI and MCP |
| `lib/openapi.ts` | Reads the specification; sets Sandbox and Production servers |
| `lib/openapi-markdown.ts` | Markdown copies of API pages |
| `lib/spec-meta.ts` | Spec last-modified for API page "last updated" |
| `lib/shared.ts` | Site name, URL, environments, routes |
| `content/includes/` | Shared MDX fragments (hosts, auth, Sandbox scenarios) |
| `components/api-page.tsx` | API page renderer (samples on, playground off) |
| `components/brand/logo.tsx` | Theme-aware site lockup and symbol |
| `components/ai/` | Ask AI chat UI and docs layout wrapper |
| `app/api/chat` | Ask AI route |
| `app/api/mcp` | Docs MCP server |
| `app/api/search` | Prerendered static search indexes |
| `app/theme.css` | OpenRoam colour tokens |

## Partner-facing rules

Keep every public page, example and file name to the partner contract:

- **No buying-from hints.** Never name or hint at who OpenRoam buys from or pays through. Avoid the
  words provider, supplier, upstream, vendor, wholesale, processor and third party. Describe what
  OpenRoam does instead. Run `pnpm check:words` after content changes; a private name list also runs
  in CI.
- **Public contract only.** No internal ids, costs, margins, routing, admin features, database or
  infrastructure details, and no internal hostnames beyond the documented API hosts.
- **No secrets.** Use placeholders such as `$OPENROAM_API_KEY`. Never commit real keys, webhook
  secrets or customer data.
- **Playground off.** Do not turn it on or point it at Production.
- **Never hand-edit the OpenAPI file.** Use `pnpm sync:spec` (above).
- **MDX is code.** A bare `{` or `<` in prose breaks the build; use a code span or escape it.

Full agent instructions: `AGENTS.md`. Guide voice: `.agents/skills/documentation-writer/SKILL.md`
and `OPENROAM.md`.
