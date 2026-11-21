'use client';
import { preload } from 'react-dom';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';
import { createCodeUsageGeneratorRegistry } from 'fumadocs-openapi/requests/generators';
import { registerDefault } from 'fumadocs-openapi/requests/generators/all';

// Code samples (curl, JavaScript, Python, Go and others) are generated in the browser from the
// specification. They carry the X-Partner-Key header with a placeholder, never a real key.
const codeUsages = createCodeUsageGeneratorRegistry();
registerDefault(codeUsages);

export const OpenAPIPage = createOpenAPIPage({
  codeUsages,
  // No "Send" playground: it would call a live API from the docs. Readers try requests on
  // Sandbox with their own tools and key instead.
  playground: { enabled: false },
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
