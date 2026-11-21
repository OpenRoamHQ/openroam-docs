import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const revalidate = false;

/** The Partner API specification exactly as published, for code generators and AI agents. */
export async function GET() {
  const file = await readFile(path.join(process.cwd(), 'openapi', 'openapi.json'), 'utf8');
  return new Response(file, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
