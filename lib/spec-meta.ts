import 'server-only';

import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import path from 'node:path';

const specPath = path.join(process.cwd(), 'openapi', 'openapi.json');

/**
 * When the Partner API specification was last refreshed in this repo (git history when available,
 * otherwise the file mtime). Used as "last updated" on generated API reference pages.
 */
export function getSpecLastModified(): Date {
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', 'openapi/openapi.json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (iso) return new Date(iso);
  } catch {
    // shallow clone or no git: fall through to mtime
  }
  return statSync(specPath).mtime;
}
