// Shapes. Each returns the distance from p to the surface.
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float ball(vec3 p, float r) { return length(p) - r; }
float drum(vec3 p, float r, float h, float e) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
float ring(vec3 p, float R, float r) { return length(vec2(length(p.xy) - R, p.z)) - r; }
float cone(vec3 p, float r, float h) {
  vec2 q = vec2(length(p.xz), p.y), e = vec2(r, -h);
  vec2 a = q - e * clamp(dot(q, e) / dot(e, e), 0., 1.), b = q - vec2(clamp(q.x, 0., r), -h);
  float s = max(q.x * h + q.y * r, -(q.y + h));
  return sqrt(min(dot(a, a), dot(b, b))) * sign(s) - .03;
}
// A doorway: a slab with a round-topped opening. Its feet stand on y = 0.
float slot(vec2 p, float w, float h) { p.y -= h; return p.y > 0. ? length(p) - w : abs(p.x) - w; }
float arch(vec3 p, float w, float h, float t, float d) {
  float a = max(slot(p.xy, w + t, h), -slot(p.xy, w, h));
  vec2 q = vec2(max(a, -p.y), abs(p.z) - d) + .035;
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - .035;
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float rnd(float n) { return fract(sin(n * 91.345) * 47453.5453); }

void put(inout vec2 s, float d, float id) { if (d < s.x) s = vec2(d, id); }

// Colours. Each scene has a ground and shares the rest.
const float GROUND = 0., CREAM = 1., INK = 2., RED = 3., BLUE = 4., YELLOW = 5., GREEN = 6., PINK = 7., BRASS = 8.;

// Floor that curves up into a wall, like a photographer's backdrop.
float backdrop(vec3 p, float back, float bend) { vec2 q = bend - vec2(p.y, p.z + back); return bend - length(max(q, 0.)) - min(max(q.x, q.y), 0.); }

#if SCENE == 0
// Home: many kinds of things, held in balance by one hand.
const vec3 EYE = vec3(1.6, 4.3, 15.), AIM = vec3(.12, 3.18, 0.); const float ZOOM = 4.05; const vec3 WALL = vec3(.42, .47, .50);
vec2 scene(vec3 p) {
  vec2 s = vec2(backdrop(p, 1.9, 1.2), GROUND);
  put(s, max(drum(p.xzy, 1.05, .8, .05), -p.y), INK);
  vec3 q = p - vec3(0., 1.05, 0.); q.xy = turn(-.03) * q.xy; q.y -= .11;
  put(s, box(q, vec3(2.95, .11, .7), .04), CREAM); q.y -= .11;
  // left: a ball with a slab, a cup and a small ball on top
  put(s, ball(q - vec3(-2.05, .78, 0.), .78), RED);
  put(s, box(q - vec3(-2.05, 1.63, 0.), vec3(.72, .07, .5), .03), CREAM);
  put(s, drum(q - vec3(-2.3, 2.02, 0.), .3, .32, .03), BLUE);
  put(s, ball(q - vec3(-2.3, 2.6, 0.), .26), BRASS);
  put(s, box(q - vec3(-1.68, 1.98, 0.), vec3(.2, .28, .3), .03), YELLOW);
  // middle: arches carrying a beam, and a tower on the beam
  put(s, arch(q - vec3(-.55, 0., .05), .3, .72, .27, .42), BLUE);
  put(s, ball(q - vec3(-.55, .27, .1), .27), CREAM);
  put(s, arch(q - vec3(.68, 0., .05), .3, .72, .27, .42), PINK);
  put(s, drum(q - vec3(.68, .36, .1), .17, .36, .03), INK);
  put(s, box(q - vec3(.07, 1.41, 0.), vec3(1.32, .11, .52), .04), YELLOW);
  put(s, ring(q - vec3(-.62, 2.15, 0.), .45, .18), GREEN);
  put(s, ball(q - vec3(-.62, 2.15, 0.), .2), RED);
  put(s, box(q - vec3(.3, 2.0, 0.), vec3(.3, .48, .34), .03), CREAM);
  put(s, box(q - vec3(-.12, 2.87, 0.), vec3(1.08, .08, .42), .03), INK);
  put(s, cone(q - vec3(-.72, 4.02, 0.), .36, 1.07), CREAM);
  { vec3 f = q - vec3(.4, 2.95, 0.); put(s, max(max(drum(f.xzy, .6, .3, .03), .28 - length(f.xy)), -f.y), RED); }
  put(s, ball(q - vec3(.4, 3.79, 0.), .24), YELLOW);
  put(s, drum(q - vec3(.98, 1.95, .05), .2, .43, .03), BLUE);
  // right: steps, with something waiting at the top
  for (int i = 0; i < 5; i++) { float f = float(i), h = .15 * (f + 1.); put(s, box(q - vec3(1.5 + f * .28, h, 0.), vec3(.142, h, .5), .015), f == 4. ? GREEN : CREAM); }
  put(s, ball(q - vec3(2.62, 1.74, 0.), .24), INK);
  return s;
}
#elif SCENE == 1
// ImpactMEL: a crowd of small figures, a climb with two gates, and one that counts.
const vec3 EYE = vec3(-4.4, 5.2, 13.), AIM = vec3(-.1, 1.5, .1); const float ZOOM = 3.75; const vec3 WALL = vec3(.05, .15, .11);
vec2 scene(vec3 p) {
  vec2 s = vec2(backdrop(p, 4., 2.), GROUND);
  for (int i = 0; i < 6; i++) { float f = float(i), h = .19 * (f + 1.); put(s, box(p - vec3(-.9 + f * .62, h, 0.), vec3(.312, h, 1.2), .02), CREAM); }
  put(s, box(p - vec3(4.5, 1.14, 0.), vec3(2.0, 1.14, 1.2), .02), CREAM);
  put(s, arch((p - vec3(.34, 1.14, 0.)).zyx, .52, .68, .2, .2), RED);
  put(s, arch((p - vec3(2.2, 2.28, 0.)).zyx, .52, .68, .2, .2), YELLOW);
  put(s, drum(p - vec3(3.45, 2.38, 0.), .5, .1, .03), INK);
  put(s, ball(p - vec3(3.45, 3.02, 0.), .55), BRASS);
  // the crowd: one ball per cell, jostling, with a second layer resting on it
  float row = clamp(floor(p.z / .39 + .5), -8., 12.);
  for (int j = -1; j <= 1; j++) {
    float z = clamp(row + float(j), -8., 12.), shift = mod(z, 2.) * .5, x = floor(p.x / .45 - shift + .5);
    float last = -4. - floor(rnd(z * 3.7) * 2.6);
    for (int i = -1; i <= 1; i++) {
      vec2 c = vec2(min(x + float(i), last), z);
      float n = c.x * 13. + c.y * 57., r = .14 + .1 * rnd(n + 3.);
      vec2 o = vec2((c.x + shift) * .45, c.y * .39) + (vec2(rnd(n), rnd(n + 1.)) - .5) * .13;
      float pick = rnd(n + 7.), id = pick > .94 ? RED : pick > .9 ? YELLOW : pick > .78 ? INK : pick > .7 ? PINK : CREAM;
      put(s, ball(p - vec3(o.x, r, o.y), r), id);
    }
  }
  put(s, ball(p - vec3(-.3, .95, .1), .19), CREAM);
  put(s, ball(p - vec3(.98, 1.71, -.05), .19), CREAM);
  return s;
}
#elif SCENE == 2
// Compact: one box, four rooms, nothing shared.
const vec3 EYE = vec3(2.4, 13.5, 8.2), AIM = vec3(.06, .5, .12); const float ZOOM = 4.35; const vec3 WALL = vec3(.05, .10, .30);
vec2 scene(vec3 p) {
  vec2 s = vec2(backdrop(p, 9., 3.), GROUND);
  float x = clamp(floor(p.x / 2.06 + 2.), 0., 3.);
  vec3 c = vec3(p.x - (x - 1.5) * 2.06, p.y, p.z);
  float shell = box(p - vec3(0., .62, 0.), vec3(4.22, .62, 1.72), .06);
  put(s, max(shell, -box(c - vec3(0., 1.16, 0.), vec3(.95, 1., 1.56), .04)), CREAM);
  put(s, box(c - vec3(0., .17, 0.), vec3(.96, .02, 1.57), .01), x == 0. ? RED : x == 1. ? YELLOW : x == 2. ? GREEN : PINK);
  vec3 q = c - vec3(0., .19, 0.), a;
  if (x == 0.) {
    put(s, ball(q - vec3(-.2, .66, -.75), .66), CREAM); put(s, ball(q - vec3(.48, .36, .22), .36), INK);
    put(s, ball(q - vec3(-.42, .3, .45), .3), RED); put(s, ball(q - vec3(.12, .2, .92), .2), BRASS); put(s, ball(q - vec3(-.55, .16, 1.15), .16), CREAM); put(s, ball(q - vec3(.62, .22, 1.12), .22), PINK);
  } else if (x == 1.) {
    a = q - vec3(-.1, .52, -.8); a.xz = turn(.3) * a.xz; put(s, box(a, vec3(.52), .03), BLUE);
    a = q - vec3(0., 1.26, -.8); a.xz = turn(-.3) * a.xz; put(s, box(a, vec3(.28, .22, .28), .03), CREAM);
    a = q - vec3(.36, .3, .32); a.xz = turn(.6) * a.xz; put(s, box(a, vec3(.3), .03), INK);
    a = q - vec3(-.42, .2, .62); a.xz = turn(-.4) * a.xz; put(s, box(a, vec3(.24, .2, .5), .03), CREAM);
    a = q - vec3(.4, .16, 1.12); a.xz = turn(.1) * a.xz; put(s, box(a, vec3(.36, .16, .2), .03), RED);
  } else if (x == 2.) {
    put(s, cone(q - vec3(-.15, 1.6, -.75), .62, 1.57), CREAM); put(s, cone(q - vec3(.5, .95, .05), .36, .92), YELLOW);
    put(s, cone(q - vec3(-.42, .7, .5), .33, .67), INK); put(s, cone(q - vec3(.3, .5, .95), .3, .47), CREAM); put(s, cone(q - vec3(-.5, .34, 1.2), .2, .31), RED);
  } else {
    a = q - vec3(0., .18, -.68); put(s, ring(a.xzy, .6, .18), RED); a.y -= .32; put(s, ring(a.xzy, .47, .15), CREAM); a.y -= .27; put(s, ring(a.xzy, .35, .12), BLUE);
    a = q - vec3(.3, .52, .55); a.xz = turn(.5) * a.xz; put(s, ring(a, .37, .15), YELLOW);
    a = q - vec3(-.42, .12, .75); put(s, ring(a.xzy, .3, .12), INK); a = q - vec3(.3, .09, 1.2); put(s, ring(a.xzy, .2, .09), CREAM);
  }
  // Never step past the neighbouring room, whose contents are not measured here.
  float side = 1.03 - abs(c.x);
  if (side > 0. && p.y < 2.2) s.x = min(s.x, side + .06);
  return s;
}
#else
// Handwritten records: loose paper, stack by stack, becomes a file.
const vec3 EYE = vec3(-4.4, 4.7, 13.), AIM = vec3(-.05, 1.22, 0.); const float ZOOM = 3.7; const vec3 WALL = vec3(.50, .23, .035);
const float SHEET = .058, GAP = 2.02;
vec2 scene(vec3 p) {
  vec2 s = vec2(backdrop(p, 4., 2.), GROUND);
  float near = clamp(floor(p.x / GAP + 2.5), 0., 4.);
  for (int a = -1; a <= 1; a++) {
    float i = near + float(a); if (i < 0. || i > 4.) continue;
    float tall = 20. + i * 7., mess = pow(1. - i / 4., 1.3);
    vec3 c = p - vec3((i - 2.) * GAP, 0., 0.);
    // sheets sag and lift at the corners, less so as the stacks get tidier
    float sag = mess * .05 * (sin(c.x * 2.3 + i) + cos(c.z * 1.9 + i * 2.));
    float layer = clamp(floor((c.y - sag) / SHEET), 0., tall - 1.);
    for (int b = -2; b <= 2; b++) {
      float k = layer + float(b); if (k < 0. || k >= tall) continue;
      float n = i * 37. + k * 5.; vec3 q = c; q.y -= (k + .5) * SHEET + sag * min(1., k * .2);
      q.xz -= (vec2(rnd(n), rnd(n + 1.)) - .5) * vec2(.5, .75) * mess;
      q.xz = turn((rnd(n + 2.) - .5) * 1.3 * mess) * q.xz;
      float pick = rnd(n + 4.);
      float id = i == 4. ? (k == tall - 1. ? RED : CREAM) : pick > .93 ? RED : pick > .87 ? BLUE : pick > .82 ? INK : pick > .76 ? PINK : CREAM;
      put(s, box(q, vec3(.7, SHEET * .4, .95), .008), id);
    }
  }
  put(s, ball(p - vec3(2. * GAP, 48. * SHEET + .3, 0.), .3), BRASS);
  return s;
}
#endif

vec3 paint(float id) {
  if (id == CREAM) return vec3(.86, .82, .74);
  if (id == INK) return vec3(.035, .036, .042);
  if (id == RED) return vec3(.74, .115, .055);
  if (id == BLUE) return vec3(.06, .16, .50);
  if (id == YELLOW) return vec3(.86, .50, .06);
  if (id == GREEN) return vec3(.07, .26, .17);
  if (id == PINK) return vec3(.84, .46, .42);
  if (id == BRASS) return vec3(.95, .66, .28);
  return WALL;
}
