// Opens menus, lists and dialogs in the built docs and fails when the page moves, or when the parts of a row overlap.
// Then presses each opener again, by mouse, touch and keyboard: the popup must close and stay closed, and no list may
// scroll sideways.
// The page is shown inside a frame, as in a preview: there a right-to-left page has its scrollbar on the left.
// node scripts/check-popup-layout.mjs <folder of the built docs>
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";

const [site] = process.argv.slice(2);
const { chromium } = createRequire(join(process.cwd(), "noop.js"))("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const FRAME = '<body style="margin:0"><iframe style="display:block;border:0;width:100vw;height:100vh"></iframe><script>document.querySelector("iframe").src = "/" + location.hash</script>';
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  try {
    const body = path === "/frame" ? FRAME : await readFile(join(site, path === "/" ? "index.html" : path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "text/html" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const home = `http://127.0.0.1:${server.address().port}/frame`;

const CASES = [
  ["select", "main [role='combobox']"],
  ["dropdown-menu", "main [aria-haspopup='menu']"],
  ["popover", "main [aria-haspopup='dialog']"],
  ["dialog", "main [aria-haspopup='dialog']"],
  ["editor", "main [role='combobox'][aria-label='Block type']"],
];

const settings = (prefix, direction) => JSON.stringify({ theme: "light", surfaceStyle: "tonal", locale: prefix ? "fa" : "en", direction, animations: false, microInteractions: false });

/** Rows whose label meets its shortcut or its check, or whose label takes a second line for want of room. */
const crowded = () => {
  const found = [];
  for (const row of document.querySelectorAll("[role='option'], [role^='menuitem']")) {
    const parts = [...row.querySelectorAll("kbd, svg, .vds-editor-menu-item-label")].filter((part) => !part.parentElement.closest("svg, kbd"));
    const boxes = parts.map((part) => part.getBoundingClientRect());
    const meet = boxes.some((a, i) => boxes.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1));
    const label = row.querySelector(".vds-editor-menu-item-label");
    if (meet || (label && label.getClientRects().length > 1)) found.push(row.textContent.trim());
  }
  return found;
};

/** Openers that must close what they opened. */
const OPENERS = [
  ["phone-input", ".vds-phone-input-country"],
  ["language-picker", ".vds-combobox-trigger"],
  ["select", ".vds-combobox-trigger"],
  ["select", ".vds-select-trigger"],
  ["dropdown-menu", "[aria-haspopup='menu']"],
  ["popover", "[aria-haspopup='dialog']"],
  ["date-picker", ".vds-date-picker-trigger"],
  ["date-picker", ".vds-date-range-picker-trigger"],
  ["date-picker", ".vds-time-field-picker-trigger"],
  ["editor", "[role='combobox'][aria-label='Block type']"],
];
const POPUP = "body > * [role='listbox'], body > * [role='menu'], body > * [role='dialog']";

/** How many popups are open: one that is on its way out has data-state="closed". */
const openPopups = (selector) => [...document.querySelectorAll(selector)].filter((popup) => !popup.closest("main, [data-state='closed']") && popup.getClientRects().length).length;

/** Lists that scroll sideways, also when the highlight still has the width it had before the scrollbar came. */
const sideways = (selector) => {
  const found = [];
  for (const popup of document.querySelectorAll(selector)) {
    if (popup.closest("main") || popup.matches("[role='dialog']:not(:has([role='listbox']))")) continue;
    for (const list of [popup, ...popup.querySelectorAll("*")]) {
      if (!/auto|scroll/.test(getComputedStyle(list).overflowX)) continue;
      for (const row of list.querySelectorAll("[data-highlighted]")) row.removeAttribute("data-highlighted");
      list.style.setProperty("--_highlight-w", `${list.offsetWidth + 20}px`);
      if (list.scrollWidth > list.clientWidth) found.push(list.className);
    }
  }
  return found;
};

const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const failures = [];
await Promise.all([["ltr", ""], ["rtl", "fa/"]].map(async ([direction, prefix]) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await context.addInitScript((value) => {
    try { localStorage.setItem("virtari.docs.settings", value); } catch { /* the outer page */ }
  }, settings(prefix, direction));
  for (const [name, selector] of CASES) {
    const page = await context.newPage();
    await page.goto(`${home}#/${prefix}${name}`);
    const docs = page.frameLocator("iframe");
    const trigger = docs.locator(selector).last();
    await trigger.waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1800);
    await trigger.evaluate((element) => window.scrollBy({ top: element.getBoundingClientRect().top - 300, behavior: "instant" }));
    await trigger.hover();
    await page.waitForTimeout(300);
    // The left and right edge of the frame, above the popup: a page that moves changes there or in between.
    const clip = { x: 0, y: 70, width: 1280, height: 60 };
    const before = await page.screenshot({ clip });
    const top = await trigger.evaluate(() => window.scrollY);
    await trigger.click();
    await page.waitForTimeout(400);
    const inFrame = docs.locator("body");
    if (!(await inFrame.evaluate(() => Boolean(document.querySelector("[role='listbox'], [role='menu'], [role='dialog']"))))) failures.push(`${name} ${direction}: nothing opened`);
    if ((await inFrame.evaluate(() => window.scrollY)) !== top) failures.push(`${name} ${direction}: the page scrolled`);
    // A dialog dims the page, so there only the room of the page is compared.
    const kept = await inFrame.evaluate(() => window.innerWidth > document.documentElement.clientWidth);
    if (!kept) failures.push(`${name} ${direction}: the scrollbar went away and moved the page`);
    if (name !== "dialog" && !before.equals(await page.screenshot({ clip }))) failures.push(`${name} ${direction}: the page moved behind the popup`);
    for (const row of await inFrame.evaluate(crowded)) failures.push(`${name} ${direction}: crowded row "${row}"`);
    await page.close();
  }
  await context.close();

  await Promise.all(["mouse", "touch", "keyboard"].map(async (input) => {
    const pressing = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", hasTouch: input === "touch" });
    await pressing.addInitScript((value) => localStorage.setItem("virtari.docs.settings", value), settings(prefix, direction));
    const page = await pressing.newPage();
    // The first page also loads the docs themselves, and is drawn again when they arrive.
    await page.goto(`${home.replace("/frame", "/")}#/${prefix}button`);
    await page.locator("main .vds-button").first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1800);
    for (const [name, selector] of OPENERS) {
      const at = `${name} ${selector} ${direction} ${input}`;
      await page.goto(`${home.replace("/frame", "/")}#/${prefix}${name}`);
      const opener = page.locator(`main ${selector}:not(:disabled)`).first();
      await opener.waitFor({ timeout: 30_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      // The docs return to the top once a page has settled, so scroll until the opener stays in view.
      let box;
      for (let tries = 0, still = 0; tries < 60 && still < 3; tries += 1) {
        await opener.evaluate((element) => window.scrollBy({ top: element.getBoundingClientRect().top - 150, behavior: "instant" }));
        await page.waitForTimeout(150);
        box = await opener.boundingBox();
        still = box && box.y > 0 && box.y < 400 ? still + 1 : 0;
      }
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      // By place, because a modal list puts the page behind out of reach.
      const press = async () => {
        if (input === "mouse") await page.mouse.click(x, y);
        else if (input === "touch") await page.touchscreen.tap(x, y);
        else await opener.press("Enter");
      };
      const opens = () => page.waitForFunction(`(${openPopups})(${JSON.stringify(POPUP)}) > 0`, null, { timeout: 5000 }).then(() => true, () => false);
      // Closed, and still closed once a late click would have opened it again.
      const closes = async () => {
        await page.waitForTimeout(400);
        return (await page.evaluate(openPopups, POPUP)) === 0;
      };
      await press();
      if (!(await opens())) failures.push(`${at}: nothing opened (opener at ${Math.round(box?.y)})`);
      await page.waitForTimeout(200);
      // A modal popup keeps focus, so by keyboard only Escape reaches it.
      if (input === "keyboard") await page.keyboard.press("Escape");
      else await press();
      if (!(await closes())) failures.push(`${at}: still open after the second press`);
      else {
        await press();
        if (!(await opens())) failures.push(`${at}: did not open again`);
      }
      for (const list of await page.evaluate(sideways, POPUP)) failures.push(`${at}: "${list}" scrolls sideways`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
    }
    await pressing.close();
  }));
}));
await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Nothing moves or overlaps in ${CASES.length * 2} popups, and ${OPENERS.length} openers close what they opened.`);
