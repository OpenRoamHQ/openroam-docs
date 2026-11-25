'use client';
import { preload } from 'react-dom';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';
import { createCodeUsageGeneratorRegistry } from 'fumadocs-openapi/requests/generators';
import { registerDefault } from 'fumadocs-openapi/requests/generators/all';
import type { AuthProvider } from 'fumadocs-openapi/playground';

/** Same placeholder as the guides — never a real key. */
const PARTNER_API_KEY_PLACEHOLDER = '$OPENROAM_API_KEY';
const PARTNER_API_KEY_HEADER = 'X-Partner-Key';

// Code samples (curl, JavaScript, Python, Go and others) are generated in the browser from the
// specification. They carry the X-Partner-Key header with a placeholder, never a real key.
const codeUsages = createCodeUsageGeneratorRegistry();
registerDefault(codeUsages);

for (const [id, generator] of codeUsages.map()) {
  const { generate } = generator;
  codeUsages.add(id, {
    ...generator,
    generate(data, ctx) {
      const header = { ...data.header };
      if (!header[PARTNER_API_KEY_HEADER]?.value) {
        header[PARTNER_API_KEY_HEADER] = { value: PARTNER_API_KEY_PLACEHOLDER };
      }
      return generate({ ...data, header }, ctx);
    },
  });
}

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

export const OpenAPIPage = createOpenAPIPage({
  codeUsages,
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
