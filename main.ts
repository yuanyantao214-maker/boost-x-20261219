// Boost entry hand-in: validate POSTS.json and copy it to the output dir.
// Spec: up to 4 public X post URLs from one account, never @makefunai's own.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts list");
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must list between 1 and 4 post URLs");
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
let handle: string | null = null;
const seen = new Set<string>();

for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post must be a URL string");
  }
  const cleaned = post.trim().replace(/\/+$/, "");
  const match = pattern.exec(cleaned);
  if (!match) {
    throw new Error(`bad link: ${post}`);
  }
  const owner = match[2].toLowerCase();
  if (owner === "makefunai") {
    throw new Error("house posts cannot be handed in");
  }
  if (handle === null) {
    handle = owner;
  } else if (handle !== owner) {
    throw new Error("all posts must come from one X account");
  }
  if (seen.has(match[3])) {
    throw new Error(`duplicate post: ${post}`);
  }
  seen.add(match[3]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);

for (const post of posts) {
  console.log(post);
}
console.log(`handed in ${posts.length} posts`);
