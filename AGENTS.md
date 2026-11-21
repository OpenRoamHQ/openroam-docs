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
