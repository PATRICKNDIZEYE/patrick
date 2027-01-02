// Lifts the portrait off its white studio backdrop, so it can sit on any
// page colour. Run it again if src/assets/patrick.png is replaced.
//
//   node scripts/portrait.mjs
import sharp from "sharp";

const BACKDROP = 253; // at least this bright, and reachable from the border: backdrop
const EDGE = 3; // pixels around the backdrop that get a soft edge

const { data, info } = await sharp("src/assets/patrick.png").greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;

// Flood in from the border through the bright backdrop.
const backdrop = new Uint8Array(w * h);
const queue = [];
const visit = (i) => {
  if (!backdrop[i] && data[i] >= BACKDROP) {
    backdrop[i] = 1;
    queue.push(i);
  }
};
for (let x = 0; x < w; x++) visit(x), visit((h - 1) * w + x);
for (let y = 0; y < h; y++) visit(y * w), visit(y * w + w - 1);
while (queue.length) {
  const i = queue.pop();
  const x = i % w;
  if (x > 0) visit(i - 1);
  if (x < w - 1) visit(i + 1);
  if (i >= w) visit(i - w);
  if (i < w * (h - 1)) visit(i + w);
}

// Small white pockets cut off from the border, such as a gap above the
// collar, are backdrop too when they sit right beside it.
for (let grew = true; grew; ) {
  grew = false;
  for (let y = EDGE; y < h - EDGE; y++) {
    for (let x = EDGE; x < w - EDGE; x++) {
      const i = y * w + x;
      if (backdrop[i] || data[i] < BACKDROP - 3) continue;
      if (backdrop[i - EDGE] || backdrop[i + EDGE] || backdrop[i - EDGE * w] || backdrop[i + EDGE * w]) {
        backdrop[i] = 1;
        grew = true;
      }
    }
  }
}

// Next to the backdrop, a pixel is a blend of the subject and white. Take the
// darkest neighbour as the subject's tone and work out how much of it shows.
const out = Buffer.alloc(w * h * 2);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let tone = data[i];
    let alpha = 255;
    if (backdrop[i]) alpha = 0;
    else {
      let near = false;
      let darkest = data[i];
      for (let dy = -EDGE; dy <= EDGE; dy++) {
        for (let dx = -EDGE; dx <= EDGE; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (backdrop[n]) near = true;
          else if (data[n] < darkest) darkest = data[n];
        }
      }
      if (near && darkest < 255) {
        alpha = Math.min(255, Math.round((255 * (255 - data[i])) / (255 - darkest)));
        // A pixel that is almost white is almost all backdrop, whatever is nearby.
        alpha = Math.min(alpha, Math.round((255 * (255 - data[i])) / 48));
        tone = darkest;
      }
    }
    out[i * 2] = tone;
    out[i * 2 + 1] = alpha;
  }
}

await sharp(out, { raw: { width: w, height: h, channels: 2 } }).png().toFile("src/assets/patrick-cutout.png");
console.log(`src/assets/patrick-cutout.png ${w}x${h}`);
