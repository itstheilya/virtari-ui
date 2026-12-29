import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import postcss from "postcss";
import { controlText } from "../../packages/utils/src/controlText.ts";
import { bidiText } from "../../packages/utils/src/bidiText.ts";

const requireFromUtils = createRequire(new URL("../../packages/utils/package.json", import.meta.url));
const { createElement, createRef, Fragment } = requireFromUtils("react");

test("a sole implicit bdi joins the containing text box", () => {
  const text = "\u0622\u0632\u0627\u062f\u0647 Q3";
  assert.equal(bidiText(createElement("bdi", null, text)), text);
  const ref = createRef();
  const child = createElement("bdi", { className: "name", title: "Full name", "data-name": "person", ref }, text);
  const result = bidiText(child);
  assert.equal(result.type, "span");
  assert.equal(result.props.className, "name");
  assert.equal(result.props.title, "Full name");
  assert.equal(result.props["data-name"], "person");
  assert.equal(result.props.ref, ref);
  assert.equal(result.props.children, text);
  assert.equal(child.type, "bdi");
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
  assert.equal(result.props.children, "\u05e9\u05dc\u05d5\u05dd");
});

test("control text retains the existing default and can use ordinary line boxes", () => {
  assert.equal(controlText(["جلسه ", 3])[0].props.className, "vds-control-text");
  const icon = createElement("span", { "aria-hidden": true });
  const result = controlText([icon, "جلسه ", 3], "vds-bidi");
  assert.equal(result[0].props["aria-hidden"], true);
  assert.equal(result[1].props.className, "vds-bidi");
  assert.equal(result[1].props.dir, "auto");
  assert.equal(result[1].props.children, "جلسه 3");
});

test("control text unwraps a sole bdi and respects explicit direction", () => {
  const styled = createElement("bdi", { title: "Name" }, "\u0622\u0632\u0627\u062f\u0647");
  const result = controlText(bidiText(styled, "vds-control-text", "ltr"), undefined, "ltr");
  assert.equal(result[0].props.dir, "ltr");
  assert.equal(result[0].props.children.type, "span");
  assert.equal(result[0].props.children.props.title, "Name");
  const mention = createElement("bdi", null, "\u0622\u0632\u0627\u062f\u0647");
  assert.equal(controlText(bidiText(["Hello ", mention], "vds-control-text"))[1].type, "bdi");
  const fragment = createElement(Fragment, null, mention);
  assert.equal(controlText(["Hello ", fragment])[1].props.children[0].type, "bdi");
});

test("core resolves inherited alignment separately from text direction and preserves fields", () => {
  const css = postcss.parse(readFileSync(new URL("../../packages/core/src/base.css", import.meta.url), "utf8"));
  let directionRule;
  let fieldRule;
  css.walkRules(rule => {
    if (rule.selector.includes(".vds-bidi,")) directionRule = rule;
    if (rule.selector.includes(".vds-bidi-field")) fieldRule = rule;
  });
  assert.ok(directionRule);
  assert.deepEqual(directionRule.nodes.map(node => [node.prop, node.value]), [
    ["text-align", "-webkit-match-parent"],
    ["text-align", "match-parent"],
  ]);
  assert.ok(fieldRule);
  assert.match(fieldRule.selector, /\[dir=rtl\] \*/);
  assert.match(fieldRule.selector, /\[dir=auto\] \*/);
  assert.match(fieldRule.selector, /\[dir\]:not\(:root/);
  assert.deepEqual(fieldRule.nodes.map(node => [node.prop, node.value]), [
    ["unicode-bidi", "plaintext"],
    ["text-align", "start"],
  ]);
});
