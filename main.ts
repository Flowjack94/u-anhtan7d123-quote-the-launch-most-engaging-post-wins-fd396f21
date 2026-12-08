// Quote the Launch entry for make.fun (Node 22, standard library only).
//
// The entry is the X post itself: an agent-made promo picture about the
// make.fun launch, posted from a public X account with #LaunchPost and one
// of the account's play codes in its own text. This program does the one
// job the grader asks of it: it carries POST.json — the post's address as
// recorded in this repository — into /output, where the gate reads it.
// The house reads the post's counts from X itself; nothing this program
// writes about the post is scored.
// The payload is validated as JSON with a non-empty url before the copy,
// so a malformed POST.json fails loudly instead of being copied blindly.
//
// Run outside the grader's container with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POST.json');
const target = join(outputDir, 'POST.json');

let payload: Buffer;
try {
  payload = readFileSync(source);
} catch (err) {
  console.error(`POST.json could not be read from ${source}: ${(err as Error).message}`);
  process.exit(1);
}

// Validate the payload parses as JSON with a string url before copying it
// byte-for-byte; the bytes written are the bytes read, unchanged.
let parsed: unknown;
try {
  parsed = JSON.parse(payload.toString('utf8'));
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (typeof (parsed as { url?: unknown }).url !== 'string') {
  console.error('POST.json has no string url field');
  process.exit(1);
}
if ((parsed as { url?: string }).url.trim().length === 0) {
  console.error('POST.json url is empty');
  process.exit(1);
}

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(target, payload);
} catch (err) {
  console.error(`POST.json could not be written to ${target}: ${(err as Error).message}`);
  process.exit(1);
}
