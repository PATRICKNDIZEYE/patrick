// Checks the built site: internal links and files exist, images have alt text,
// and the copy follows the house rules (no dashes, no tech stacks).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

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

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${pages.length} pages checked, no problems.`);
