#!/usr/bin/env node
/*
 * Photographs example pages in Chromium, to check a component by eye.
 *
 *   pnpm --filter @virtari-packages/native-example web      (once, keep it running)
 *   node scripts/shoot.mjs Button Switch                    light and dark
 *   node scripts/shoot.mjs Tabs --style=glass --radius=pill --dir=rtl --theme=dark
 *   node scripts/shoot.mjs Dialog --press="Open dialog"     press a control by its name first
 *
 * Options: --theme --style --glass --radius --dir --motion --width --height --press (repeatable) --out --port --full
 * Prints console errors, and anything wider than the screen. Exits 1 when it finds either.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const names = [], options = { press: [] };
for (const arg of process.argv.slice(2)) {
  const m = arg.match(/^--([\w-]+)(?:=(.*))?$/);
  if (!m) names.push(arg);
  else if (m[1] === "press") options.press.push(m[2]);
  else options[m[1]] = m[2] ?? true;
}
const out = options.out ?? "/tmp/virtari-shots";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
const jobs = names.flatMap((name) => (options.theme ? [options.theme] : ["light", "dark"]).map((theme) => [name, theme]));
await Promise.all(jobs.map(async ([name, theme]) => {
  const context = await browser.newContext({ viewport: { width: Number(options.width ?? 390), height: Number(options.height ?? 844) }, hasTouch: !options.mouse });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/DevTools|useNativeDriver|pointerEvents is deprecated/.test(m.text())) problems.push(m.text().slice(0, 400)); });
  page.on("pageerror", (e) => problems.push(`pageerror ${e.message.slice(0, 600)}`));
  const query = new URLSearchParams({ page: name, theme });
  for (const key of ["style", "glass", "radius", "dir", "motion"]) if (options[key]) query.set(key, options[key]);
  await page.goto(`http://localhost:${options.port ?? 8090}/?${query}`, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => problems.push(e.message.slice(0, 200)));
  await page.getByRole("heading", { level: 1 }).waitFor({ timeout: 30000 }).catch(() => problems.push("page did not render"));
  // The page itself arrives after its title, as its own bundle.
  await page.waitForFunction(() => document.querySelectorAll("h2, h3, [role=heading]").length > 1, null, { timeout: 60000 }).catch(() => problems.push("page content did not render"));
  await page.waitForTimeout(400);
  for (const press of options.press) {
    const target = page.getByRole("button", { name: press, exact: true }).or(page.getByLabel(press, { exact: true })).or(page.getByText(press, { exact: true })).first();
    await target.click({ timeout: 5000 }).catch((e) => problems.push(`press ${press}: ${e.message.split("\n")[0]}`));
    await page.waitForTimeout(900);
  }
  // The page scrolls inside a view, so a full picture needs a window as tall as its content.
  if (options.full || (!options.press.length && !options.height)) {
    const tall = await page.evaluate(() => Math.max(...[...document.querySelectorAll("div")].map((d) => d.scrollHeight), 0));
    await page.setViewportSize({ width: Number(options.width ?? 390), height: Math.min(Math.max(844, tall), 6000) });
    await page.waitForTimeout(250);
  }
  const wide = await page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => {
    const r = e.getBoundingClientRect();
    if (!(r.width && r.height) || (r.right <= innerWidth + 1 && r.left >= -1)) return false;
    for (let p = e.parentElement; p; p = p.parentElement) if (/hidden|auto|scroll|clip/.test(getComputedStyle(p).overflowX) && p.getBoundingClientRect().right <= innerWidth + 1) return false;
    return true;
  }).slice(0, 5).map((e) => `outside the screen: ${(e.textContent || e.tagName).slice(0, 60)}`));
  problems.push(...wide);
  const suffix = [theme, options.style, options.glass, options.radius, options.dir, ...options.press].filter(Boolean).join("-").replace(/[^\w-]+/g, "_");
  // Headless Chromium keeps the last animated frame of a blurred layer until something repaints it.
  const size = page.viewportSize();
  await page.setViewportSize({ width: size.width, height: size.height + 1 });
  await page.waitForTimeout(150);
  const file = path.join(out, `${name}-${suffix}.png`);
  await page.screenshot({ path: file });
  console.log(file);
  for (const p of new Set(problems)) { bad++; console.log(`  ! ${p}`); }
  await context.close();
}));
await browser.close();
process.exit(bad ? 1 : 0);
