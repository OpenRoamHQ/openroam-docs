import type { CodeUsageGenerator } from 'fumadocs-openapi/requests/generators';
import { curl as fumadocsCurl } from 'fumadocs-openapi/requests/generators/curl';
import type { RequestData } from 'fumadocs-openapi/requests';
import {
  matchSdkOperation,
  sampleApiHost,
  sdkClientEnvironment,
  sdkQueryTypes,
  usesCheckoutConfirmationKey,
  type SdkOperation,
  type SdkQueryType,
} from './sdk-operations';

function clientSetup(operation: SdkOperation): string {
  const environment = sdkClientEnvironment(operation);
  const apiKey = usesCheckoutConfirmationKey(operation)
    ? 'process.env.OPENROAM_CHECKOUT_CONFIRMATION_KEY'
    : 'process.env.OPENROAM_API_KEY';
  return `import { OpenRoam } from '@openroam/sdk';

const openroam = new OpenRoam({
  apiKey: ${apiKey},
  environment: '${environment}',
});`;
}

const WEBHOOK_SAMPLE = `import { verifyWebhook } from '@openroam/sdk';

await verifyWebhook({
  secret: process.env.OPENROAM_WEBHOOK_SECRET!,
  timestamp: headers['x-openroam-timestamp'],
  eventId: headers['x-openroam-event-id'],
  signature: headers['x-openroam-signature'],
  rawBody,
});`;

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

type EncodedPath = Record<string, { value: string }>;
type EncodedQuery = Record<string, { values: string[] }>;
type EncodedHeader = Record<string, { value: string }>;

function requestPathname(url: string): string {
  try {
    return new URL(url, 'https://api.sandbox.openroam.com').pathname;
  } catch {
    const [path] = url.split('?');
    return path ?? url;
  }
}

function rewriteSampleUrl(url: string, host: string): string {
  try {
    const parsed = new URL(url, host);
    const next = new URL(host);
    next.pathname = parsed.pathname;
    next.search = parsed.search;
    next.hash = parsed.hash;
    return next.toString();
  } catch {
    return url;
  }
}

function toTsLiteral(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);

  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toTsLiteral(item, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, item]) => item !== undefined,
    );
    if (entries.length === 0) return '{}';
    const fields = entries.map(([key, item]) => {
      const name = IDENT.test(key) ? key : JSON.stringify(key);
      return `${inner}${name}: ${toTsLiteral(item, indent + 1)}`;
    });
    return `{\n${fields.join(',\n')},\n${pad}}`;
  }

  return 'undefined';
}

function coerceQueryValue(raw: string, type: SdkQueryType | undefined): unknown {
  if (type === 'boolean') {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return raw;
  }
  if (type === 'integer' || type === 'number') {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : raw;
  }
  return raw;
}

function queryObject(query: EncodedQuery, operationId: string): Record<string, unknown> {
  const types = sdkQueryTypes[operationId] ?? {};
  const result: Record<string, unknown> = {};
  for (const [name, encoded] of Object.entries(query)) {
    const values = encoded.values;
    if (values.length === 0) continue;
    const type = types[name];
    if (type === 'string[]') {
      result[name] = values.map((value) => coerceQueryValue(value, 'string'));
      continue;
    }
    result[name] =
      values.length === 1 ? coerceQueryValue(values[0] ?? '', type) : values.map((value) => coerceQueryValue(value, type));
  }
  return result;
}

function headerValue(header: EncodedHeader, name: string): string | undefined {
  const wanted = name.toLowerCase();
  for (const [key, encoded] of Object.entries(header)) {
    if (key.toLowerCase() === wanted) {
      const value = encoded.value;
      return value === '' ? undefined : value;
    }
  }
  return undefined;
}

function pathValuesFromData(path: EncodedPath, fallback: Record<string, string>): Record<string, string> {
  const values = { ...fallback };
  for (const [name, encoded] of Object.entries(path)) {
    if (encoded.value !== '') values[name] = encoded.value;
  }
  return values;
}

function generateSdkCall(data: RequestData & { url: string }): string {
  const pathname = requestPathname(data.url);
  const matched = matchSdkOperation(data.method, pathname);
  if (!matched) {
    if (!pathname.startsWith('/v1/')) return WEBHOOK_SAMPLE;
    return `// No @openroam/sdk method is documented for ${data.method.toUpperCase()} ${pathname}.`;
  }

  const { operation } = matched;
  const pathValues = pathValuesFromData(data.path as EncodedPath, matched.pathValues);
  const args: string[] = [];

  for (const param of operation.pathParams) {
    args.push(toTsLiteral(pathValues[param] ?? param));
  }

  const query = queryObject((data.query ?? {}) as EncodedQuery, operation.operationId);
  const includeQuery =
    operation.query === 'required' || (operation.query === 'optional' && Object.keys(query).length > 0);
  if (includeQuery) args.push(toTsLiteral(query));

  const includeBody =
    operation.body === 'required' || (operation.body === 'optional' && data.body !== undefined && data.body !== null);
  if (includeBody) args.push(toTsLiteral(data.body ?? {}));

  const idempotencyKey = operation.idempotency
    ? headerValue(data.header as EncodedHeader, 'Idempotency-Key')
    : undefined;
  if (idempotencyKey) args.push(`{ idempotencyKey: ${toTsLiteral(idempotencyKey)} }`);

  const call = `await openroam.${operation.resource}.${operation.name}(${args.join(', ')})`;
  return `${clientSetup(operation)}\n\nconst result = ${call};`;
}

export const typescriptSdk: CodeUsageGenerator = {
  label: 'TypeScript',
  lang: 'ts',
  generate(data) {
    return generateSdkCall(data);
  },
};

/**
 * Fumadocs passes the selected server in `data.url`. Keep it for every operation except Flights,
 * which are Production (Live) only and must not copy the Sandbox host.
 */
export const curlSample: CodeUsageGenerator = {
  ...fumadocsCurl,
  generate(data, ctx) {
    const pathname = requestPathname(data.url);
    const matched = matchSdkOperation(data.method, pathname);
    if (!matched || matched.operation.resource !== 'flights') {
      return fumadocsCurl.generate(data, ctx);
    }
    return fumadocsCurl.generate(
      { ...data, url: rewriteSampleUrl(data.url, sampleApiHost(matched.operation)) },
      ctx,
    );
  },
};
