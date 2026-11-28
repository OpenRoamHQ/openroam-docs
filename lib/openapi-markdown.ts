import type { OpenAPIPageData } from 'fumadocs-openapi/server';
import { methodExplanation, sdkCallLabelFor, type SdkSampleLanguage } from './sdk-method-docs';
import { matchSdkOperation, usesCheckoutConfirmationKey } from './sdk-operations';

const SDK_MARKDOWN_LANGUAGES: { language: SdkSampleLanguage; packageName: string }[] = [
  { language: 'ts', packageName: '@openroam/sdk' },
  { language: 'python', packageName: 'openroam' },
  { language: 'go', packageName: 'github.com/OpenRoamHQ/openroam-go' },
  { language: 'php', packageName: 'openroam/sdk' },
  { language: 'java', packageName: 'com.openroam:openroam-sdk' },
  { language: 'csharp', packageName: 'OpenRoam' },
  { language: 'dart', packageName: 'openroam' },
  { language: 'ruby', packageName: 'openroam' },
];

/**
 * The Markdown of an API reference page, for llms.txt, llms-full.txt and the page's `.md` copy.
 *
 * It names the operation, its parameters, its body and its responses, with schemas by name. The
 * full schemas are in the specification itself, served at /openapi.json.
 */

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Follows a local `$ref` such as `#/components/parameters/Page` once. */
function resolve(document: JsonObject, value: unknown): JsonObject | undefined {
  if (!isObject(value)) return undefined;
  const ref = value.$ref;
  if (typeof ref !== 'string' || !ref.startsWith('#/')) return value;

  let current: unknown = document;
  for (const part of ref.slice(2).split('/')) {
    if (!isObject(current)) return undefined;
    current = current[part.replaceAll('~1', '/').replaceAll('~0', '~')];
  }
  return isObject(current) ? current : undefined;
}

/**
 * The name of a schema: its component name when it is a reference, otherwise its type. A one-entry `allOf`, which
 * wraps a reference to add a description, is named by that entry.
 */
function schemaName(schema: unknown): string {
  if (!isObject(schema)) return 'unknown';
  if (typeof schema.$ref === 'string') return schema.$ref.split('/').pop() ?? 'unknown';
  if (Array.isArray(schema.allOf) && schema.allOf.length === 1) return schemaName(schema.allOf[0]);
  if (schema.type === 'array') return `${schemaName(schema.items)}[]`;
  if (typeof schema.type === 'string') return schema.type;
  return 'object';
}

/** Keeps a table cell on one line. */
function cell(text: unknown): string {
  return typeof text === 'string' ? text.replace(/\s*\n\s*/g, ' ').replaceAll('|', '\\|') : '';
}

function renderContent(content: unknown): string[] {
  if (!isObject(content)) return [];
  return Object.entries(content).map(
    ([mediaType, media]) => `- \`${mediaType}\`: \`${schemaName(isObject(media) ? media.schema : undefined)}\``,
  );
}

export function renderOperationMarkdown(url: string, data: OpenAPIPageData): string {
  const { bundled } = data.getSchema();
  const document = bundled as unknown as JsonObject;
  const paths = isObject(document.paths) ? document.paths : {};
  // A webhook page lists its event under `webhooks`, found in the specification's `webhooks` (`x-webhooks` in 3.0).
  const webhooks = isObject(document.webhooks)
    ? document.webhooks
    : isObject(document['x-webhooks'])
      ? document['x-webhooks']
      : {};
  const props = data.getOpenAPIPageProps();
  const entries = [
    ...(props.operations ?? []).map((item) => ({
      title: `\`${item.method.toUpperCase()} ${item.path}\``,
      pathItem: resolve(document, paths[item.path]),
      method: item.method,
      path: item.path,
      webhook: false,
    })),
    ...(props.webhooks ?? []).map((item) => ({
      title: `Webhook \`${item.name}\`: OpenRoam sends a \`${item.method.toUpperCase()}\` to your endpoint.`,
      pathItem: resolve(document, webhooks[item.name]),
      method: item.method,
      path: item.name,
      webhook: true,
    })),
  ];
  const lines: string[] = [`# ${data.title} (${url})`, ''];

  for (const { title, pathItem, method, path, webhook } of entries) {
    const operation = resolve(document, pathItem?.[method]);
    if (!pathItem || !operation) continue;

    lines.push(title, '');
    if (typeof operation.description === 'string') lines.push(operation.description.trim(), '');

    if (webhook) {
      lines.push(
        'Verify the delivery with the official SDK helper: TypeScript `verifyWebhook`, Python `verify_webhook`, Go `VerifyWebhook`, PHP `Webhooks::verify`, Java `Webhooks.verify`, .NET `OpenRoamWebhooks.Verify`, Dart `verifyWebhook`, Ruby `OpenRoam.verify_webhook`.',
        '',
      );
    } else {
      const sdk = matchSdkOperation(method, path);
      if (sdk) {
        const confirmation = usesCheckoutConfirmationKey(sdk.operation)
          ? ' Use a site confirmation key (`orck_...`), not a partner API key.'
          : '';
        lines.push(methodExplanation(sdk.operation), '');
        for (const { language, packageName } of SDK_MARKDOWN_LANGUAGES) {
          lines.push(`- \`${sdkCallLabelFor(language, sdk.operation)}\` (\`${packageName}\`)`);
        }
        if (confirmation) lines.push('', confirmation.trim());
        lines.push('');
      }
    }

    const parameters = [
      ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
      ...(Array.isArray(operation.parameters) ? operation.parameters : []),
    ]
      .map((parameter) => resolve(document, parameter))
      .filter((parameter): parameter is JsonObject => parameter !== undefined);

    if (parameters.length > 0) {
      lines.push('## Parameters', '', '| Name | In | Required | Type | Description |', '|---|---|---|---|---|');
      for (const parameter of parameters) {
        lines.push(
          `| \`${cell(parameter.name)}\` | ${cell(parameter.in)} | ${parameter.required === true ? 'yes' : 'no'} | \`${schemaName(parameter.schema)}\` | ${cell(parameter.description)} |`,
        );
      }
      lines.push('');
    }

    const body = resolve(document, operation.requestBody);
    if (body) {
      lines.push('## Request body', '', ...renderContent(body.content), '');
    }

    const responses = isObject(operation.responses) ? operation.responses : {};
    if (Object.keys(responses).length > 0) {
      lines.push('## Responses', '');
      for (const [status, value] of Object.entries(responses)) {
        const response = resolve(document, value);
        lines.push(`### ${status}`, '');
        if (typeof response?.description === 'string') lines.push(response.description.trim(), '');
        const content = renderContent(response?.content);
        if (content.length > 0) lines.push(...content, '');
      }
    }
  }

  lines.push('The full schemas are in the OpenAPI specification at /openapi.json.');
  return lines.join('\n');
}
