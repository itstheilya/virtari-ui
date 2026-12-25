/* Renders the stills behind the docs site's backdrops into apps/docs/src/assets/mesh:
     folds-wide.webp, folds-deep.webp  the grey light maps, drawn by the shader in apps/docs/src/site/Backdrop.tsx
     grain.png                          a seamless film-grain tile, laid over them one pixel to one device pixel
   The maps hold no grain, so they compress to a few kilobytes and stretch to any size.
   Run `node assets/mesh/render.mjs` after changing the shader. Needs Playwright's Chromium; no GPU. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { deflateSync } from "node:zlib";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const site = new URL("../../apps/docs/src/", import.meta.url);
const source = readFileSync(new URL("site/Backdrop.tsx", site), "utf8");
const fragment = source.match(/const FRAGMENT = `([\s\S]*?)`;/)[1];
const vertex = source.match(/const VERTEX = "([^"]*)";/)[1];

const WIDTH = 1600, HEIGHT = 1000, QUALITY = 0.9;
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
for (const [name, map] of [["folds-wide", 0], ["folds-deep", 1]]) {
  const data = await page.evaluate(async ({ vertex, fragment, map, WIDTH, HEIGHT, QUALITY }) => {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH; canvas.height = HEIGHT;
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = id => gl.getUniformLocation(program, id);
    gl.uniform2f(at("u_res"), WIDTH, HEIGHT); gl.uniform1f(at("u_time"), 0); gl.uniform1f(at("u_map"), map); gl.uniform1f(at("u_gray"), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const blob = await new Promise(done => canvas.toBlob(done, "image/webp", QUALITY));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, { vertex, fragment, map, WIDTH, HEIGHT, QUALITY });
  writeFileSync(new URL(`assets/mesh/${name}.webp`, site), Buffer.from(data));
  console.log(name, data.length, "bytes");
}
await browser.close();

/* Grain: white noise with its low frequencies taken out, so it is fine and even and never clumps.
   Stored as 16 palette entries of black or white at a low alpha: it needs no blend mode and stays small. */
const SIZE = 192, LEVELS = 8, PEAK = 0.085;
let seed = 20261225;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const noise = Float32Array.from({ length: SIZE * SIZE }, () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(6.2831853 * random()));
const wrap = v => (v + SIZE) % SIZE;
const fine = noise.map((value, i) => {
  const x = i % SIZE, y = (i / SIZE) | 0;
  let near = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) near += noise[wrap(y + dy) * SIZE + wrap(x + dx)];
  return value - near / 9;
});
const spread = Math.sqrt(fine.reduce((sum, v) => sum + v * v, 0) / fine.length);
const rows = Buffer.alloc((SIZE / 2 + 1) * SIZE);
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
  const v = fine[y * SIZE + x] / spread / 2.4;
  const step = Math.min(LEVELS - 1, Math.round(Math.abs(v) * (LEVELS - 1)));
  const index = v < 0 ? step : LEVELS + step;
  rows[y * (SIZE / 2 + 1) + 1 + (x >> 1)] |= x & 1 ? index : index << 4;
}
const palette = Buffer.alloc(48), alpha = Buffer.alloc(16);
for (let i = 0; i < 16; i++) { palette.fill(i < LEVELS ? 0 : 255, i * 3, i * 3 + 3); alpha[i] = Math.round(((i % LEVELS) / (LEVELS - 1)) * PEAK * 255); }
const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = bytes => { let c = 0xffffffff; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, body) => { const head = Buffer.alloc(4), tail = Buffer.alloc(4), named = Buffer.concat([Buffer.from(type), body]); head.writeUInt32BE(body.length); tail.writeUInt32BE(crc(named)); return Buffer.concat([head, named, tail]); };
const header = Buffer.alloc(13); header.writeUInt32BE(SIZE, 0); header.writeUInt32BE(SIZE, 4); header.set([4, 3, 0, 0, 0], 8);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("PLTE", palette), chunk("tRNS", alpha), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
writeFileSync(new URL("assets/mesh/grain.png", site), png);
console.log("grain", png.length, "bytes");
