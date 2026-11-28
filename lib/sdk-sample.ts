import type { CodeUsageGenerator } from 'fumadocs-openapi/requests/generators';
import { curl as fumadocsCurl } from 'fumadocs-openapi/requests/generators/curl';
import {
  createLanguageGenerator,
  requestPathname,
  rewriteSampleUrl,
  sdkLanguageOrder,
} from './sdk-languages';
import { matchSdkOperation, sampleApiHost } from './sdk-operations';

function matchOperation(method: string, pathname: string) {
  return matchSdkOperation(method, pathname);
}

export const sdkCodeUsages: CodeUsageGenerator[] = sdkLanguageOrder.map((language) =>
  createLanguageGenerator(language, matchOperation),
);

export const typescriptSdk = sdkCodeUsages[0] as CodeUsageGenerator;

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
