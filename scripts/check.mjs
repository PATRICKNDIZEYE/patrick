// Checks the built site: internal links and files exist, images have alt text, link previews are complete,
// and the copy follows the house rules (no dashes, no tech stacks).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const BASE = "/patrick";
const STACK = /\b(TypeScript|JavaScript|React|Node\.js|Postgres\w*|Python|Docker|Rust|SQLite|SwiftUI)\b/;
const problems = [];

const pages = readdirSync("dist", { recursive: true }).filter((f) => f.endsWith(".html"));
const html = new Map(pages.map((p) => [p, readFileSync(join("dist", p), "utf8")]));

function target(url) {
  const file = join("dist", decodeURIComponent(url.slice(BASE.length)) || "/");
  return existsSync(file) && statSync(file).isDirectory() ? join(file, "index.html") : file;
}

for (const [page, source] of html) {
  const urls = [...source.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)].map((m) => m[1]);
  for (const [, set] of source.matchAll(/\ssrcset="([^"]+)"/gi)) {
    urls.push(...set.split(",").map((s) => s.trim().split(" ")[0]));
  }
  for (const url of urls) {
    if (!url.startsWith("/")) continue;
    const [path, hash] = url.split("#");
    if (!path.startsWith(`${BASE}/`) || !existsSync(target(path))) problems.push(`${page}: broken link ${url}`);
    else if (hash && !readFileSync(target(path), "utf8").includes(`id="${hash}"`)) problems.push(`${page}: no #${hash}`);
  }
  for (const [img] of source.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(img)) problems.push(`${page}: image without alt text`);
  }
  const text = source.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ");
  if (/[–—]|&[mn]dash;/.test(text)) problems.push(`${page}: em or en dash in the copy`);
  const stack = text.replace(/<[^>]+>/g, " ").match(STACK);
  if (stack) problems.push(`${page}: names a technology (${stack[0]})`);
}

// Link previews: the picture must exist, be the size that apps expect, and be
// small enough for WhatsApp, which drops large ones.
const shared = new Set();
for (const [page, source] of html) {
  const tag = (name) => source.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];
  const about = tag("og:description") ?? "";
  if (about.length < 50 || about.length > 200) problems.push(`${page}: preview text is ${about.length} characters`);
  if ((tag("og:title") ?? "").length > 70) problems.push(`${page}: preview title is too long`);
  for (const name of ["og:url", "og:image:alt", "twitter:card"]) if (!tag(name)) problems.push(`${page}: no ${name}`);
  const image = tag("og:image");
  const file = image && target(new URL(image).pathname);
  if (!file || !existsSync(file)) {
    problems.push(`${page}: preview picture is missing`);
    continue;
  }
  shared.add(file);
  const { width, height } = await sharp(file).metadata();
  if (width !== 1200 || height !== 630) problems.push(`${page}: preview picture is ${width}x${height}`);
  if (statSync(file).size > 300_000) problems.push(`${page}: preview picture is over 300 KB`);
}
if (shared.size < 4) problems.push("Pages are sharing the same preview picture");

// The home page feed: every slide has a mark, in the same order.
const home = html.get("index.html") ?? "";
const slideIds = [...home.matchAll(/<section\b[^>]*>/g)]
  .filter(([tag]) => tag.includes("data-slide"))
  .map(([tag]) => tag.match(/\sid="([^"]+)"/)?.[1]);
const rail = home.match(/<nav class="rail"[\s\S]*?<\/nav>/)?.[0] ?? "";
const markIds = [...rail.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
if (!slideIds.length || slideIds.join() !== markIds.join()) {
  problems.push(`index.html: slides (${slideIds}) and marks (${markIds}) do not match`);
}

const notFound = html.get("404.html") ?? "";
if (!/<meta name="robots" content="noindex"/.test(notFound)) problems.push("404.html: missing noindex");
if (/<link rel="canonical"/.test(notFound)) problems.push("404.html: should not have a canonical link");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${pages.length} pages checked, no problems.`);
