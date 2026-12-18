 // SPDX-License-Identifier: MIT
// Boost X entry dossier builder.
// Reads POSTS.json beside this file and writes the same list of post
// links to dossier.json, so the entry can be checked byte for byte.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

type Entry = { posts: string[] };

function loadEntry(): Entry {
  const raw = readFileSync(join(here, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw) as Partial<Entry>;
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  return { posts: parsed.posts.map(String) };
}

const entry = loadEntry();
for (const link of entry.posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(link)) {
    throw new Error(`not an X post link: ${link}`);
  }
}
const dossier = { posts: entry.posts, count: entry.posts.length };
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? here;
writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log(`wrote dossier.json with ${dossier.count} posts`);
