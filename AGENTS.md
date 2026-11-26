# OpenRoam Docs agent instructions

This repository is the OpenRoam Partner API documentation site. Read `README.md` for the layout,
commands and how the specification is refreshed.

## Rules

- **No provider words.** Pages, examples, code samples and file names never name or hint at who
  OpenRoam buys from or pays through: no company names, and none of the words provider, supplier,
  upstream, vendor, wholesale, processor or third party. Describe what OpenRoam does instead. Run
  `pnpm check:words` after any content change; a private list of names also runs in CI.
- **Partner view only.** Document the public contract: no internal ids, costs, margins, routing,
  admin features, database or infrastructure details, and no internal hostnames beyond the documented
  API hosts.
- **Never edit `openapi/openapi.json`.** Refresh it with `pnpm sync:spec` (see `README.md`). If the
  reference is wrong, the fix belongs in the backend that publishes the specification.
- **No secrets.** No API keys, webhook secrets or real customer data, even in examples. Use placeholders
  such as `$OPENROAM_API_KEY`.
- **Keep the playground off,** and never point it at Production.
- **Fumadocs AI:** Ask AI (`/api/chat` via Vercel AI Gateway), docs MCP (`/api/mcp`), WebMCP, and llms.txt / `.md` routes are part of this site. Do not confuse them with the Partner API `@openroam/mcp` product. No real API keys or secrets in examples; use `AI_GATEWAY_API_KEY` only in local env.
- **MDX is code.** A bare `{` or `<` in prose breaks the build; use code spans or escape it. Run
  `pnpm build` after editing pages.
- **Read before you edit.** Open a file with your editor's read tool before changing it.
- Write in English, in short, plain sentences.

## Checks

```bash
pnpm typecheck && pnpm lint && pnpm build && pnpm check:words
pnpm start &   # then, in another terminal:
pnpm check:links
```

## Fumadocs

This site is built with [Fumadocs](https://fumadocs.dev) on Next.js. The APIs and conventions of
Fumadocs may differ from your training data, so check its docs for the task at hand:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Changing the theme and colors: https://fumadocs.dev/docs/ui/theme.md
- OpenAPI pages: https://fumadocs.dev/docs/next/integrations/openapi.md
- Upgrading Fumadocs: https://fumadocs.dev/docs/next/upgrade.md
- Other tasks: https://fumadocs.dev/llms.txt lists every docs page.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Learned User Preferences

- Prefer a dark-first docs UI; the visual reference is the Prisma docs (full-width top bar, floating sidebar card, Sora headings, bordered code cards) with the OpenRoam lime as the accent.
- Product nav label is Utility (not Utility bill payments); Storefront (formerly Your own pages) sits below Products.
- When rewriting guide copy, follow `.agents/skills/documentation-writer/SKILL.md` and `OPENROAM.md`.

## Learned Workspace Facts

- Partners only see Sandbox and Production (Live); never document Development or `api.develop.openroam.com`.
- Sandbox host is `https://api.sandbox.openroam.com`; Production (Live) is `https://api.openroam.com`.
