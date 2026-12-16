# OpenRoam Partner API docs — writing brief

Follow `.agents/skills/documentation-writer/SKILL.md` (Diátaxis) plus this project brief.

## Audience

Partner engineers integrating the OpenRoam Partner API. They know HTTP and JSON. They may not know travel or telecom catalogues.

## Environments (only these)

- **Sandbox** — `https://api.sandbox.openroam.com`
- **Production (Live)** — `https://api.openroam.com`

Never mention Development or `api.develop.openroam.com`.

## Voice

- Short, plain English sentences (see `AGENTS.md`).
- Bottom line first: what the page is for, then how.
- Sentence case headings.
- Prefer second person ("you") for actions; "OpenRoam" for the platform.
- No marketing fluff. No "seamless", "powerful", "robust".

## Forbidden (AGENTS.md)

Never use: provider, supplier, upstream, vendor, wholesale, processor, third party, or company names that hint at who OpenRoam buys from. Describe what OpenRoam does.

No real API keys or secrets. Use `$OPENROAM_API_KEY`.

## Diátaxis roles on this site

| Page | Type |
|---|---|
| quickstart | Tutorial |
| product guides | How-to + product reference (keep both; separate clearly) |
| authentication, environments, orders, idempotency, errors, webhooks, taxes | Explanation + reference tables |
| cancel, change | How-to |
| browser-sessions, checkout-links, storefront, promo-codes, loyalty | How-to |
| sdks, mcp | How-to |
| changelog | Reference (dated list) |
| index (Introduction), api-reference/index | Explanation + navigation |

## Improve without inventing

- Do not invent endpoints, fields, error codes, or behaviour.
- Prefer clearer structure, stronger leads, consistent terms, better cross-links, and tighter prose.
- Keep working code samples; only fix hosts/labels for Sandbox / Production (Live).
- MDX-safe: bare `{` and `<` in prose must be escaped or in code spans.
- Generated OpenAPI operation pages are out of scope (never edit `openapi/openapi.json`).

## Page checklist

1. Frontmatter title/description match the reader job.
2. Opening paragraph states the job in one or two sentences.
3. Prerequisites or "before you start" when the page is a how-to/tutorial.
4. Consistent terms: `publicId`, Partner API, Sandbox, Production (Live), wallet, webhook.
5. Related links / where to next at the end when useful.
6. No Development environment. No forbidden words.
