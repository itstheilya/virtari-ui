import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { RULES, readInventory } from "../virtari-native-check.mjs";
import { discoverPackages, exportsOf, native, read, ts, walk } from "../lib/packages.mjs";

const inventory = readInventory(ts, path.join(native, "packages/native-tokens/src"));
const rules = read(path.join(native, "docs/design-rules.md"));
const guides = ["docs/design-rules.md", "docs/component-conventions.md", "README.md", "AGENTS.md", "ai/consumer/AGENTS.md", "ai/authoring/foundations.json", "scripts/virtari-native-check.mjs", ...walk(path.join(native, "ai/authoring")).map((file) => `ai/authoring/${file}`)];

test("the rule table lists exactly the checker's rules", () => {
  const table = rules.slice(rules.indexOf("<!-- virtari-rules:start -->"), rules.indexOf("<!-- virtari-rules:end -->"));
  const documented = Object.fromEntries([...table.matchAll(/^\| (VDN\d{3}) \| ([a-z-]+) \|/gm)].map((match) => [match[1], match[2]]));
  assert.deepEqual(documented, Object.fromEntries(Object.entries(RULES).map(([id, rule]) => [id, rule.name])));
});

test("guides name only theme values that exist", () => {
  const intents = ["primary", "success", "warning", "danger", "info", "accent"];
  const wrong = new Set(["theme.color.foo", "theme.color.nothing"]); // Quoted as mistakes.
  const unknown = [];
  for (const guide of new Set(guides)) {
    // `theme.color.{intent}Bg` and `theme.color.on{Intent}` stand for six names each.
    const text = read(path.join(native, guide)).replace(/theme\.(\w+)\.(\w*)\{(intent|Intent)\}(\w*)/g, (_, group, before, kind, after) => intents.map((name) => `theme.${group}.${before}${kind === "Intent" ? name[0].toUpperCase() + name.slice(1) : name}${after}`).join(" "));
    for (const [match, group, name] of text.matchAll(/(?<![\w/@-])theme\.([a-zA-Z]+)(?:\.([a-zA-Z]\w*)|\["?(\w[\w.]*)"?\])?(?![\w{*$])/g)) {
      if (wrong.has(match)) continue;
      const key = name ?? /\["?([\w.]+)"?\]$/.exec(match)?.[1];
      if (!inventory.keys.includes(group)) unknown.push(`${guide}: ${match}`);
      else if (key && inventory.groups[group] && !inventory.groups[group].includes(key)) unknown.push(`${guide}: ${match}`);
    }
  }
  assert.deepEqual(unknown, []);
});

test("the numbers in the tables are the theme's numbers", () => {
  const { data } = inventory;
  const value = (name) => {
    const [, group, key] = /^theme\.(\w+)\.(\w+)$/.exec(name) ?? [];
    return { spacing: data.spacing, size: data.touchSizes, radius: data.radii.soft, breakpoint: data.breakpoints, layout: data.layout }[group]?.[key];
  };
  const section = (title) => rules.slice(rules.indexOf(`### ${title}`), rules.indexOf("\n### ", rules.indexOf(`### ${title}`) + 5));
  let checked = 0;
  for (const line of section("Spacing").split("\n")) {
    const [, , distance, names] = line.split("|").map((part) => part.trim());
    if (!/^\d+$/.test(distance ?? "")) continue;
    for (const [, name] of names.matchAll(/`(theme\.[\w.]+)`/g)) { assert.equal(value(name), Number(distance), name); checked += 1; }
  }
  for (const [, name, number] of rules.matchAll(/`(theme\.(?:size|layout|breakpoint)\.\w+)` \(?(\d+)\)?/g)) { assert.equal(value(name), Number(number), name); checked += 1; }
  for (const line of section("Shape").split("\n")) {
    const [, , names, mode] = line.split("|").map((part) => part.trim());
    if (!/^\d+$/.test(mode ?? "")) continue;
    for (const [, name] of names.matchAll(/`(theme\.radius\.\w+)`/g)) { assert.equal(value(name), Number(mode), name); checked += 1; }
  }
  for (const [, step, number] of rules.matchAll(/`\[([\d.]+)\]` (\d+)/g)) { assert.equal(data.space[step], Number(number), `space[${step}]`); checked += 1; }
  for (const [, name, number] of section("Motion").matchAll(/`(\w+)` (\d+)(?=[,\s|])/g)) if (name in data.durations) { assert.equal(data.durations[name], Number(number), name); checked += 1; }
  const ramp = /Full control ramp on touch \| (.*?) Not/.exec(rules)[1];
  assert.deepEqual(Object.fromEntries([...ramp.matchAll(/`(\w+)` (\d+)/g)].map(([, name, number]) => [name, Number(number)])), data.touchSizes);
  const springs = [...section("Motion").matchAll(/^\| `(\w+)` \|/gm)].map((match) => match[1]);
  assert.deepEqual(springs.sort(), [...inventory.springs].sort());
  assert.ok(checked > 40, `only ${checked} numbers were checked`);
});

test("guides name only packages and components that exist", () => {
  const packages = discoverPackages();
  const ids = new Set(packages.map((entry) => entry.id));
  const names = new Set(packages.flatMap((entry) => [...exportsOf(path.join(entry.directory, "src/index.ts")).out.keys()]));
  const missing = [];
  for (const [, name] of rules.matchAll(/`(native-[a-z-]+)`/g)) if (!ids.has(name)) missing.push(name);
  const lookup = rules.slice(rules.indexOf("## Recipes"), rules.indexOf("## Lookup tables"));
  const platform = new Set(["SafeAreaView", "ScrollView", "FlatList", "View", "Modal"]);
  for (const [, name] of lookup.matchAll(/`<?([A-Z][A-Za-z]+)(?=[\s`.])/g)) if (!names.has(name) && !platform.has(name) && name !== "Alert") missing.push(name);
  assert.deepEqual([...new Set(missing)], []);
});

test("links between the guides work", () => {
  for (const guide of ["README.md", "AGENTS.md", "docs/design-rules.md"]) {
    const directory = path.dirname(path.join(native, guide));
    for (const [, target] of read(path.join(native, guide)).matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)) assert.ok(existsSync(path.join(directory, target)), `${guide} links to ${target}`);
  }
});
