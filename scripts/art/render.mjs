// Renders the site's artwork: small still lifes, path traced in headless Chrome.
//
//   node scripts/art/render.mjs            all pieces, full quality
//   node scripts/art/render.mjs --draft    quick look
//   node scripts/art/render.mjs compact    one piece
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PIECES = { home: [0, 1500, 1620], impactmel: [1, 2160, 1080], compact: [2, 2160, 1080], records: [3, 2160, 1080] };

const draft = process.argv.includes("--draft");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const port = 9800 + Math.floor(Math.random() * 100);
const profile = mkdtempSync(join(tmpdir(), "art-"));
const chrome = spawn(CHROME, ["--headless=new", "--use-angle=metal", "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => (chrome.kill(), process.exit(1)));

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
      const socket = new WebSocket(tab.webSocketDebuggerUrl);
      await new Promise((r) => (socket.onopen = r));
      return socket;
    } catch {
      await pause(200);
    }
  }
  throw new Error("Chrome did not start");
}

// Runs inside the page.
async function paint(fragment, width, height, samples) {
  const canvas = new OffscreenCanvas(width, height);
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  gl.getExtension("EXT_color_buffer_float");
  const build = (source) => {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, source]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    return program;
  };
  const tracer = build(fragment);
  const develop = build(`#version 300 es
    precision highp float; uniform sampler2D past; uniform float n; out vec4 c;
    void main() {
      vec3 x = texelFetch(past, ivec2(gl_FragCoord.xy), 0).rgb / n * .5;
      x = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14);
      c = vec4(pow(clamp(x, 0., 1.), vec3(1. / 2.2)), 1);
    }`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, width, height);
  const targets = [0, 1].map(() => {
    const texture = gl.createTexture(), buffer = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, buffer };
  });
  gl.useProgram(tracer);
  gl.uniform2f(gl.getUniformLocation(tracer, "size"), width, height);
  const frame = gl.getUniformLocation(tracer, "frame");
  gl.enable(gl.SCISSOR_TEST);
  const tile = 270;
  for (let i = 0; i < samples; i++) {
    gl.bindTexture(gl.TEXTURE_2D, targets[i % 2].texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[(i + 1) % 2].buffer);
    gl.uniform1i(frame, i);
    for (let y = 0; y < height; y += tile) for (let x = 0; x < width; x += tile) {
      gl.scissor(x, y, tile, tile);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (i % 4 === 3) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.useProgram(develop);
  gl.uniform1f(gl.getUniformLocation(develop, "n"), samples);
  gl.bindTexture(gl.TEXTURE_2D, targets[samples % 2].texture);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (gl.getError()) throw new Error("WebGL error");
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
  let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
}

try {
  const socket = await connect();
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    waiting.get(id)?.(error ? { exceptionDetails: error } : result);
  };
  let id = 0;
  const evaluate = (expression) =>
    new Promise((done) => {
      waiting.set(++id, done);
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });

  for (const [name, [scene, width, height]] of Object.entries(PIECES)) {
    if (only.length && !only.includes(name)) continue;
    const started = Date.now();
    const fragment = read("tracer.glsl").replace("//SCENES", `#define SCENE ${scene}\n${read("scenes.glsl")}`);
    const args = [fragment, draft ? width / 2 : width, draft ? height / 2 : height, draft ? 90 : 420];
    const { result, exceptionDetails } = await evaluate(`(${paint})(...${JSON.stringify(args)})`);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? JSON.stringify(exceptionDetails));
    const png = Buffer.from(result.value, "base64");
    const file = draft ? join(tmpdir(), `art-${name}.png`) : `src/assets/art-${name}.webp`;
    await (draft ? sharp(png).png() : sharp(png).webp({ quality: 88 })).toFile(file);
    console.log(`${file} ${((Date.now() - started) / 1000).toFixed(1)}s`);
  }
} finally {
  chrome.kill();
}
