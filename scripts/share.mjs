// Draws the pictures shown when a page is shared. Needs Chrome.
//
//   node scripts/share.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FONT = "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2";

const cards = {
  home: {
    drawing: "home",
    portrait: true,
    title: "Patrick Ndizeye",
    line: "Software engineer and founder",
    points: ["ImpactMEL, reporting software for NGOs", "Compact, an email app for the Mac", "Machine learning that reads handwriting"],
  },
  impactmel: {
    drawing: "work",
    title: "ImpactMEL",
    line: "Reporting software that can say where every number came from",
    points: ["Founded by Patrick Ndizeye"],
  },
  compact: {
    drawing: "work",
    title: "Compact",
    line: "Email for the Mac that keeps each business in its own workspace",
    points: ["Built by Patrick Ndizeye"],
  },
  "civil-registration": {
    drawing: "work",
    title: "Handwritten records",
    line: "Machine learning that turns old paper registers into records people can use",
    points: ["Patrick Ndizeye, at AzulTech"],
  },
};

const work = mkdtempSync(join(tmpdir(), "share-"));
mkdirSync("public/share", { recursive: true });

for (const [name, { drawing, portrait, title, line, points }] of Object.entries(cards)) {
  const page = join(work, `${name}.html`);
  const shot = join(work, `${name}.png`);
  writeFileSync(
    page,
    `<!doctype html><meta charset="utf-8"><style>
      @font-face { font-family: S; src: url("file://${resolve(FONT)}"); font-weight: 400 900; }
      * { margin: 0; box-sizing: border-box; }
      body { width: 1200px; height: 630px; overflow: hidden; background: #fff; color: #141414; font-family: S; }
      .words { position: absolute; inset: 64px auto 64px 64px; width: 560px; display: flex; flex-direction: column; }
      h1 { font-size: 68px; line-height: 1.05; font-weight: 600; letter-spacing: -.025em; }
      p { margin-top: 20px; font-size: 36px; line-height: 1.25; }
      ul { margin-top: auto; padding: 0; list-style: none; font-size: 27px; line-height: 1.5; color: #4a4a4a; }
      .drawing { position: absolute; left: 600px; top: -60px; width: 760px; opacity: .55; }
      .portrait { position: absolute; right: 56px; bottom: 0; height: 540px; }
    </style>
    <div class="words"><h1>${title}</h1><p>${line}</p><ul>${points.map((p) => `<li>${p}</li>`).join("")}</ul></div>
    <img class="drawing" src="file://${resolve(`public/backgrounds/${drawing}.svg`)}"${portrait ? ' style="opacity:.3"' : ""}>
    ${portrait ? `<img class="portrait" src="file://${resolve("src/assets/patrick-cutout.png")}">` : ""}`
  );
  execFileSync(CHROME, [
    "--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=3000",
    `--user-data-dir=${join(work, "profile")}`, "--window-size=1200,630", `--screenshot=${shot}`, `file://${page}`,
  ], { stdio: "ignore" });
  const { width, height, size } = await sharp(shot).flatten({ background: "#fff" }).png({ palette: true, colours: portrait ? 128 : 32 }).toFile(`public/share/${name}.png`);
  console.log(`public/share/${name}.png ${width}x${height} ${(size / 1024).toFixed(0)} KB`);
}
