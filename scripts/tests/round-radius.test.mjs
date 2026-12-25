import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../../packages/tokens/src/radii/components.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const read = (block) => Object.fromEntries([...block.matchAll(/--vds-radius-([\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]));
const at = css.indexOf('[data-radius="round"],');
const base = read(css.slice(0, at));
const round = { ...base, ...read(css.slice(at)) };

/** Roles that keep a finite corner in round mode, each for its reason. Every other role must be a capsule or stop at 24px. */
const FINITE = {
  checkbox: "a round one is a radio", kbd: "a key", "code-inline": "wraps with its text", "scrollbar-thumb": "a thin bar",
  control: "the text area and group role", textarea: "many lines", "control-action": "square icon tiles and thumbnails",
  tooltip: "can wrap", "tabs-boxed": "joined to the line under it", "radio-card-icon": "a tile", "file-upload-preview": "a thumbnail",
  ...Object.fromEntries(["checkbox-card", "radio-card", "select-content", "command", "code", "color-picker", "color-picker-panel", "date-content", "time-picker-surface", "alert", "card", "dialog", "alert-dialog", "drawer", "toast", "data-table", "editor-block", "editor-surface", "editor-popover", "yoopta-block", "yoopta-surface", "yoopta-popover", "yoopta-inline", "file-upload-dropzone"].map((name) => [name, "a surface"])),
};

const resolve = (name) => {
  const alias = round[name]?.match(/^var\(--vds-radius-([\w-]+)\)$/)?.[1];
  return alias && alias in round ? resolve(alias) : alias ?? round[name];
};

test("every control role is a capsule in round and pill mode", () => {
  assert.ok(at > 0 && css.slice(at).startsWith('[data-radius="round"],\n  [data-radius="pill"]'));
  for (const name of Object.keys(round)) {
    if (name in FINITE) continue;
    assert.ok(["full", "badge", "7"].includes(resolve(name)), `--vds-radius-${name} is ${resolve(name)} in round mode. Make it full, or list it in FINITE with the reason.`);
  }
});
