#!/usr/bin/env node
// Copies the published Partner API specification into openapi/openapi.json, byte for byte.
//
//   pnpm sync:spec <path-or-url>
//   pnpm sync:spec -            (read the specification from standard input)
//
// The copy is never edited by hand: the API reference is generated from it, and its contents must
// stay exactly as the backend published them. See README.md for where the specification comes from.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const target = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'openapi', 'openapi.json');
const source = process.argv[2] ?? process.env.OPENROAM_SPEC_SOURCE;

if (!source) {
  console.error('Usage: pnpm sync:spec <path-or-url>, or "-" to read standard input.');
  process.exit(1);
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function load(from) {
  if (from === '-') return readStdin();
  if (/^https?:\/\//.test(from)) {
    const response = await fetch(from, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`GET ${from} answered ${response.status}.`);
    return response.text();
  }
  return readFile(path.resolve(from), 'utf8');
}

const text = await load(source);

// Refuse anything that is not an OpenAPI 3 document with paths, so a wrong file never lands here.
let document;
try {
  document = JSON.parse(text);
} catch {
  console.error('The source is not valid JSON.');
  process.exit(1);
}
// `typeof null` and an array are objects too: paths and each path item must be plain objects.
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
if (
  typeof document?.openapi !== 'string' ||
  !document.openapi.startsWith('3.') ||
  !isObject(document.paths) ||
  !Object.values(document.paths).every(isObject)
) {
  console.error('The source is not an OpenAPI 3 document with paths.');
  process.exit(1);
}

let previous = '';
try {
  previous = await readFile(target, 'utf8');
} catch {
  // first sync
}

if (previous === text) {
  console.log('openapi/openapi.json is already up to date.');
} else {
  await writeFile(target, text);
  const operations = Object.values(document.paths).reduce(
    (count, item) => count + Object.keys(item).filter((key) => ['get', 'put', 'post', 'delete', 'patch'].includes(key)).length,
    0,
  );
  console.log(`Updated openapi/openapi.json: ${document.info?.title ?? 'untitled'} ${document.info?.version ?? ''}, ${operations} operations.`);
}
