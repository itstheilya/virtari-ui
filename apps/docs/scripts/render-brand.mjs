/* Draws every icon file and the share picture from the one Virtari mark, so they cannot drift apart.
   Run from the repository root with Playwright available: node apps/docs/scripts/render-brand.mjs */
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = new URL("../public/", import.meta.url);
const [stem, leaf] = [...(await readFile(new URL("brand/virtari-mark.svg", out), "utf8")).matchAll(/ d="([^"]+)"/g)].map(match => match[1]);

/* A tile of the brand violet with light from the upper left. The lime leaf sets the design system apart from the
   Virtari app, which wears the plain mark. `corner` 0 is for systems that cut the shape themselves. */
function icon({ corner = 15, mark = 38 } = {}) {
  const scale = mark / 121, x = (64 - mark) / 2 + .6, y = (64 - 104 * scale) / 2 + .4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8b47ff"/><stop offset="1" stop-color="#5a12cf"/></linearGradient>
    <radialGradient id="b" cx=".18" cy=".06" r=".85"><stop stop-color="#cfaeff"/><stop offset=".45" stop-color="#9a5cff" stop-opacity=".55"/><stop offset="1" stop-color="#7722f2" stop-opacity="0"/></radialGradient>
    <radialGradient id="c" cx=".95" cy="1.05" r=".7"><stop stop-color="#2b0573"/><stop offset="1" stop-color="#2b0573" stop-opacity="0"/></radialGradient>
  </defs>
  <g><rect width="64" height="64" rx="${corner}" fill="url(#a)"/><rect width="64" height="64" rx="${corner}" fill="url(#c)"/><rect width="64" height="64" rx="${corner}" fill="url(#b)"/></g>
  <g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})"><path fill="#fff" d="${stem}"/><path fill="#b6f24e" d="${leaf}"/></g>
</svg>
`;
}

const browser = await chromium.launch();
async function draw(name, markup, width, height = width, clear = true) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>html,body{margin:0}svg{display:block}</style>${markup}`);
  await page.evaluate(() => document.fonts.ready);
  const bytes = await page.screenshot(name.endsWith(".jpg") ? { type: "jpeg", quality: 88 } : { omitBackground: clear });
  await writeFile(new URL(name, out), bytes);
  await page.close();
  return bytes;
}
const sized = (options, size) => icon(options).replace("<svg ", `<svg width="${size}" height="${size}" `);

await writeFile(new URL("favicon.svg", out), icon({ mark: 42 }));
/* In sixteen pixels the mark needs nearly the whole tile. */
const small = await draw("favicon-16x16.png", sized({ corner: 14, mark: 46 }, 16), 16);
const tab = await draw("favicon-32x32.png", sized({ mark: 42 }, 32), 32);
await draw("apple-touch-icon.png", sized({ corner: 0 }, 180), 180, 180, false);
for (const size of [192, 512]) {
  await draw(`android-chrome-${size}x${size}.png`, sized({}, size), size);
  await draw(`maskable-${size}x${size}.png`, sized({ corner: 0, mark: 32 }, size), size, size, false);
}

/* An .ico is a list of pictures with a small header in front of it; every browser that asks for one reads PNG inside. */
const pictures = [[16, small], [32, tab]];
const head = Buffer.alloc(6 + 16 * pictures.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(pictures.length, 4);
let at = head.length;
pictures.forEach(([size, bytes], index) => {
  const entry = 6 + 16 * index;
  head.writeUInt8(size, entry);
  head.writeUInt8(size, entry + 1);
  head.writeUInt16LE(1, entry + 4);
  head.writeUInt16LE(32, entry + 6);
  head.writeUInt32LE(bytes.length, entry + 8);
  head.writeUInt32LE(at, entry + 12);
  at += bytes.length;
});
await writeFile(new URL("favicon.ico", out), Buffer.concat([head, ...pictures.map(([, bytes]) => bytes)]));

const font = createRequire(new URL("../package.json", import.meta.url)).resolve("@fontsource-variable/geist/files/geist-latin-wght-normal.woff2");
const geist = (await readFile(font)).toString("base64");
const grain = (await readFile(new URL("../src/assets/mesh/grain.png", import.meta.url))).toString("base64");
await draw("share.jpg", `<style>
  @font-face { font-family: Geist; font-weight: 100 900; src: url(data:font/woff2;base64,${geist}); }
  body { position: relative; display: grid; align-content: space-between; box-sizing: border-box; height: 630px; padding: 72px 80px; font-family: Geist; color: #f3f0fa; background:
    radial-gradient(ellipse 720px 520px at 88% 104%, #7722f2, transparent 72%), radial-gradient(ellipse 520px 360px at 104% 20%, #3c0f8a, transparent 72%), radial-gradient(ellipse 420px 300px at 48% 112%, #a2eb3c55, transparent 72%), #0e0d13; }
  body::after { content: ""; position: absolute; inset: 0; background: url(data:image/png;base64,${grain}) 0 0 / 192px; opacity: .6; mix-blend-mode: soft-light; }
  svg { width: 120px; height: 120px; } h1 { margin: 0; font-size: 116px; font-weight: 600; line-height: 1; letter-spacing: -.045em; } p { margin: 28px 0 0; font-size: 34px; color: #c3bdd2; letter-spacing: -.01em; }
</style>${icon()}<div><h1>Virtari<br>Design System</h1><p>React and React Native, in five surface modes.</p></div>`, 1200, 630, false);
await browser.close();
