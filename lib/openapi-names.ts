import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { LoaderPlugin } from 'fumadocs-core/source';
import type { OperationOutput, PagesBuilder, WebhookOutput } from 'fumadocs-openapi';

/**
 * The URL path of an API reference page, under /docs/api-reference.
 *
 * - An operation is `<tag>/<action>`: the tag in kebab case, and the operationId without its tag
 *   prefix, such as `airtimeCreateOrder` under `Airtime` giving `airtime/create-order`.
 * - A webhook event is `webhooks/<event>`, such as `order.fulfillment.updated` giving
 *   `webhooks/order-fulfillment-updated`.
 *
 * Folder titles and their order are set in content/docs/api-reference/meta.json and in a meta.json
 * per folder.
 */
export function kebabCase(text: string): string {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

type Output = Omit<OperationOutput, 'path'> | Omit<WebhookOutput, 'path'>;

export function apiReferencePageName(this: PagesBuilder, output: Output): string {
  if (output.type === 'webhook') {
    return `webhooks/${kebabCase(output.item.name)}`;
  }

  const { path, method } = output.item;
  const operation = this.document.paths?.[path]?.[method];
  const tag = operation?.tags?.[0] ?? 'other';
  const operationId = operation?.operationId ?? `${method}-${path}`;
  // `giftCardsGetCard` under `GiftCards`: drop the prefix that repeats the tag.
  const action = operationId.toLowerCase().startsWith(tag.toLowerCase())
    ? operationId.slice(tag.length)
    : operationId;

  return `${kebabCase(tag)}/${kebabCase(action) || 'index'}`;
}

/** The webhook events of the specification, by the kebab-case name of their page. */
function webhookEventsByPage(): Map<string, string> {
  const file = path.join(process.cwd(), 'openapi', 'openapi.json');
  const document = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  const events = Object.keys({
    ...((document['x-webhooks'] as Record<string, unknown> | undefined) ?? {}),
    ...((document.webhooks as Record<string, unknown> | undefined) ?? {}),
  });
  return new Map(events.map((event) => [kebabCase(event), event]));
}

function hasOpenApiMeta(data: unknown): data is { _openapi: object } {
  return (
    typeof data === 'object' &&
    data !== null &&
    '_openapi' in data &&
    typeof data._openapi === 'object' &&
    data._openapi !== null
  );
}

/**
 * Page-tree tweaks for the API reference:
 * - Name each webhook page after its event, such as `order.fulfillment.updated`.
 * - Drop the full OpenAPI description from nav (next/prev). The Fumadocs OpenAPI
 *   plugin already puts the HTTP method on the title; that is enough for those cards.
 */
export function webhookEventNamesPlugin(): LoaderPlugin {
  const events = webhookEventsByPage();
  const prefix = '/docs/api-reference/webhooks/';

  return {
    name: 'openroam:webhook-event-names',
    enforce: 'post',
    transformPageTree: {
      file(node, filePath) {
        let next = node;
        if (node.url.startsWith(prefix)) {
          const event = events.get(node.url.slice(prefix.length));
          if (event) next = { ...next, name: event };
        }
        if (filePath) {
          const file = this.storage.read(filePath);
          if (file?.format === 'page' && hasOpenApiMeta(file.data)) {
            next = { ...next, description: undefined };
          }
        }
        return next;
      },
    },
  };
}
