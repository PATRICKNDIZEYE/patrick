// Draws the case study artwork. The patterns follow imigongo, the
// raised geometric painting traditional to Rwanda.
//
// Each piece is a function that says, for any point, which ridge it is on, how
// far across that ridge it is, and its colour. The renderer raises the ridges,
// adds a slightly unsteady hand, and lights the surface from the top left.
//
//   node scripts/draw-art.mjs
import sharp from "sharp";

const W = 2160, H = 1080, SS = 2; // drawn at twice the size, then reduced
const BLACK = [31, 27, 25], WHITE = [236, 229, 215], RED = [158, 62, 35], CLAY = [190, 150, 112];

// Smooth value noise in 0..1.
const hash = (x, y) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const ease = (t) => t * t * (3 - 2 * t);
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const clamp = (v) => Math.min(1, Math.max(0, v));
const mod = (v, n) => ((v % n) + n) % n;
const wave = (x, period) => Math.abs(mod(x, period) / period - 0.5) * 2; // triangle, 0..1

// Turns a rising field into ridges of equal width.
const ridges = (f, colours) => {
  const k = Math.floor(f);
  return [f - k - 0.5, colours[mod(k, colours.length)]];
};

// ImpactMEL: many small figures around the one that has been approved.
function impactmel(x, y) {
  const dx = Math.abs(x - W / 2), dy = Math.abs(y - H / 2);
  const big = (dx + dy) / 30;
  if (big < 18) return ridges(18 - big, [BLACK, WHITE, BLACK, RED, RED, BLACK, WHITE, WHITE]);
  const cell = 180;
  const sx = Math.abs(mod(x - W / 2, cell) - cell / 2), sy = Math.abs(mod(y - H / 2, cell) - cell / 2);
  const small = (sx + sy) / 22.5;
  return small < 4 ? ridges(4 - small, [BLACK, BLACK, BLACK, CLAY]) : ridges(small - 4, [BLACK, BLACK, BLACK, BLACK]);
}

// Compact: four rooms that share walls and nothing else.
function compact(x, y) {
  const room = W / 4, wall = 27;
  const i = Math.min(3, Math.floor(x / room));
  const lx = x - i * room;
  const edge = Math.min(lx, room - lx, y, H - y);
  if (edge < wall) return [edge / wall - 0.5, BLACK];
  const cx = lx - room / 2, cy = y - H / 2;
  if (i === 0) return ridges((Math.abs(cx) + Math.abs(mod(cy, 360) - 180)) / 27, [RED, BLACK, WHITE, WHITE]);
  if (i === 1) return ridges((cy + wave(cx, 243) * 121) / 30, [WHITE, BLACK, BLACK, WHITE, CLAY]);
  if (i === 2) return ridges(Math.max(Math.abs(cx), Math.abs(mod(cy, 486) - 243)) / 27, [BLACK, RED, WHITE]);
  return ridges((Math.abs(cx) + cy) / 32, [WHITE, RED, BLACK, WHITE, BLACK]);
}

// Civil registration: loose handwriting on the left settles into order.
function civil(x, y) {
  const order = ease(clamp((x / W - 0.18) / 0.5));
  const row = 135;
  const hand =
    (noise(x / 95, y / 260) - 0.5) * 210 + (noise(x / 38 + 40, y / 190) - 0.5) * 70 + (noise(x / 420, 9) - 0.5) * 120;
  const pattern = wave(x, 270) * row;
  return ridges((y + hand * (1 - order) + pattern * order) / 27, [WHITE, WHITE, BLACK, RED, BLACK]);
}

async function draw(name, piece) {
  const w = W * SS, h = H * SS;
  const height = new Float32Array(w * h);
  const colour = Buffer.alloc(w * h * 3);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const px = i / SS, py = j / SS;
      const x = px + (noise(px / 70, py / 70) - 0.5) * 9 + (noise(px / 17, py / 17) - 0.5) * 2.4;
      const y = py + (noise(px / 70 + 50, py / 70) - 0.5) * 9 + (noise(px / 17 + 50, py / 17) - 0.5) * 2.4;
      const [u, paint] = piece(x, y);
      const across = Math.abs(u) * 2;
      const at = j * w + i;
      height[at] = Math.sqrt(1 - Math.min(1, across) ** 3) * 8 + noise(px / 5, py / 5) * 0.7 + noise(px / 1.6, py / 1.6) * 0.35;
      const wear = 0.93 + noise(px / 130, py / 130) * 0.1 + noise(px / 3, py / 3) * 0.04;
      for (let c = 0; c < 3; c++) colour[at * 3 + c] = Math.min(255, paint[c] * wear);
    }
  }
  const out = Buffer.alloc(w * h * 3);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const at = j * w + i;
      const dx = height[j * w + Math.min(w - 1, i + 1)] - height[j * w + Math.max(0, i - 1)];
      const dy = height[Math.min(h - 1, j + 1) * w + i] - height[Math.max(0, j - 1) * w + i];
      const light = (0.5 * dx + 0.62 * dy + 1.25) / Math.sqrt(dx * dx + dy * dy + 1) / 1.25;
      const groove = 0.45 + 0.55 * clamp(height[at] / 5);
      const shade = Math.min(1.22, 0.42 + 0.58 * Math.max(0, light)) * groove;
      const shine = Math.max(0, light - 1) * 26;
      for (let c = 0; c < 3; c++) out[at * 3 + c] = Math.min(255, colour[at * 3 + c] * shade + shine);
    }
  }
  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .resize(W, H)
    .webp({ quality: 84 })
    .toFile(`src/assets/art-${name}.webp`);
  console.log(`src/assets/art-${name}.webp`);
}

await draw("impactmel", impactmel);
await draw("compact", compact);
await draw("civil-registration", civil);
