import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import {
  clientSetup,
  generateSdkSample,
  sdkTabMeta,
  webhookSample,
  type ParsedSdkRequest,
} from '@/lib/sdk-languages';
import { matchSdkOperation, type SdkHttpMethod, type SdkOperation } from '@/lib/sdk-operations';

const TAB_LABELS = ['curl', ...sdkTabMeta.map((item) => item.label)];

function parsedFromGuide(options: {
  method: string;
  path: string;
  query?: Record<string, unknown>;
  body?: unknown;
  idempotencyKey?: string;
}): ParsedSdkRequest {
  const matched = matchSdkOperation(options.method, options.path);
  if (!matched) {
    throw new Error(`No SDK method for ${options.method} ${options.path}`);
  }
  const query = options.query ?? {};
  const includeQuery =
    matched.operation.query === 'required' ||
    (matched.operation.query === 'optional' && Object.keys(query).length > 0);
  const includeBody =
    matched.operation.body === 'required' ||
    (matched.operation.body === 'optional' && options.body !== undefined);
  return {
    operation: matched.operation,
    pathValues: matched.pathValues,
    query,
    body: options.body ?? {},
    includeQuery,
    includeBody,
    idempotencyKey: options.idempotencyKey,
  };
}

function setupStub(options: {
  environment: 'sandbox' | 'production';
  confirmationKey?: boolean;
}): SdkOperation {
  if (options.confirmationKey) {
    return {
      httpMethod: 'POST',
      path: '/v1/checkouts/{id}/confirm',
      operationId: 'checkoutsConfirm',
      resource: 'checkouts',
      name: 'confirm',
      pathParams: ['id'],
      query: 'none',
      body: 'required',
      idempotency: true,
    };
  }
  return {
    httpMethod: 'GET',
    path: options.environment === 'production' ? '/v1/flights/places' : '/v1/account/services',
    operationId: options.environment === 'production' ? 'flightsGetPlaces' : 'accountGetServices',
    resource: options.environment === 'production' ? 'flights' : 'account',
    name: options.environment === 'production' ? 'listPlaces' : 'listServices',
    pathParams: [],
    query: options.environment === 'production' ? 'required' : 'none',
    body: 'none',
    idempotency: false,
  };
}

function Code({ lang, code }: { lang: string; code: string }) {
  return <DynamicCodeBlock lang={lang} code={code.trimEnd()} />;
}

export function SdkGuideTabs(props: {
  curl: string;
  method: SdkHttpMethod | string;
  path: string;
  /** When the curl block also quotes, emit that call first with the same body. */
  quotePath?: string;
  query?: Record<string, unknown>;
  body?: unknown;
  idempotencyKey?: string;
  /** Later steps on a page that already constructed the client. */
  callOnly?: boolean;
}) {
  const parsed = parsedFromGuide(props);
  const steps = props.quotePath
    ? [
        parsedFromGuide({
          method: props.method,
          path: props.quotePath,
          query: props.query,
          body: props.body,
        }),
        parsed,
      ]
    : parsed;
  return (
    <Tabs groupId="sdk" persist items={TAB_LABELS}>
      <Tab value="curl">
        <Code lang="bash" code={props.curl} />
      </Tab>
      {sdkTabMeta.map((item) => (
        <Tab key={item.language} value={item.label}>
          <Code
            lang={item.lang}
            code={generateSdkSample(item.language, steps, { includeSetup: !props.callOnly })}
          />
        </Tab>
      ))}
    </Tabs>
  );
}

export function SdkClientTabs(props: {
  curl: string;
  environment?: 'sandbox' | 'production';
  confirmationKey?: boolean;
}) {
  const operation = setupStub({
    environment: props.environment ?? 'sandbox',
    confirmationKey: props.confirmationKey,
  });
  return (
    <Tabs groupId="sdk" persist items={TAB_LABELS}>
      <Tab value="curl">
        <Code lang="bash" code={props.curl} />
      </Tab>
      {sdkTabMeta.map((item) => (
        <Tab key={item.language} value={item.label}>
          <Code lang={item.lang} code={clientSetup(item.language, operation)} />
        </Tab>
      ))}
    </Tabs>
  );
}

export function SdkWebhookTabs() {
  const labels = sdkTabMeta.map((item) => item.label);
  return (
    <Tabs groupId="sdk-webhook" persist items={labels}>
      {sdkTabMeta.map((item) => (
        <Tab key={item.language} value={item.label}>
          <Code lang={item.lang} code={webhookSample(item.language)} />
        </Tab>
      ))}
    </Tabs>
  );
}
