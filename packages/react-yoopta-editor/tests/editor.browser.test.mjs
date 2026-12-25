/*
 * The Yoopta editor in a real browser: a document written by another Virtari
 * editor, which carries what Yoopta has no element for, opens without an
 * error and is handed back unchanged.
 *
 *   node --test packages/react-yoopta-editor/tests/editor.browser.test.mjs
 *
 * It needs Playwright's Chromium, which the repository does not install. With
 * it missing the suite is skipped, with the reason.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildHarness, loadChromium } from "./build.mjs";

const documents = fileURLToPath(new URL("../../../editor-documents/", import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(documents, name), "utf8"));
const list = (folder, pattern) =>
  existsSync(join(documents, folder))
    ? readdirSync(join(documents, folder))
        .filter((name) => pattern.test(name))
        .map((name) => `${folder}/${name}`)
    : [];
/** Stored Yoopta documents: every file that is a map of blocks. */
const isYoopta = (value) => {
  const blocks = value && typeof value === "object" && !Array.isArray(value) ? Object.values(value) : [];

  return blocks.length > 0 && blocks.every((block) => block && Array.isArray(block.value) && block.meta);
};
const yooptaDocuments = [...list("yoopta", /\.json$/), ...list("old", /\.json$/)].filter((name) => {
  try {
    return isYoopta(read(name));
  } catch {
    return false;
  }
});

const chromium = await loadChromium();
const mod = process.platform === "darwin" ? "Meta" : "Control";

describe("react-yoopta-editor in Chromium", { skip: chromium ? false : "Playwright is not installed" }, () => {
  let browser;
  let page;
  const problems = [];

  before(async () => {
    const { script, styles } = await buildHarness();

    browser = await chromium.launch();
    const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });

    page = await context.newPage();
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !/Failed to load resource|ERR_FAILED/.test(message.text())) problems.push(message.text());
    });
    // The fixtures name addresses that must never be fetched.
    await page.route(/^https?:/, (route) => route.abort());
    await page.setContent(
      `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><style>${styles}</style></head><body></body></html>`,
    );
    await page.addScriptTag({ path: script });
  });

  after(async () => {
    await browser?.close();
  });

  const mount = async (props) => {
    problems.length = 0;
    await page.evaluate((value) => window.harness.mount(value), props);
    assert.deepEqual(problems, [], "the editor opened without an error");
  };
  const value = async () => JSON.parse(await page.evaluate(() => window.harness.value()));
  /** Types one character at the end of the last block and takes it back, so the editor hands over its value. */
  const touch = async () => {
    await page.locator(".vds-yoopta-editor [data-slate-editor]").last().click();
    await page.keyboard.press(`${mod}+End`);
    await page.keyboard.type("x");
    await page.waitForTimeout(80);
    await page.keyboard.press("Backspace");
    await page.waitForTimeout(150);
  };

  for (const name of yooptaDocuments) {
    test(`${name} opens and is handed back unchanged`, async () => {
      const stored = read(name);

      await mount({ value: stored });
      await touch();
      assert.deepEqual(await value(), stored);
      assert.deepEqual(problems, []);
    });

    test(`${name} opens read-only`, async () => {
      await mount({ value: read(name), readOnly: true });
      assert.equal(await page.locator('[contenteditable="true"]').count(), 0);
    });
  }

  test("the starter document of the released editor is handed back unchanged", async () => {
    const stored = JSON.parse(await page.evaluate(() => window.harness.starter()));

    await mount({ value: stored });
    await touch();
    assert.deepEqual(await value(), stored);
  });

  test("what Yoopta has no element for is shown: headings four to six, marks, comments, kept blocks", async () => {
    await mount({ value: read("yoopta/web-extras.json") });
    const text = (selector) => page.locator(`.vds-yoopta-editor ${selector}`).allTextContents();

    assert.deepEqual(await text("h3"), ["A real level three"]);
    assert.deepEqual(await text("h4"), ["Level four"]);
    assert.deepEqual(await text("h5"), ["Level five"]);
    assert.deepEqual(await text("h6"), ["Level six"]);
    assert.deepEqual(await text("sub"), ["2", "all"]);
    assert.deepEqual(await text("sup"), ["2"]);
    assert.deepEqual(await text('[data-mark="fontFamily"]'), ["serif"]);
    assert.deepEqual(await text('[data-mark="textTransform"]'), ["shout"]);
    assert.deepEqual(await text("[data-comment]"), ["noted", "all"]);
    assert.equal(await page.locator('[data-comment="c1 c2"]').count(), 1);
    assert.equal(
      await page.locator('[data-mark="fontSize"]').first().evaluate((node) => getComputedStyle(node).fontSize),
      "24px",
    );
    assert.equal(
      await page.locator('[data-mark="textTransform"]').evaluate((node) => getComputedStyle(node).textTransform),
      "uppercase",
    );
    assert.deepEqual(
      await page.locator(".vds-yoopta-editor__kept-block").evaluateAll((nodes) => nodes.map((node) => [node.dataset.blockName, node.textContent])),
      [["Embed: poll", "[poll]"], ["later release", "e = mc^2"]],
    );
  });

  test("a stored style that could load or run something is not applied", async () => {
    const stored = read("yoopta/web-extras.json");

    stored.b6.value[0].children = [
      { text: "a", fontFamily: "x; background: url(https://virtari.example/x.png)" },
      { text: "b", fontSize: "expression(alert(1))" },
      { text: "c", textTransform: "url(x)" },
    ];
    await mount({ value: stored });
    assert.equal(await page.locator(".vds-yoopta-editor [data-mark]").count(), 0);
    assert.doesNotMatch(await page.locator(".vds-yoopta-editor").innerHTML(), /url\(|expression/);
    await touch();
    assert.deepEqual(await value(), stored);
  });

  test("undo, and copy and paste inside the editor, keep the extra props", async () => {
    const stored = read("yoopta/web-extras.json");

    await mount({ value: stored });
    await page.locator(".vds-yoopta-editor h4").click();
    await page.keyboard.press("End");
    await page.keyboard.type("!!");
    await page.waitForTimeout(100);
    assert.equal((await value()).b3.value[0].children[0].text, "Level four!!");
    assert.deepEqual((await value()).b3.value[0].props, stored.b3.value[0].props);
    await page.keyboard.press(`${mod}+z`);
    await page.waitForTimeout(150);
    await page.keyboard.press(`${mod}+z`);
    await page.waitForTimeout(150);
    assert.deepEqual(await value(), stored);

    await page.locator('.vds-yoopta-editor [data-mark="fontFamily"]').click({ clickCount: 3 });
    await page.keyboard.press(`${mod}+c`);
    await page.waitForTimeout(100);
    await page.locator(".vds-yoopta-editor p", { hasText: "End" }).click();
    await page.keyboard.press("End");
    await page.keyboard.press(`${mod}+v`);
    await page.waitForTimeout(300);
    const [first, ...pasted] = (await value()).b11.value[0].children;
    const [head, ...copied] = stored.b6.value[0].children;

    assert.deepEqual([{ text: first.text.slice("End".length) }, ...pasted], [head, ...copied]);
  });

  test("dark keeps the kept block and the comment readable", async () => {
    await mount({ value: read("yoopta/web-extras.json") });
    const colors = () =>
      page.evaluate(() =>
        [".vds-yoopta-editor__kept-block", ".vds-yoopta-editor__comment", ".vds-yoopta-editor h6"].map((selector) => {
          const style = getComputedStyle(document.querySelector(selector));

          return [style.color, style.backgroundColor];
        }),
      );
    const light = await colors();

    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    try {
      const dark = await colors();

      assert.notDeepEqual(dark, light);
    } finally {
      await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    }
  });
});
