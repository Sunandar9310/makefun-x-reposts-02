// makefun-x-reposts-02 entry (Node 22, standard library only).
//
// The entry is the five X posts named in POSTS.json: each one quotes, or
// directly replies to, a different @makefunai pool post, all from the one
// public account @Sunandar_aj. This program validates POSTS.json, then
// copies it from the repository root to /output/POSTS.json, where the house
// reads it. It scores nothing itself: the house reads each post's reposts,
// quotes and likes from X, and the score is 2 points per repost, 2 per
// quote and 1 per like.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// out/POSTS.json is then byte for byte this directory's POSTS.json.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POSTS.json');
const target = join(OUTPUT_DIR, 'POSTS.json');

const bytes = readFileSync(source);
const parsed = JSON.parse(bytes.toString('utf8'));
if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.posts)) {
  console.error('POSTS.json must be a JSON object with a "posts" list.');
  process.exit(1);
}
if (parsed.posts.length < 1 || parsed.posts.length > 15) {
  console.error(`POSTS.json names ${parsed.posts.length} posts; the entry allows 1 to 15.`);
  process.exit(1);
}

const URL_PATTERN = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set();
for (const [index, url] of parsed.posts.entries()) {
  if (typeof url !== 'string' || !URL_PATTERN.test(url)) {
    console.error(`POSTS.json entry ${index} is not a valid X post URL: ${JSON.stringify(url)} (expected https://x.com/<handle>/status/<digits>).`);
    process.exit(1);
  }
  if (seen.has(url)) {
    console.error(`POSTS.json entry ${index} repeats an earlier URL: ${url}`);
    process.exit(1);
  }
  seen.add(url);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(target, bytes);
