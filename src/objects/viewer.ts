// Draws one shape and lets people turn it.
//
// Light: every frame the shape is seen from a few directions spread evenly over
// a sphere, and each point keeps a running average of how much of the sky it
// can see. That gives real soft shading in the folds, and it keeps up when the
// shape itself is changing.
import type { Mesh, Shape } from "./shapes";

const SHADOW = 1024;
const ENOUGH = 320; // directions, after which a still shape needs no more

const SEEN = `
uniform highp sampler2DShadow depth;
uniform mat3 toLight;
float open(vec3 p) {
  vec3 q = toLight * p;
  return texture(depth, vec3(q.xy / 1.12, q.z / 2.4) * .5 + .5);
}`;

const programs = {
  depth: {
    vertex: `
      layout(location=0) in vec3 position; uniform mat3 toLight; out vec3 where;
      void main() { where = position; vec3 q = toLight * position; gl_Position = vec4(q.xy / 1.12, q.z / 2.4, 1.); }`,
    fragment: `
      in vec3 where; uniform float clip;
      void main() { if (dot(where, where) > clip * clip) discard; }`,
  },
  bake: {
    vertex: `
      layout(location=0) in vec3 position; layout(location=1) in vec3 normal;
      layout(location=3) in vec4 front; layout(location=4) in vec4 back;
      uniform vec3 direction; uniform float weight; ${SEEN}
      out vec4 nextFront; out vec4 nextBack;
      vec4 look(float side) {
        float facing = dot(normal, direction) * side;
        if (facing <= 0.) return vec4(0.);
        // Times four: the average of a clamped cosine over the sphere is a quarter.
        return vec4(direction, 1.) * facing * 4. * open(position + normal * side * .014);
      }
      void main() {
        nextFront = mix(front, look(1.), weight);
        nextBack = mix(back, look(-1.), weight);
        gl_Position = vec4(0.); gl_PointSize = 1.;
      }`,
    fragment: `void main() {}`,
    capture: ["nextFront", "nextBack"],
  },
  draw: {
    vertex: `
      layout(location=0) in vec3 position; layout(location=1) in vec3 normal;
      layout(location=2) in float tone;
      layout(location=3) in vec4 front; layout(location=4) in vec4 back;
      uniform mat3 turn; uniform vec2 lens;
      out vec3 where; out vec3 eye; out vec3 n; out vec4 seenFront; out vec4 seenBack; out float ink;
      void main() {
        where = position; ink = tone; seenFront = front; seenBack = back;
        n = turn * normal; eye = turn * position - vec3(0., 0., 5.);
        gl_Position = vec4(eye.xy * lens, -eye.z * 1.6 - 5.2, -eye.z);
      }`,
    fragment: `
      in vec3 where; in vec3 eye; in vec3 n; in vec4 seenFront; in vec4 seenBack; in float ink;
      uniform mat3 turn; uniform float clip; uniform float twoTone; uniform float flip; uniform vec3 key; ${SEEN}
      out vec4 colour;
      // A photo studio in greys: a tall window, a strip on the right, a dim floor.
      float studio(vec3 d, float blur) {
        float window = smoothstep(.80 - blur, .92 + blur * .3, dot(d, normalize(vec3(-.62, .62, .48))));
        float strip = smoothstep(.10 + blur * .3, .02, abs(d.x - .80)) * smoothstep(-.6, .2, d.y);
        return .10 + .28 * smoothstep(-.5, 1., d.y) + 2.6 * window + 1.1 * strip;
      }
      void main() {
        float reach = length(where);
        float cover = clamp((clip - reach) / max(fwidth(reach), 1e-5) + .5, 0., 1.);
        if (cover <= 0.) discard;
        float side = gl_FrontFacing ? 1. : -1.;
        vec3 N = normalize(n) * side, V = -normalize(eye);
        vec4 seen = gl_FrontFacing ? seenFront : seenBack;
        float sky = clamp(seen.a, 0., 1.);
        vec3 bent = normalize(turn * seen.xyz + N * .05);

        float facing = max(0., dot(N, key)), lit = 0.;
        if (facing > 0.) {
          vec3 p = where + transpose(turn) * N * .016;
          vec3 a = normalize(cross(key, vec3(.3, .9, .1))) * mat3(1.);
          vec3 b = cross(key, a);
          float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853;
          for (int i = 0; i < 12; i++) {
            float r = sqrt((float(i) + .5) / 12.) * .034, t = float(i) * 2.399963 + spin;
            lit += open(p + transpose(turn) * (a * cos(t) + b * sin(t)) * r);
          }
          lit /= 12.;
        }

        float dark = gl_FrontFacing ? ink : abs(twoTone - ink);
        dark = abs(flip - dark);
        float base = mix(.62, .022, dark);

        // Light bounced between pale walls keeps deep folds from going dead.
        float bounce = base * (1. - sky) * .16;
        float around = pow(sky, 1.35) * (.34 + .30 * bent.y + .16 * max(0., -bent.x)) + bounce;
        float light = base * (around + 1.25 * facing * lit);
        vec3 R = reflect(-V, N);
        float edge = pow(1. - max(0., dot(N, V)), 5.);
        float shine = mix(.035, .05, dark) + .55 * edge;
        light += shine * studio(R, .16) * smoothstep(.05, .75, sky) * mix(.75, 1.15, dark);
        light = light * (2.51 * light + .03) / (light * (2.43 * light + .59) + .14);
        light = pow(clamp(light * 1.08, 0., 1.), 1. / 2.2);
        colour = vec4(vec3(light + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 255.), 1.) * cover;
      }`,
  },
};

type Program = { id: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

function compile(gl: WebGL2RenderingContext, source: { vertex: string; fragment: string; capture?: string[] }): Program {
  const id = gl.createProgram()!;
  const parts: [number, string][] = [[gl.VERTEX_SHADER, source.vertex], [gl.FRAGMENT_SHADER, source.fragment]];
  for (const [type, text] of parts) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${text}`);
    gl.compileShader(shader);
    gl.attachShader(id, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
    }
  }
  if (source.capture) gl.transformFeedbackVaryings(id, source.capture, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(id);
  if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id) ?? "Link failed");
  const known = new Map<string, WebGLUniformLocation | null>();
  return {
    id,
    at(name) {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(id, name));
      return known.get(name)!;
    },
  };
}

// 3x3 matrices are stored by column, as WebGL expects.
type M3 = number[];
const multiply = (a: M3, b: M3): M3 =>
  [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]));
const aroundX = (t: number): M3 => [1, 0, 0, 0, Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t)];
const aroundY = (t: number): M3 => [Math.cos(t), 0, -Math.sin(t), 0, 1, 0, Math.sin(t), 0, Math.cos(t)];
/** Removes the rounding errors that build up over many small turns. */
function straighten(m: M3): M3 {
  const l = Math.hypot(m[0], m[1], m[2]);
  const x = [m[0] / l, m[1] / l, m[2] / l];
  const d = x[0] * m[3] + x[1] * m[4] + x[2] * m[5];
  const y = [m[3] - d * x[0], m[4] - d * x[1], m[5] - d * x[2]];
  const k = Math.hypot(y[0], y[1], y[2]);
  for (let i = 0; i < 3; i++) y[i] /= k;
  return [...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
}
/** Turns the world so that `d` points at the viewer, with nearer points smaller in depth. */
function lookAlong(d: number[]): M3 {
  const up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const x = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]];
  const l = Math.hypot(x[0], x[1], x[2]);
  for (let i = 0; i < 3; i++) x[i] /= l;
  const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]];
  return [x[0], y[0], -d[0], x[1], y[1], -d[1], x[2], y[2], -d[2]];
}

const KEY = (() => {
  const v = [-0.62, 0.62, 0.62];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();

/** Returns a function that changes the shape's number, or nothing if 3D is not available. */
export function view(canvas: HTMLCanvasElement, shape: Shape, show: (live: boolean) => void): ((next: number) => void) | undefined {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!gl) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const night = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (document.documentElement.dataset.theme ?? (night.matches ? "dark" : "light")) === "dark";

  let depth: Program, bake: Program, draw: Program;
  let map: WebGLTexture, target: WebGLFramebuffer, feedback: WebGLTransformFeedback;
  let position: WebGLBuffer, normal: WebGLBuffer, tone: WebGLBuffer, index: WebGLBuffer;
  let light: WebGLBuffer[] = [];
  let arrays: WebGLVertexArrayObject[] = [];
  let mesh: Mesh | undefined;
  let points = 0;
  let now = 0; // which of the two light buffers is current

  let value = shape.dial.start;
  let stale = true;
  let looks = 0; // directions averaged so far
  let sequence = 0;
  let turn = multiply(aroundX(shape.pose[0]), aroundY(shape.pose[1]));
  let spin = [0, 0];
  let held = false;
  let pointer = -1;
  let visible = false;
  let dirty = true;
  let frame = 0;
  let before = 0;
  let shown = false;

  function setUp() {
    depth = compile(gl!, programs.depth);
    bake = compile(gl!, programs.bake);
    draw = compile(gl!, programs.draw);
    map = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, map);
    gl!.texStorage2D(gl!.TEXTURE_2D, 1, gl!.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const side of [gl!.TEXTURE_MIN_FILTER, gl!.TEXTURE_MAG_FILTER]) gl!.texParameteri(gl!.TEXTURE_2D, side, gl!.LINEAR);
    for (const side of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T]) gl!.texParameteri(gl!.TEXTURE_2D, side, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_COMPARE_MODE, gl!.COMPARE_REF_TO_TEXTURE);
    target = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, target);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.DEPTH_ATTACHMENT, gl!.TEXTURE_2D, map, 0);
    gl!.drawBuffers([gl!.NONE]);
    feedback = gl!.createTransformFeedback()!;
    [position, normal, tone, index] = Array.from({ length: 4 }, () => gl!.createBuffer()!);
    light = [gl!.createBuffer()!, gl!.createBuffer()!];
    arrays = light.map((buffer) => {
      const array = gl!.createVertexArray()!;
      gl!.bindVertexArray(array);
      const attribute = (at: number, from: WebGLBuffer, size: number, stride = 0, offset = 0) => {
        gl!.bindBuffer(gl!.ARRAY_BUFFER, from);
        gl!.enableVertexAttribArray(at);
        gl!.vertexAttribPointer(at, size, gl!.FLOAT, false, stride, offset);
      };
      attribute(0, position, 3);
      attribute(1, normal, 3);
      attribute(2, tone, 1);
      attribute(3, buffer, 4, 32, 0);
      attribute(4, buffer, 4, 32, 16);
      gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, index);
      gl!.bindVertexArray(null);
      return array;
    });
    gl!.enable(gl!.DEPTH_TEST);
    gl!.enable(gl!.SAMPLE_ALPHA_TO_COVERAGE);
    points = 0;
    stale = true;
  }

  function reshape() {
    const next = shape.at(value);
    const fresh = next !== mesh || points === 0;
    mesh = next;
    const load = (buffer: WebGLBuffer, data: Float32Array) => {
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
      gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.DYNAMIC_DRAW);
    };
    load(position, mesh.position);
    load(normal, mesh.normal);
    load(tone, mesh.tone);
    if (fresh) {
      gl!.bindVertexArray(null);
      gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, index);
      gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, mesh.index, gl!.DYNAMIC_DRAW);
      points = mesh.position.length / 3;
      const start = new Float32Array(points * 8);
      for (const buffer of light) load(buffer, start);
      looks = 0;
    } else if (!shape.still) {
      // Light from the old form is soon outweighed by light on the new one.
      looks = Math.min(looks, 16);
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, null);
    stale = false;
  }

  function shadow(toLight: M3) {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, target);
    gl!.viewport(0, 0, SHADOW, SHADOW);
    gl!.clear(gl!.DEPTH_BUFFER_BIT);
    gl!.useProgram(depth.id);
    gl!.uniformMatrix3fv(depth.at("toLight"), false, toLight);
    gl!.uniform1f(depth.at("clip"), shape.clip ?? 9);
    gl!.bindVertexArray(arrays[now]);
    gl!.drawElements(gl!.TRIANGLES, mesh!.index.length, gl!.UNSIGNED_INT, 0);
  }

  function gather() {
    // Even coverage of the sphere for any number of looks.
    const i = sequence++;
    const y = 1 - 2 * ((i * 0.7548776662466927 + 0.5) % 1);
    const a = Math.PI * 2 * ((i * 0.5698402909980532 + 0.5) % 1);
    const r = Math.sqrt(1 - y * y);
    const d = [r * Math.cos(a), y, r * Math.sin(a)];
    const toLight = lookAlong(d);
    shadow(toLight);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null); // the depth map can now be read
    gl!.useProgram(bake.id);
    gl!.uniformMatrix3fv(bake.at("toLight"), false, toLight);
    gl!.uniform3fv(bake.at("direction"), d);
    gl!.uniform1f(bake.at("weight"), 1 / (looks + 1));
    gl!.bindVertexArray(arrays[now]);
    gl!.bindTransformFeedback(gl!.TRANSFORM_FEEDBACK, feedback);
    gl!.bindBufferBase(gl!.TRANSFORM_FEEDBACK_BUFFER, 0, light[1 - now]);
    gl!.enable(gl!.RASTERIZER_DISCARD);
    gl!.beginTransformFeedback(gl!.POINTS);
    gl!.drawArrays(gl!.POINTS, 0, points);
    gl!.endTransformFeedback();
    gl!.disable(gl!.RASTERIZER_DISCARD);
    gl!.bindBufferBase(gl!.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    gl!.bindTransformFeedback(gl!.TRANSFORM_FEEDBACK, null);
    now = 1 - now;
    looks++;
  }

  function render() {
    // The key light stays put in the room while the object turns under it.
    const inside = [0, 1, 2].map((c) => turn[c * 3] * KEY[0] + turn[c * 3 + 1] * KEY[1] + turn[c * 3 + 2] * KEY[2]);
    const toLight = lookAlong(inside);
    shadow(toLight);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.useProgram(draw.id);
    gl!.uniformMatrix3fv(draw.at("toLight"), false, toLight);
    gl!.uniformMatrix3fv(draw.at("turn"), false, turn);
    gl!.uniform3fv(draw.at("key"), KEY);
    gl!.uniform1f(draw.at("clip"), shape.clip ?? 9);
    gl!.uniform1f(draw.at("twoTone"), shape.twoTone ? 1 : 0);
    gl!.uniform1f(draw.at("flip"), shape.contrast && !isDark() ? 1 : 0);
    const fit = 4.72;
    const wide = canvas.width / canvas.height;
    gl!.uniform2f(draw.at("lens"), wide > 1 ? fit / wide : fit, wide > 1 ? fit : fit * wide);
    gl!.bindVertexArray(arrays[now]);
    gl!.drawElements(gl!.TRIANGLES, mesh!.index.length, gl!.UNSIGNED_INT, 0);
    gl!.bindVertexArray(null);
  }

  function tick(time: number) {
    frame = 0;
    if (gl!.isContextLost()) return;
    const dt = Math.min(0.05, (time - before) / 1000 || 0.016);
    before = time;

    if (!held) {
      const rest = calm.matches ? 0 : 0.16;
      const slow = Math.exp(-dt * 2.2);
      spin[0] = rest + (spin[0] - rest) * slow;
      spin[1] *= slow;
      if (Math.abs(spin[0]) + Math.abs(spin[1]) > 0.002) {
        turn = straighten(multiply(multiply(aroundX(spin[1] * dt), aroundY(spin[0] * dt)), turn));
        dirty = true;
      }
    }
    if (stale) {
      reshape();
      dirty = true;
    }
    if (looks < ENOUGH) {
      const count = looks < 64 ? 16 : 6;
      for (let i = 0; i < count; i++) gather();
      dirty = true;
    }
    if (dirty) {
      render();
      dirty = false;
      if (!shown && looks >= 48) {
        shown = true;
        show(true);
      }
    }
    wake();
  }

  const settled = () => calm.matches && !held && !stale && !dirty && looks >= ENOUGH && Math.abs(spin[0]) + Math.abs(spin[1]) < 0.002;
  function wake() {
    if (!frame && visible && !settled()) frame = requestAnimationFrame(tick);
  }

  // Turning by hand. Vertical swipes on a phone still scroll the page.
  let last = { x: 0, y: 0, t: 0 };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button || held) return;
    held = true;
    pointer = e.pointerId;
    spin = [0, 0];
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!held || e.pointerId !== pointer) return;
    const scale = 3.4 / Math.min(canvas.clientWidth, canvas.clientHeight);
    const x = (e.clientX - last.x) * scale;
    const y = (e.clientY - last.y) * scale;
    const dt = Math.max(0.004, (e.timeStamp - last.t) / 1000);
    turn = straighten(multiply(multiply(aroundX(y), aroundY(x)), turn));
    const keep = 0.6;
    spin = [spin[0] * keep + (x / dt) * (1 - keep), spin[1] * keep + (y / dt) * (1 - keep)];
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    dirty = true;
    wake();
  });
  const release = (e: PointerEvent) => {
    if (!held || e.pointerId !== pointer) return;
    held = false;
    if (e.timeStamp - last.t > 80) spin = [0, 0];
    spin = spin.map((v) => Math.max(-9, Math.min(9, v)));
    before = performance.now();
    wake();
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("keydown", (e) => {
    const push = { ArrowLeft: [-1.6, 0], ArrowRight: [1.6, 0], ArrowUp: [0, -1.6], ArrowDown: [0, 1.6] }[e.key];
    if (!push) return;
    e.preventDefault();
    spin = push;
    wake();
  });

  new ResizeObserver(() => {
    const ratio = Math.min(2, Math.max(1.5, devicePixelRatio));
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || (canvas.width === width && canvas.height === height)) return;
    canvas.width = width;
    canvas.height = height;
    dirty = true;
    wake();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    before = performance.now();
    wake();
  }, { rootMargin: "120px" }).observe(canvas);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    shown = false;
    show(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    setUp();
    wake();
  });
  calm.addEventListener("change", wake);
  const recolour = () => {
    dirty = true;
    wake();
  };
  night.addEventListener("change", recolour);
  new MutationObserver(recolour).observe(document.documentElement, { attributeFilter: ["data-theme"] });

  setUp();
  return (next) => {
    value = next;
    stale = true;
    wake();
  };
}
