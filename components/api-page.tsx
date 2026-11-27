'use client';
import { preload } from 'react-dom';
import { useLayoutEffect, type ReactNode } from 'react';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';
import { createCodeUsageGeneratorRegistry } from 'fumadocs-openapi/requests/generators';
import { curl } from 'fumadocs-openapi/requests/generators/curl';
import { useExampleRequests, useOperation } from 'fumadocs-openapi/operation';
import type { AuthProvider } from 'fumadocs-openapi/playground';
import { matchSdkOperation, usesCheckoutConfirmationKey } from '@/lib/sdk-operations';
import { typescriptSdk } from '@/lib/sdk-sample';

/** Same placeholders as the guides — never a real key. */
const PARTNER_API_KEY_PLACEHOLDER = '$OPENROAM_API_KEY';
const CHECKOUT_CONFIRMATION_KEY_PLACEHOLDER = '$OPENROAM_CHECKOUT_CONFIRMATION_KEY';
const PARTNER_API_KEY_HEADER = 'X-Partner-Key';

// Code samples are generated in the browser from the specification. TypeScript uses the real
// `@openroam/sdk` client; curl stays for raw HTTP. Partner-key injection is operation-aware
// (see InjectPartnerKeySamples) and never runs on browserSession-only operations.
const codeUsages = createCodeUsageGeneratorRegistry();
codeUsages.add('ts', typescriptSdk);
codeUsages.add('curl', curl);

const partnerApiKeyAuth: AuthProvider = {
  on: 'PartnerApiKey',
  render: ({ Value }) => (
    <Value
      name={PARTNER_API_KEY_HEADER}
      type="header"
      description="Partner API key. Examples on this site use $OPENROAM_API_KEY."
      schema={{ type: 'string', examples: [PARTNER_API_KEY_PLACEHOLDER] }}
    />
  ),
  onRequest(data, value) {
    data.header[PARTNER_API_KEY_HEADER] =
      typeof value === 'string' && value.length > 0 ? value : PARTNER_API_KEY_PLACEHOLDER;
  },
};

/**
 * True when a security requirement is PartnerApiKey alone (OR with other alternatives is fine).
 * False for browserSession-only requirements — those must not get X-Partner-Key in samples.
 */
function allowsPartnerApiKeyAlone(
  security: { key: string }[][],
): boolean {
  return security.some(
    (requirement) => requirement.length === 1 && requirement[0]?.key === 'PartnerApiKey',
  );
}

function hasAuthorizationHeader(header: Record<string, unknown>): boolean {
  return Object.entries(header).some(([name, value]) => {
    if (name.toLowerCase() !== 'authorization') return false;
    return value !== null && value !== undefined && value !== '';
  });
}

function samplePartnerKeyPlaceholder(path: string, method: string): string {
  const matched = matchSdkOperation(method, path);
  if (matched && usesCheckoutConfirmationKey(matched.operation)) {
    return CHECKOUT_CONFIRMATION_KEY_PLACEHOLDER;
  }
  return PARTNER_API_KEY_PLACEHOLDER;
}

function isSampleKeyPlaceholder(value: unknown): boolean {
  return value === PARTNER_API_KEY_PLACEHOLDER || value === CHECKOUT_CONFIRMATION_KEY_PLACEHOLDER;
}

/**
 * Seed a key placeholder into example requests only for PartnerApiKey operations.
 * Confirm and fail use `$OPENROAM_CHECKOUT_CONFIRMATION_KEY`; everything else uses `$OPENROAM_API_KEY`.
 * Skips when a bearer token is already present so samples never show both credentials.
 */
function InjectPartnerKeySamples() {
  const { security, type, path, method } = useOperation();
  const { items, selected, update } = useExampleRequests();

  useLayoutEffect(() => {
    if (type !== 'operation' || !allowsPartnerApiKeyAlone(security)) return;

    const item = items.find((example) => example.id === selected) ?? items[0];
    if (!item) return;

    const header = { ...item.data.header };
    if (hasAuthorizationHeader(header)) return;
    const placeholder = samplePartnerKeyPlaceholder(path, method);
    const existing = header[PARTNER_API_KEY_HEADER];
    if (existing === placeholder) return;
    if (existing !== null && existing !== undefined && existing !== '' && !isSampleKeyPlaceholder(existing)) {
      return;
    }

    update({
      ...item.data,
      header: {
        ...header,
        [PARTNER_API_KEY_HEADER]: placeholder,
      },
    });
  }, [type, security, path, method, items, selected, update]);

  return null;
}

function withPartnerKeySampleInjection(slots: {
  selector: ReactNode;
  usageTabs: ReactNode;
  responseTabs: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-col prose-no-margin">
      <InjectPartnerKeySamples />
      {slots.selector}
      {slots.usageTabs}
      {slots.responseTabs}
    </div>
  );
}

export const OpenAPIPage = createOpenAPIPage({
  codeUsages,
  content: {
    renderAPIExampleLayout: withPartnerKeySampleInjection,
  },
  // No "Send" playground: it would call a live API from the docs. Readers try requests on
  // Sandbox with their own tools and key instead. Auth providers still set sample defaults.
  playground: {
    enabled: false,
    authProviders: [partnerApiKeyAuth],
    transformAuthInputs: (fields) =>
      fields.map((field) =>
        field.schemeId === 'PartnerApiKey'
          ? { ...field, defaultValue: PARTNER_API_KEY_PLACEHOLDER }
          : field,
      ),
  },
  async loadDocument(id) {
    if (typeof window === 'undefined') {
      // the browser starts downloading it with the page
      preload(`/api/openapi/${id}`, { as: 'fetch', crossOrigin: 'anonymous' });
      const { openapi } = await import('@/lib/openapi');
      return (await openapi.getSchema(id)).bundled;
    }
    return (await fetch(`/api/openapi/${id}`)).json();
  },
});
