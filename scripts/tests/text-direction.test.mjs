import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import postcss from "postcss";
import { controlText } from "../../packages/utils/src/controlText.ts";
import { bidiText } from "../../packages/utils/src/bidiText.ts";

const requireFromUtils = createRequire(new URL("../../packages/utils/package.json", import.meta.url));
const { createElement, Fragment } = requireFromUtils("react");

test("a sole implicit bdi joins the containing paragraph", () => {
  const child = createElement("bdi", { className: "name" }, "آزاده Q3");
  const result = bidiText(child);
  assert.equal(result.type, "bdi");
  assert.equal(result.props.className, "name vds-bidi-whole");
  assert.equal(result.props.children, child.props.children);
  assert.equal(child.props.className, "name");
});

test("explicit directions and mentions stay isolated", () => {
  const child = createElement("bdi", { dir: "rtl" }, "آزاده");
  assert.equal(bidiText(child), child);
  const mention = createElement("bdi", null, "آزاده");
  const children = ["Hello ", mention, "."];
  assert.equal(bidiText(children), children);
  assert.equal(mention.props.className, undefined);
});

test("a fragment containing only a bdi preserves the fragment and opts in", () => {
  const child = createElement(Fragment, null, createElement("bdi", null, "שלום"));
  const result = bidiText(child);
  assert.equal(result.type, Fragment);
  assert.equal(result.props.children.props.className, "vds-bidi-whole");
});

test("control text retains the existing default and can use ordinary line boxes", () => {
  assert.equal(controlText(["جلسه ", 3])[0].props.className, "vds-control-text");
  const icon = createElement("span", { "aria-hidden": true });
  const result = controlText([icon, "جلسه ", 3], "vds-bidi");
  assert.equal(result[0].props["aria-hidden"], true);
  assert.equal(result[1].props.className, "vds-bidi");
  assert.equal(result[1].props.children, "جلسه 3");
});

test("core resolves inherited alignment separately from the bidi paragraph", () => {
  const css = postcss.parse(readFileSync(new URL("../../packages/core/src/base.css", import.meta.url), "utf8"));
  let directionRule;
  css.walkRules(rule => {
    if (rule.selector.includes(".vds-bidi,")) directionRule = rule;
  });
  assert.ok(directionRule);
  const properties = directionRule.nodes.filter(node => node.type === "decl").map(node => [node.prop, node.value]);
  assert.deepEqual(properties, [
    ["unicode-bidi", "plaintext"],
    ["text-align", "-webkit-match-parent"],
    ["text-align", "match-parent"],
  ]);
  assert.match(directionRule.selector, /\[dir=rtl\] \*/);
  assert.match(directionRule.selector, /\[dir=auto\] \*/);
  assert.match(directionRule.selector, /\[dir\]:not\(:root/);
  assert.equal(directionRule.parent.name, "supports");
});
