#!/usr/bin/env node
// Fails when public text hints that OpenRoam resells someone else's service.
//
// Partner-facing text never names or hints at who OpenRoam buys from or pays through. This check
// covers the generic words only. The private list of company names runs separately, in CI, from a
// secret; it is never committed here.
//
//   pnpm check:words            scans the content, the specification and, when built, the site
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// Every word AGENTS.md forbids. "Third party" is matched with a space, a hyphen or neither.
const words = [
  'provider',
  'providers',
  'supplier',
  'suppliers',
  'upstream',
  'vendor',
  'vendors',
  'wholesale',
  'wholesalers?',
  'processor',
  'processors',
  'third[ -]?party',
  'third[ -]?parties',
];
const pattern = new RegExp(`(?<![A-Za-z])(${words.join('|')})(?![A-Za-z])`, 'gi');

// What readers and agents see: the pages, the specification and, after a build, the rendered
// HTML and Markdown. Code identifiers such as RootProvider do not match: the words must stand alone.
const targets = ['content', 'openapi', 'app/(home)', '.next/server/app'];
const extensions = /\.(mdx?|json|html|body|txt|tsx)$/;

const files = [];
function walk(entry) {
  const stat = statSync(entry);
  if (stat.isDirectory()) {
    for (const name of readdirSync(entry)) walk(path.join(entry, name));
  } else if (extensions.test(entry)) {
    files.push(entry);
  }
}
for (const target of targets) {
  const full = path.join(root, target);
  if (existsSync(full)) walk(full);
}

let failures = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    for (const match of line.matchAll(pattern)) {
      failures += 1;
      const start = Math.max(0, (match.index ?? 0) - 40);
      console.error(`${path.relative(root, file)}:${index + 1}: "${match[0]}" in ...${line.slice(start, start + 100)}...`);
    }
  });
}

if (failures > 0) {
  console.error(`\n${failures} forbidden word(s). Describe what OpenRoam does instead of naming who does it.`);
  process.exit(1);
}
console.log(`check:words passed: ${files.length} files, no forbidden words.`);
