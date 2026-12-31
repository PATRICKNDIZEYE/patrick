// Draws the two line backgrounds as SVG, from their equations.
//
//   node scripts/backgrounds.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const TAU = Math.PI * 2;
const SIZE = 1000;

/** Turns a point around x, then y, and drops it onto the page with a little perspective. */
function camera(tilt, turn, zoom) {
  const [ct, st, cy, sy] = [Math.cos(tilt), Math.sin(tilt), Math.cos(turn), Math.sin(turn)];
  return ([x, y, z]) => {
    const a = cy * x + sy * z;
    const b = -sy * x + cy * z;
    const up = ct * y - st * b;
    const near = st * y + ct * b;
    const k = (5 / (5 - near)) * zoom * (SIZE / 2);
    return [SIZE / 2 + a * k, SIZE / 2 - up * k, near];
  };
}

/** Keeps only the points that change the line by more than a tenth of a unit. */
function simplify(points, tolerance = 0.12) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy);
  let far = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = [points[i][0] - a[0], points[i][1] - a[1]];
    const d = length < 1e-6 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / length;
    if (d > far) [far, at] = [d, i];
  }
  if (far < tolerance) return [a, b];
  return [...simplify(points.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(points.slice(at), tolerance)];
}

function write(name, lines, width) {
  const n = (v) => String(+v.toFixed(1));
  const d = lines
    .filter((line) => line.length > 1)
    .map((line) => simplify(line))
    .map((line) => {
      let [x, y] = [+line[0][0].toFixed(1), +line[0][1].toFixed(1)];
      let path = `M${n(x)} ${n(y)}l`;
      path += line.slice(1).map((p) => {
        const [dx, dy] = [+(p[0] - x).toFixed(1), +(p[1] - y).toFixed(1)];
        x += dx;
        y += dy;
        return `${n(dx)} ${n(dy)}`;
      }).join(" ");
      return path.replace(/ -/g, "-");
    })
    .join("");
  mkdirSync("public/backgrounds", { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}"><path d="${d}" fill="none" stroke="#000" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/></svg>\n`;
  writeFileSync(`public/backgrounds/${name}.svg`, svg);
  console.log(`${name}: ${lines.length} lines, ${(svg.length / 1024).toFixed(0)} KB`);
}

// A breather surface, engraved: lines along it and around it, with the hidden
// parts left out the way a draughtsman would.
function breather({ n, tilt, turn, zoom, around, along }) {
  const w = (n - 1) / n;
  const a = Math.sqrt(1 - w * w);
  const end = 4.3 / a;
  const scale = 0.9 * (a / 2);
  const look = camera(tilt, turn, zoom);
  const place = (s, t) => {
    const u = end * (0.45 * s + 0.55 * s ** 3);
    const v = t * TAU * n;
    const [c, h] = [Math.cosh(a * u), Math.sinh(a * u)];
    const [cw, sw] = [Math.cos(w * v), Math.sin(w * v)];
    const k = (2 * w * c) / (a * ((w * c) ** 2 + (a * sw) ** 2));
    return look([
      (-u + k * w * h) * scale,
      k * (-w * Math.cos(v) * cw - Math.sin(v) * sw) * scale,
      k * (-w * Math.sin(v) * cw + Math.cos(v) * sw) * scale,
    ]);
  };

  // Depth of the nearest surface at every point of the page.
  const res = 2;
  const wide = SIZE * res;
  const depth = new Float32Array(wide * wide).fill(-Infinity);
  const [rows, columns] = [420, 2600];
  let last = [];
  const fill = (p, q, r) => {
    const area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    if (Math.abs(area) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(p[0], q[0], r[0]) * res));
    const x1 = Math.min(wide - 1, Math.ceil(Math.max(p[0], q[0], r[0]) * res));
    const y0 = Math.max(0, Math.floor(Math.min(p[1], q[1], r[1]) * res));
    const y1 = Math.min(wide - 1, Math.ceil(Math.max(p[1], q[1], r[1]) * res));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const [px, py] = [x / res, y / res];
        const b = ((px - p[0]) * (r[1] - p[1]) - (py - p[1]) * (r[0] - p[0])) / area;
        const c = ((q[0] - p[0]) * (py - p[1]) - (q[1] - p[1]) * (px - p[0])) / area;
        if (b < 0 || c < 0 || b + c > 1) continue;
        const z = p[2] + b * (q[2] - p[2]) + c * (r[2] - p[2]);
        if (z > depth[y * wide + x]) depth[y * wide + x] = z;
      }
  };
  for (let i = 0; i <= rows; i++) {
    const row = Array.from({ length: columns + 1 }, (_, j) => place((i / rows) * 2 - 1, j / columns));
    if (i) for (let j = 0; j < columns; j++) {
      fill(last[j], last[j + 1], row[j]);
      fill(last[j + 1], row[j + 1], row[j]);
    }
    last = row;
  }
  const visible = ([x, y, z]) => {
    // A line on the edge of a fold touches the page behind it, so ask around.
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const [px, py] = [Math.round(x * res) + i, Math.round(y * res) + j];
        if (px < 0 || py < 0 || px >= wide || py >= wide) return true;
        if (z > depth[py * wide + px] - 0.012) return true;
      }
    return false;
  };

  const lines = [];
  const trace = (at, steps) => {
    let line = [];
    for (let i = 0; i <= steps; i++) {
      const p = at(i / steps);
      if (visible(p)) line.push(p);
      else {
        lines.push(line);
        line = [];
      }
    }
    lines.push(line);
  };
  for (let i = 0; i < around; i++) trace((t) => place(t * 2 - 1, i / around), 700);
  for (let i = 0; i <= along; i++) trace((t) => place((i / along) * 2 - 1, t), 5200);
  return lines.filter((line) => line.length > 3);
}

// The Hopf fibration as plain circles: every one is linked with every other.
function hopf({ tilt, turn, zoom, layers }) {
  const look = camera(tilt, turn, zoom);
  return layers.flatMap(({ height, rings }) =>
    Array.from({ length: rings }, (_, r) => {
      const shift = (r / rings) * TAU;
      return Array.from({ length: 361 }, (_, i) => {
        const t = (i / 360) * TAU;
        const k = 0.36 / (1 - Math.sin(height) * Math.sin(t + shift));
        return look([Math.cos(height) * Math.cos(t) * k, Math.sin(height) * Math.cos(t + shift) * k, Math.cos(height) * Math.sin(t) * k]);
      });
    })
  );
}

write("home", breather({ n: 7, tilt: 0.42, turn: 0.95, zoom: 0.98, around: 280, along: 34 }), 0.7);
write("work", hopf({ tilt: 0.95, turn: 0.3, zoom: 0.98, layers: [{ height: 0.86, rings: 72 }, { height: 0.45, rings: 36 }] }), 0.7);
