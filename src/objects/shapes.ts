// The mathematics. Each shape fills in points and normals for one setting of
// its slider. The viewer does the rest. Everything fits in a ball of radius 1.

export interface Mesh {
  position: Float32Array;
  normal: Float32Array;
  /** 0 is pale, 1 is ink. */
  tone: Float32Array;
  index: Uint32Array;
}

/** The one number in the equation that visitors can change. */
export interface Dial {
  min: number;
  max: number;
  step: number;
  start: number;
  /** How the number is written in the equation. */
  write(value: number): string;
}

export interface Shape {
  dial: Dial;
  /** What is true of the shape as last built, in a few words. */
  facts(value: number): string;
  /** Returns the same arrays each time unless the number of points changes. */
  at(value: number): Mesh;
  /** Points on a sphere to choose from, for the shape that has them. */
  sources?: { latitude: number; longitude: number }[];
  /** Starting orientation: turn around x, then y. */
  pose: [number, number];
  /** Points further from the centre than this are cut away. */
  clip?: number;
  /** Whether the back of the surface is the opposite tone. */
  twoTone?: boolean;
  /** The slider only recolours, so the light on it stays true. */
  still?: boolean;
  /** Drawn dark on a light page and light on a dark one. */
  contrast?: boolean;
}

const TAU = Math.PI * 2;

function empty(points: number, triangles: number): Mesh {
  return {
    position: new Float32Array(points * 3),
    normal: new Float32Array(points * 3),
    tone: new Float32Array(points),
    index: new Uint32Array(triangles * 3),
  };
}

function setNormal(out: Float32Array, i: number, x: number, y: number, z: number) {
  const l = Math.hypot(x, y, z) || 1;
  out[i] = x / l;
  out[i + 1] = y / l;
  out[i + 2] = z / l;
}

// The breather: a surface whose curvature is the same negative number
// wherever it is smooth, from a solution of the sine-Gordon equation. It closes up only when the ratio
// below is a fraction, so each whole number gives a different object.
export function breather(): Shape {
  const long = 150;
  const most = 760;
  const mesh = empty((long + 1) * (most + 1), long * most * 2);
  let f = 0;
  for (let i = 0; i < long; i++) {
    for (let j = 0; j < most; j++) {
      const a = i * (most + 1) + j;
      const b = a + most + 1;
      mesh.index.set([a, a + 1, b, a + 1, b + 1, b], f);
      f += 6;
    }
  }

  return {
    dial: { min: 3, max: 14, step: 1, start: 6, write: String },
    // The bulge repeats every pi / w, and the seam meets after n full turns.
    facts: (n) => `Frequency ${n - 1}/${n}. ${2 * (n - 1)} lobes. The seam closes after ${n} turns.`,
    pose: [0.42, 0.9],
    twoTone: true,
    at(value) {
      const q = Math.round(value);
      const w = (q - 1) / q;
      const a = Math.sqrt(1 - w * w);
      const end = 4.3 / a;
      // The formula splits into parts that depend on u or v alone, so those
      // are worked out once per row and column. The offsets give slopes.
      const h = 0.0015;
      const offsets = [0, h, -h];
      const columns = offsets.map((by) =>
        Float64Array.from({ length: (most + 1) * 3 }, (_, n) => {
          const v = (Math.floor(n / 3) / most) * TAU * q + by;
          const [cw, sw] = [Math.cos(w * v), Math.sin(w * v)];
          if (n % 3 === 0) return (a * sw) ** 2;
          if (n % 3 === 1) return -w * Math.cos(v) * cw - Math.sin(v) * sw;
          return -w * Math.sin(v) * cw + Math.cos(v) * sw;
        })
      );
      const point = (u: number, c: number, s: number, column: Float64Array, j: number, out: number[]) => {
        const d = a * ((w * c) ** 2 + column[j * 3]);
        const k = (2 * w * c) / d;
        out[0] = -u + k * w * s;
        out[1] = k * column[j * 3 + 1];
        out[2] = k * column[j * 3 + 2];
      };
      // The widest point is on the middle ring.
      const scale = 0.9 / (2 / a);
      const [p, pu, pv] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      const [mu, mv] = [[0, 0, 0], [0, 0, 0]];
      for (let i = 0, n = 0; i <= long; i++) {
        const t = (i / long) * 2 - 1;
        const u = end * (0.45 * t + 0.55 * t * t * t);
        const [c, cu, cm] = offsets.map((by) => Math.cosh(a * (u + by)));
        const [s, su, sm] = offsets.map((by) => Math.sinh(a * (u + by)));
        for (let j = 0; j <= most; j++, n++) {
          point(u, c, s, columns[0], j, p);
          point(u + h, cu, su, columns[0], j, pu);
          point(u - h, cm, sm, columns[0], j, mu);
          point(u, c, s, columns[1], j, pv);
          point(u, c, s, columns[2], j, mv);
          const o = n * 3;
          for (let k = 0; k < 3; k++) {
            mesh.position[o + k] = p[k] * scale;
            pu[k] -= mu[k];
            pv[k] -= mv[k];
          }
          setNormal(mesh.normal, o, pv[1] * pu[2] - pv[2] * pu[1], pv[2] * pu[0] - pv[0] * pu[2], pv[0] * pu[1] - pv[1] * pu[0]);
        }
      }
      return mesh;
    },
  };
}

/** Sweeps a round tube along closed curves, carrying the frame without twist. */
function tubes(curves: number, along: number, around: number) {
  const mesh = empty(curves * (along + 1) * (around + 1), curves * along * around * 2);
  let f = 0;
  for (let c = 0; c < curves; c++) {
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < around; j++) {
        const a = (c * (along + 1) + i) * (around + 1) + j;
        const b = a + around + 1;
        mesh.index.set([a, a + 1, b, a + 1, b + 1, b], f);
        f += 6;
      }
    }
  }
  const path = new Float32Array((along + 1) * 4); // x, y, z, radius
  const frame = [0, 0, 0];

  function sweep(curve: number) {
    const get = (i: number, k: number) => path[((i + along) % along) * 4 + k];
    const tangent = (i: number) => {
      const t = [0, 1, 2].map((k) => get(i + 1, k) - get(i - 1, k));
      const l = Math.hypot(t[0], t[1], t[2]) || 1;
      return t.map((x) => x / l);
    };
    const settle = (t: number[]) => {
      const d = frame[0] * t[0] + frame[1] * t[1] + frame[2] * t[2];
      for (let k = 0; k < 3; k++) frame[k] -= d * t[k];
      const l = Math.hypot(frame[0], frame[1], frame[2]) || 1;
      for (let k = 0; k < 3; k++) frame[k] /= l;
    };
    const t0 = tangent(0);
    const least = t0.map(Math.abs).indexOf(Math.min(...t0.map(Math.abs)));
    frame.fill(0);
    frame[least] = 1;
    let o = curve * (along + 1) * (around + 1) * 3;
    for (let i = 0; i <= along; i++) {
      const t = tangent(i);
      settle(t);
      const side = [t[1] * frame[2] - t[2] * frame[1], t[2] * frame[0] - t[0] * frame[2], t[0] * frame[1] - t[1] * frame[0]];
      const r = get(i, 3);
      for (let j = 0; j <= around; j++, o += 3) {
        const a = (j / around) * TAU;
        for (let k = 0; k < 3; k++) {
          const n = Math.cos(a) * frame[k] + Math.sin(a) * side[k];
          mesh.normal[o + k] = n;
          mesh.position[o + k] = get(i, k) + n * r;
        }
      }
    }
  }
  return { mesh, path, sweep, ring: (along + 1) * (around + 1) };
}

// The Hopf fibration. Each point on an ordinary sphere owns one circle on the
// sphere in four dimensions. Projected into three, every circle links every
// other exactly once.
export function hopf(): Shape {
  const layers = [
    { height: 0.3, rings: 8, arc: 1 },
    { height: 0.6, rings: 12, arc: 1 },
    { height: 0.86, rings: 18, arc: 1 },
  ];
  // Where each ring comes from on the ordinary sphere, in degrees.
  const sources = layers.flatMap(({ height, rings, arc }) =>
    Array.from({ length: rings }, (_, r) => ({
      latitude: 90 - (2 * height * 360) / TAU,
      longitude: ((((r / rings) * arc + (height * 2) / TAU) * 360 + 180) % 360) - 180,
    }))
  );
  const total = layers.reduce((sum, l) => sum + l.rings, 0);
  const along = 180;
  const { mesh, path, sweep, ring } = tubes(total, along, 14);
  let curve = 0;
  for (const { height, rings, arc } of layers) {
    for (let r = 0; r < rings; r++, curve++) {
      const turn = (r / rings) * TAU * arc + height * 2;
      for (let i = 0; i <= along; i++) {
        const t = (i / along) * TAU;
        const w = Math.sin(height) * Math.sin(t + turn);
        const k = 0.36 / (1 - w);
        path[i * 4] = Math.cos(height) * Math.cos(t) * k;
        path[i * 4 + 1] = Math.sin(height) * Math.cos(t + turn) * k;
        path[i * 4 + 2] = Math.cos(height) * Math.sin(t) * k;
        // Projection stretches space, and the tube with it.
        path[i * 4 + 3] = 0.028 * k ** 0.75;
      }
      sweep(curve);
    }
  }
  let last = -1;
  return {
    dial: { min: 0, max: total - 1, step: 1, start: 28, write: (ring) => String(ring + 1) },
    sources,
    facts(ring) {
      const { latitude, longitude } = sources[ring];
      const north = `${Math.abs(latitude).toFixed(0)}°\u00a0${latitude < 0 ? "S" : "N"}`;
      const east = `${Math.abs(longitude).toFixed(0)}°\u00a0${longitude < 0 ? "W" : "E"}`;
      return `Ring ${ring + 1} of ${total} is everything that lands on the point ${north}, ${east}.`;
    },
    pose: [0.75, 0.3],
    still: true,
    contrast: true,
    at(value) {
      const chosen = Math.min(total - 1, Math.floor(value));
      if (chosen !== last) {
        mesh.tone.fill(0);
        mesh.tone.fill(1, chosen * ring, (chosen + 1) * ring);
        last = chosen;
      }
      return mesh;
    },
  };
}

// sin x cos y + sin y cos z + sin z cos x = level. One unbroken wall that
// divides space into two halves. Neither half can reach the other.
export function gyroid(): Shape {
  const size = 84;
  const reach = 1.04;
  const wave = 7.2;
  const step = (reach * 2) / (size - 1);
  const sin = new Float32Array(size);
  const cos = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    sin[i] = Math.sin((i * step - reach) * wave);
    cos[i] = Math.cos((i * step - reach) * wave);
  }
  const field = new Float32Array(size ** 3);
  const slot = new Int32Array(size ** 3);
  const [dx, dy] = [size * size, size];
  // Only cells near the ball matter. Listing them once saves half the work.
  const near: number[] = [];
  for (let x = 0; x < size - 1; x++)
    for (let y = 0; y < size - 1; y++)
      for (let z = 0; z < size - 1; z++) {
        const far = Math.hypot((x + 0.5) * step - reach, (y + 0.5) * step - reach, (z + 0.5) * step - reach);
        if (far < 1 + step * 1.8) near.push(x * dx + y * dy + z);
      }
  const cells = Int32Array.from(near);
  const within = near.filter((i) => {
    const [x, y, z] = [Math.floor(i / dx), Math.floor(i / dy) % size, i % size];
    return Math.hypot(x * step - reach, y * step - reach, z * step - reach) < 1;
  });
  let share = 0.5; // of the ball, on the side where the left of the equation is below c
  const position = new Float32Array(cells.length * 3);
  const normal = new Float32Array(cells.length * 3);
  const index = new Uint32Array(cells.length * 18);

  return {
    dial: { min: -0.9, max: 0.9, step: 0.01, start: 0, write: (c) => (c < 0 ? `\u2212${(-c).toFixed(2)}` : c.toFixed(2)) },
    facts: () => `The black side holds ${(share * 100).toFixed(1)}% of the ball, the pale side ${(100 - share * 100).toFixed(1)}%.`,
    pose: [0.45, 0.65],
    clip: 1,
    twoTone: true,
    at(level) {
      for (let x = 0, i = 0; x < size; x++)
        for (let y = 0; y < size; y++) {
          const flat = sin[x] * cos[y] - level;
          for (let z = 0; z < size; z++, i++) field[i] = flat + sin[y] * cos[z] + sin[z] * cos[x];
        }
      let below = 0;
      for (const i of within) if (field[i] < 0) below++;
      share = below / within.length;
      slot.fill(-1);

      // One point in every cell the surface crosses, then pulled onto it.
      let points = 0;
      for (const i of cells) {
        const first = field[i] < 0;
        if (
          first === field[i + 1] < 0 && first === field[i + dy] < 0 && first === field[i + dy + 1] < 0 &&
          first === field[i + dx] < 0 && first === field[i + dx + 1] < 0 && first === field[i + dx + dy] < 0 &&
          first === field[i + dx + dy + 1] < 0
        ) continue;
        let x = ((Math.floor(i / dx) + 0.5) * step - reach) * wave;
        let y = (((Math.floor(i / dy) % size) + 0.5) * step - reach) * wave;
        let z = (((i % size) + 0.5) * step - reach) * wave;
        let [gx, gy, gz] = [0, 0, 1];
        for (let pass = 0; pass < 3; pass++) {
          const [sx, cx, sy, cy, sz, cz] = [Math.sin(x), Math.cos(x), Math.sin(y), Math.cos(y), Math.sin(z), Math.cos(z)];
          gx = cx * cy - sz * sx;
          gy = cy * cz - sx * sy;
          gz = cz * cx - sy * sz;
          const m = (sx * cy + sy * cz + sz * cx - level) / (gx * gx + gy * gy + gz * gz + 0.05);
          x -= gx * m;
          y -= gy * m;
          z -= gz * m;
        }
        const o = points * 3;
        position[o] = x / wave;
        position[o + 1] = y / wave;
        position[o + 2] = z / wave;
        setNormal(normal, o, gx, gy, gz);
        slot[i] = points++;
      }

      // Join the four cells around every edge the surface crosses.
      let f = 0;
      const join = (i: number, along: number, u: number, v: number) => {
        const inside = field[i] < 0;
        if (inside === field[i + along] < 0) return;
        const [a, b, c, d] = [slot[i - u - v], slot[i - v], slot[i], slot[i - u]];
        if (a < 0 || b < 0 || c < 0 || d < 0) return;
        index[f++] = a;
        index[f++] = inside ? b : c;
        index[f++] = inside ? c : b;
        index[f++] = a;
        index[f++] = inside ? c : d;
        index[f++] = inside ? d : c;
      };
      for (const i of cells) {
        if (slot[i] < 0 || i < dx + dy + 1) continue;
        join(i, dx, dy, 1);
        join(i, dy, 1, dx);
        join(i, 1, dx, dy);
      }
      return {
        position: position.subarray(0, points * 3),
        normal: normal.subarray(0, points * 3),
        tone: new Float32Array(points),
        index: index.subarray(0, f),
      };
    },
  };
}

// A line wound 3 times around a ring and 8 times through it, plus a handful of
// loose waves that fade as the noise is turned down.
export function knot(): Shape {
  const along = 900;
  const { mesh, path, sweep } = tubes(1, along, 20);
  const waves = [
    [2, 0.30, 0.7, 2.1, 4.0], [4, 0.22, 3.9, 0.4, 1.7], [5, 0.20, 1.2, 5.1, 3.3],
    [7, 0.13, 5.5, 2.9, 0.2], [11, 0.07, 2.4, 1.1, 5.8], [17, 0.03, 0.9, 4.4, 2.6],
  ];
  return {
    dial: { min: 0, max: 1, step: 0.01, start: 0, write: (noise) => noise.toFixed(2) },
    facts: (noise) =>
      noise === 0
        ? "One closed line, 3 times around and 8 times through. Any drawing of it needs at least 16 crossings."
        : `Six random waves added at ${Math.round(noise * 100)}% strength. The 3 and the 8 are still in there.`,
    pose: [1.15, 0.2],
    contrast: true,
    at(loose) {
      for (let i = 0; i <= along; i++) {
        const t = (i / along) * TAU;
        const r = 0.62 + 0.27 * Math.cos(8 * t);
        const q = [r * Math.cos(3 * t), 0.27 * Math.sin(8 * t), r * Math.sin(3 * t)];
        for (const [k, size, a, b, c] of waves) {
          q[0] += loose * size * Math.sin(k * t + a);
          q[1] += loose * size * Math.sin(k * t + b);
          q[2] += loose * size * Math.sin(k * t + c);
        }
        const far = Math.hypot(q[0], q[1], q[2]);
        const keep = far > 0.75 ? (0.75 + 0.2 * Math.tanh((far - 0.75) / 0.2)) / far : 1;
        path.set([q[0] * keep, q[1] * keep, q[2] * keep, 0.052], i * 4);
      }
      sweep(0);
      return mesh;
    },
  };
}

export const shapes = { breather, hopf, gyroid, knot };
export type ShapeName = keyof typeof shapes;
