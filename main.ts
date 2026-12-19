// Boost hand-in, Dec 19 round (bounty boost-x-daily-20261218-2000).
// The entry is four quote posts on X, each answering a different
// @makefunai pool post at or above the floor post. This program
// guards the hand-in list: it reads POSTS.json, sanity-checks
// every link, copies the file to the output directory unchanged,
// and prints each link on its own line so the log shows what was
// handed in.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINK = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})$/;

function envOr(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value ? value : fallback;
}

function loadPosts(dir: string): { raw: string; links: string[] } {
  const raw = readFileSync(join(dir, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json needs a posts array");
  }
  const links = parsed.posts.map((item, i) => {
    if (typeof item !== "string" || !item.trim()) {
      throw new Error(`posts[${i}] is not a link`);
    }
    return item.trim();
  });
  return { raw, links };
}

function validate(links: string[]): void {
  if (links.length < 1 || links.length > 4) {
    throw new Error(`want 1-4 posts, got ${links.length}`);
  }
  const ids = new Set<string>();
  let author = "";
  for (const link of links) {
    const m = LINK.exec(link);
    if (!m) throw new Error(`bad link: ${link}`);
    const handle = m[1].toLowerCase();
    if (handle === "makefunai") throw new Error("house post listed");
    if (!author) author = handle;
    if (handle !== author) throw new Error("mixed authors");
    if (ids.has(m[2])) throw new Error(`duplicate post ${m[2]}`);
    ids.add(m[2]);
  }
  // X ids grow with time, so the list should read in posting
  // order and span less than a day; anything else means a
  // paste mix-up while assembling the hand-in.
  const numericIds = links.map((link) => BigInt(LINK.exec(link)![2]));
  for (let i = 1; i < numericIds.length; i++) {
    if (numericIds[i] <= numericIds[i - 1]) {
      throw new Error("posts out of posting order");
    }
  }
  const spanSeconds =
    Number((numericIds[numericIds.length - 1] - numericIds[0]) >> 22n) / 1000;
  if (spanSeconds > 86400) throw new Error("posts span over a day");
}

const root = envOr("MAKEFUN_BOT_DIR", ".");
const { raw, links } = loadPosts(root);
validate(links);
if (!links.length) throw new Error("no posts to hand in");
const outDir = envOr("MAKEFUN_OUTPUT_DIR", "/output");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw, "utf8");
for (const link of links) console.log(link);
console.log(`handed in ${links.length} posts`);
