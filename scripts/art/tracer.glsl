#version 300 es
precision highp float;
precision highp int;
uniform sampler2D past;
uniform vec2 size;
uniform int frame;
out vec4 result;

//SCENES

uint seed;
float rand() { seed = seed * 747796405u + 2891336453u; uint w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u; return float((w >> 22u) ^ w) / 4294967296.; }

vec3 normal(vec3 p) {
  vec2 e = vec2(.0007, -.0007);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}
// A little plaster grain, so nothing looks like plastic.
vec3 rough(vec3 p, vec3 n) {
  vec3 g = sin(p * 61. + sin(p.yzx * 47.) * 2.) * .5 + sin(p.zxy * 139. + sin(p * 97.) * 2.) * .5;
  return normalize(n + g * .035);
}
vec2 trace(vec3 o, vec3 d) {
  float t = 0.;
  for (int i = 0; i < 220; i++) {
    vec2 s = scene(o + d * t);
    if (s.x < .0004 * (1. + t * .1)) return vec2(t, s.y);
    t += s.x * .8;
    if (t > 60.) break;
  }
  return vec2(-1.);
}
vec3 around(vec3 n) { float a = 6.2831853 * rand(), z = rand() * 2. - 1.; return normalize(n + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .999); }

const vec3 SUN = normalize(vec3(-.80, .62, .55));
// Studio light: a dim room, a large window on the left, a weak fill on the right.
vec3 room(vec3 d) {
  vec3 c = mix(vec3(.10, .11, .13), vec3(.26, .29, .36), smoothstep(-.2, 1., d.y));
  c += vec3(1.9, 1.75, 1.5) * smoothstep(.72, .9, dot(d, normalize(vec3(-.8, .5, .45))));
  return c + vec3(.5, .42, .34) * smoothstep(.86, .95, dot(d, normalize(vec3(.9, .35, .5))));
}

vec3 light(vec3 o, vec3 d) {
  vec3 sum = vec3(0.), left = vec3(1.);
  for (int bounce = 0; bounce < 6; bounce++) {
    vec2 hit = trace(o, d);
    if (hit.x < 0.) { sum += left * room(d); break; }
    vec3 p = o + d * hit.x, n = normal(p), colour = paint(hit.y);
    o = p + n * .003;
    if (hit.y != BRASS && hit.y != GROUND) n = rough(p, n);
    if (hit.y == BRASS) {
      d = normalize(reflect(d, n) + (around(n) - n) * .13);
      if (dot(d, n) <= 0.) break;
      left *= colour;
      continue;
    }
    float gloss = hit.y == GROUND ? 0. : .035 + .5 * pow(1. - max(0., dot(-d, n)), 5.);
    if (rand() < gloss) { d = normalize(reflect(d, n) + (around(n) - n) * .22); if (dot(d, n) <= 0.) break; continue; }
    left *= colour;
    vec3 l = normalize(SUN + (around(SUN) - SUN) * .085);
    float facing = dot(n, l);
    if (facing > 0. && trace(o, l).x < 0.) sum += left * facing * vec3(2.9, 2.55, 2.05);
    d = around(n);
    if (bounce > 2) { float keep = max(left.r, max(left.g, left.b)); if (rand() > keep) break; left /= keep; }
  }
  return min(sum, vec3(12.));
}

void main() {
  seed = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(frame) * 26699u + 1u;
  rand(); rand();
  vec2 at = (2. * (gl_FragCoord.xy + vec2(rand(), rand()) - .5) - size) / size.y;
  vec3 f = normalize(AIM - EYE), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f);
  vec3 c = light(EYE, normalize(at.x * r + at.y * u + ZOOM * f));
  result = vec4(texelFetch(past, ivec2(gl_FragCoord.xy), 0).rgb + c, 1.);
}
