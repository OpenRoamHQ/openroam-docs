import 'server-only';

import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import path from 'node:path';

const specPath = path.join(process.cwd(), 'openapi', 'openapi.json');

/**
 * When the Partner API specification was last refreshed in this repo (git history when available,
 * otherwise the file mtime). Resolved once at module load so every API page reuses the same Date.
 */
function resolveSpecLastModified(): Date {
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

const specLastModified = resolveSpecLastModified();

/** Last-modified time of the Partner API specification, for API reference PageLastUpdate. */
export function getSpecLastModified(): Date {
  return specLastModified;
}
