import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { RULES, readInventory, runCheck } from "../bin/check.mjs";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = path.resolve(packageRoot, "../..");
const cli = path.join(packageRoot, "bin", "virtari.mjs");
const inventory = [path.join(repositoryRoot, "packages/tokens/src"), path.join(repositoryRoot, "packages/surface-bordered/src"), path.join(repositoryRoot, "packages/utilities/src"), path.join(repositoryRoot, "packages/core/src")];

async function project(t, files) {
  const cwd = await mkdtemp(path.join(repositoryRoot, ".tmp-virtari-check-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await writeFile(path.join(cwd, "package.json"), '{"name":"fixture","private":true}\n');
  for (const [name, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(cwd, name)), { recursive: true });
    await writeFile(path.join(cwd, name), content);
  }
  return cwd;
}

function rulesOf(result) {
  return [...new Set(result.findings.map((finding) => finding.rule))].sort();
}

// One minimal failing sample per rule. A rule without a sample fails the suite.
const SAMPLES = {
  VDS001: ["a.css", ".a { color: #333; }"],
  VDS002: ["a.css", ".a { padding: 13px; }"],
  VDS003: ["a.css", ".a { width: 320px; }"],
  VDS004: ["a.css", ".a { border-radius: 50%; }"],
  VDS005: ["a.css", ".a { box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); }"],
  VDS006: ["a.css", ".a { font-size: 14px; }"],
  VDS007: ["a.css", ".a { z-index: 999; }"],
  VDS008: ["a.css", ".a { transition: opacity 0.3s; }"],
  VDS009: ["a.css", ".a { --panel-gap: 12px; }"],
  VDS010: ["a.css", ".a { gap: var(--vds-space-13); }"],
  VDS011: ["a.css", ".a { --vds-brand-new: var(--vds-space-4); }"],
  VDS012: ["A.tsx", 'export const A = () => <div className="vds-u-gap-13" />;'],
  VDS013: ["A.tsx", 'export const A = () => <div className="flex gap-4 p-6" />;'],
  VDS014: ["a.css", "@media (min-width: 700px) { .a { display: none; } }"],
  VDS015: ["a.css", ".a { color: var(--vds-color-primary-500); }"],
  VDS016: ["a.css", ".a { background: color-mix(in oklch, var(--vds-color-primary-solid) 8%, var(--vds-color-bg)); }"],
  VDS020: ["a.css", ".a { margin-left: var(--vds-space-2); }"],
  VDS021: ["a.css", ".a { position: absolute; }"],
  VDS022: ["a.css", ".a { margin-block-start: calc(var(--vds-space-2) * -1); }"],
  VDS023: ["a.css", ".a { display: none !important; }"],
  VDS024: ["a.css", ".a:focus { outline: none; }"],
  VDS025: ["A.tsx", 'export const A = () => <Card data-surface-style="elevated">x</Card>;'],
  VDS026: ["A.tsx", 'export const A = () => <Stack><SegmentedControl aria-label="Group" /><SegmentedControl aria-label="Item" /></Stack>;'],
  VDS027: ["a.css", ".nav a[data-current] { text-decoration: underline; }"],
  VDS030: ["A.tsx", "export const A = () => <button>Go</button>;"],
  VDS031: ["A.tsx", 'import { Button } from "@virtari-packages/react-button";\nexport const A = Button;', { "virtari.json": '{"$schema":"local","target":"src/virtari"}' }],
  VDS032: ["A.tsx", "export const A = () => <Slider defaultValue={[3]} />;"],
  VDS033: ["A.tsx", "export const A = () => <Button leftSection={<IconPlus size={16} />}>Add</Button>;"],
  VDS090: ["a.css", "/* virtari-allow VDS021 */\n.a { position: absolute; }"],
};

test("every rule has a failing sample, and the sample trips exactly that rule", async (t) => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(RULES).sort());
  for (const [rule, [name, content, extra]] of Object.entries(SAMPLES)) {
    const cwd = await project(t, { [`src/${name}`]: content, ...extra });
    const result = runCheck({ cwd, inventory });
    assert.ok(rulesOf(result).includes(rule), `${rule} was not reported for: ${content}\n${JSON.stringify(result.findings)}`);
    if (rule !== "VDS090") assert.deepEqual(rulesOf(result), [rule], `${rule} sample tripped other rules`);
  }
});

test("a control sizes its own icons, and an icon elsewhere may have a size", async (t) => {
  const cases = {
    "Child.tsx": [1, 'export const A = () => <Button><Icon icon={IconPlus} size="sm" /> Add</Button>;'],
    "Lucide.tsx": [1, 'export const A = () => <Toggle aria-label="Bold"><Bold size={16} /></Toggle>;'],
    "Style.tsx": [1, 'export const A = () => <TabsTrigger value="a"><IconUser style={{ inlineSize: "var(--vds-space-4)" }} /> Me</TabsTrigger>;'],
    "Svg.tsx": [1, 'export const A = () => <Badge leftSection={<svg width="16" height="16" viewBox="0 0 24 24" />}>New</Badge>;'],
    "Both.tsx": [2, 'export const A = () => <Button leftSection={<IconPlus size={14} />} rightSection={<IconArrowRight size={14} />}>Go</Button>;'],
    "Nested.tsx": [1, 'export const A = () => <NavItem label="Docs"><NavSubmenu><NavItem href="/a" label="A" icon={<IconBook size={16} />} /></NavSubmenu></NavItem>;'],
    "Trigger.tsx": [1, 'export const A = () => <Button leftSection={<IconBook size={16} />}><Badge leftSection={<IconBell />}>1</Badge> Docs</Button>;'],
    "Own.tsx": [0, 'export const A = () => <Button leftSection={<IconPlus />}><Icon icon={IconPlus} stroke={2} /> Add</Button>;'],
    "Heading.tsx": [2, 'export const A = () => <Heading leftSection={<IconUsers size={20} />}><Icon icon={IconPlus} size="sm" /> Team</Heading>;'],
    "Row.tsx": [1, 'export const A = () => <Cluster gap="sm"><IconUsers size={20} /><Text>Team</Text></Cluster>;'],
    "RowOwn.tsx": [0, 'export const A = () => <><Text leftSection={<IconUsers />}>Team</Text><Cluster><IconFile size={48} /><Button>Open</Button></Cluster></>;'],
    "Alone.tsx": [0, 'export const A = () => <EmptyStateIcon><IconPlus size={16} /> <Icon icon={IconPlus} size="lg" /></EmptyStateIcon>;'],
    "After.tsx": [0, 'export const A = () => <><Button>Go</Button><IconPlus size={16} /></>;'],
    "Avatar.tsx": [0, 'export const A = () => <Button leftSection={<Avatar size="xs" name="Ada" />}>Ada</Button>;'],
  };
  for (const [name, [count, content]] of Object.entries(cases)) {
    const cwd = await project(t, { [`src/${name}`]: content });
    assert.equal(runCheck({ cwd, inventory }).findings.filter((finding) => finding.rule === "VDS033").length, count, name);
  }
});

test("a selector may stand beside another, or in a page's side list, but not under one", async (t) => {
  const cases = {
    "SideBySide.tsx": [0, 'export const A = () => <Cluster><SegmentedControl aria-label="Period" /><SegmentedControl aria-label="View" /></Cluster>;'],
    "SideList.tsx": [0, 'export const A = () => <Tabs orientation="vertical"><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="a"><SegmentedControl aria-label="View" /></TabsContent></Tabs>;'],
    "Titled.tsx": [0, 'export const A = () => <Stack><SegmentedControl aria-label="Period" /><Heading level={2}>Orders</Heading><SegmentedControl aria-label="View" /></Stack>;'],
    "Panel.tsx": [1, 'export const A = () => <Tabs><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="a"><Stack><SegmentedControl aria-label="View" /></Stack></TabsContent></Tabs>;'],
    "Nested.tsx": [1, 'export const A = () => <Tabs><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="b">B</TabsContent><TabsContent value="a">{/* more */}<Tabs><TabsList><TabsTrigger value="c">C</TabsTrigger></TabsList></Tabs></TabsContent></Tabs>;'],
  };
  for (const [name, [count, content]] of Object.entries(cases)) {
    const cwd = await project(t, { [`src/${name}`]: content });
    assert.equal(runCheck({ cwd, inventory }).findings.filter((finding) => finding.rule === "VDS026").length, count, name);
  }
});

test("token-based code passes with no findings", async (t) => {
  const cwd = await project(t, {
    "src/panel.css": `.panel {
  display: grid;
  gap: var(--vds-stack-gap);
  padding: var(--vds-surface-padding-block) var(--vds-surface-padding-inline);
  margin: 0 auto;
  inline-size: 100%;
  max-inline-size: var(--vds-surface-width-md);
  min-block-size: var(--vds-size-lg);
  color: var(--vds-color-text);
  background: var(--vds-color-primary-bg);
  outline-color: color-mix(in oklch, var(--vds-color-ring) 60%, transparent);
  border: 1px solid var(--vds-color-border);
  border-radius: var(--vds-radius-card);
  box-shadow: var(--vds-elevation-raised);
  font-size: var(--vds-text-sm);
  z-index: var(--vds-z-sticky);
  transition: opacity var(--vds-transition-base);
  inset: 0;
  --panel-gap: var(--vds-space-4);
}
:root { --vds-font-sans: "Inter", system-ui, sans-serif; --vds-space-4: 1.125rem; }
@media (min-width: 768px) { .panel { grid-template-columns: 1fr 2fr; } }
`,
    "src/Panel.tsx": `export function Panel({ wide }: { wide: boolean }) {
  return (
    <Stack gap="md" data-surface-style="bordered" className="panel vds-u-flex md:vds-u-grid-cols-3" style={{ gap: "var(--vds-space-4)", zIndex: 1, flex: 1, opacity: wide ? 1 : 0 }}>
      <Slider aria-label="Volume" defaultValue={[3]} />
      <Button aria-label="Add"><IconPlus /></Button>
      <input type="hidden" name="token" />
    </Stack>
  );
}
`,
  });
  const result = runCheck({ cwd, inventory });
  assert.deepEqual(result.findings, []);
  assert.ok(result.inventory.tokens > 500 && result.inventory.utilities > 1000);
});

test("raw values cannot hide in fallbacks, inline styles, conditionals or styled templates", async (t) => {
  const cwd = await project(t, {
    "src/a.css": ".a { padding: var(--vds-space-4, 16px); color: var(--app-ink, #111); }",
    "src/A.tsx": `export const A = ({ on }) => <div style={{ marginTop: 12, padding: on ? "4px" : "8px", color: "#ff0000" }} />;
const Box = styled.div\`
  margin-left: 4px;
\`;
`,
  });
  const result = runCheck({ cwd, inventory });
  const css = result.findings.filter((finding) => finding.file === "src/a.css").map((finding) => finding.rule).sort();
  assert.deepEqual(css, ["VDS001", "VDS002"]);
  const tsx = result.findings.filter((finding) => finding.file === "src/A.tsx");
  assert.equal(tsx.filter((finding) => finding.rule === "VDS002").length, 4);
  assert.ok(tsx.some((finding) => finding.rule === "VDS020"));
  assert.ok(tsx.some((finding) => finding.rule === "VDS001"));
});

test("an exception needs a reason, covers one line, and can be audited away", async (t) => {
  const cwd = await project(t, {
    "src/a.css": `/* virtari-allow VDS021: unread dot is anchored to its own avatar wrapper */
.dot { position: absolute; }
.other { position: absolute; }
`,
  });
  const result = runCheck({ cwd, inventory });
  assert.equal(result.findings.length, 1);
  assert.equal(result.findings[0].line, 3);
  assert.equal(result.allowed.length, 1);
  assert.equal(runCheck({ cwd, inventory, allow: false }).findings.length, 2);
});

test("findings name the nearest real token and the exact spacing step", async (t) => {
  const cwd = await project(t, { "src/a.css": ".a { gap: 16px; color: var(--vds-color-text-mute); }" });
  const messages = runCheck({ cwd, inventory }).findings.map((finding) => finding.message).join("\n");
  assert.match(messages, /16px is var\(--vds-space-4\)/);
  assert.match(messages, /--vds-color-text-muted/);
});

test("the command exits 1 on findings and 0 when clean", async (t) => {
  const cwd = await project(t, { "src/a.css": ".a { color: #333; }" });
  const failing = spawnSync(process.execPath, [cli, "check", "--cwd", cwd, ...inventory.flatMap((entry) => ["--inventory", entry])], { encoding: "utf8" });
  assert.equal(failing.status, 1, failing.stderr);
  assert.match(failing.stdout, /VDS001 raw-color/);
  await writeFile(path.join(cwd, "src/a.css"), ".a { color: var(--vds-color-text); }");
  const passing = spawnSync(process.execPath, [cli, "check", "--cwd", cwd, "--json", ...inventory.flatMap((entry) => ["--inventory", entry])], { encoding: "utf8" });
  assert.equal(passing.status, 0, passing.stdout);
  assert.equal(JSON.parse(passing.stdout).ok, true);
});

// Cases found by adversarial review. Each line of the first group once slipped past the checker.
const BYPASS_TSX = "import \"../virtari/styles/utilities/index.css\";\nconst boxCss = { padding: 13, color: \"tomato\" };\nexport const A = ({ cond, f }) => (<>\n  <div className=\"vds-u-absolute vds-u-inset-0\" />\n  <div style={boxCss} />\n  <div style={cond ? { position: \"absolute\" } : { width: 320 }} />\n  <div style={{ width: 0 || 320, outline: 0 }} />\n  <div role=\"button\" tabIndex={0} />\n  <span onPointerDown={f} />\n  <Input placeholder=\"Email\" data-id=\"x\" />\n  <Button><Trash2 /></Button>\n  <Button iconOnly><IconTrash /></Button>\n  <Stack gap=\"13px\" />\n  <Icon color=\"red\" />\n  <style>{`.x { position: absolute; color: red; padding: 13px }`}</style>\n</>);\nconst s = \"virtari-allow VDS021: reason inside a string here\"; const st = <div style={{ position: \"absolute\" }} />;\nconst klass = \"p-4 flex gap-2\";\nel.style.position = \"absolute\";\nconst B = styled.div<{ a: boolean }>`position: absolute;`;\n";
const BYPASS_CSS = ".a { color: var(--vds-color-text); // ; position: absolute; margin: -9px; color: red; }\n.b { inset: 0 auto 0 0; margin: 0 0 0 auto; transform: translateX(-50%); inset-inline-start: -100%; }\n.c { width: 3.2e2px; flex: 0 0 320px; padding: calc(var(--vds-space-4) * 1.37); font-size: small; filter: drop-shadow(0 0 13px red); }\n.d { outline-color: transparent; z-index: var(--x, 999); transition: var(--vds-duration-fast); --app-pos: absolute; }\n@media (700px <= width) { .e { display: none } }\n/* virtari-allow VDS021: aaaaaaaaaaaa */\n.f { position: absolute; }\n";
const LEGITIMATE_TSX = "// a comment mentioning \"#fff\" and 'vds-u-nope' and <button> and style={{ width: 320 }}\n/* <input> in a block comment, className=\"p-4 m-2\" */\nconst anchor = \"#abc\"; const issue = \"#1234\"; const order = \"#1042\";\nconst lifestyle = { name: \"minimal\", width: 300 };\nexport const Ok = ({ f }) => (<>\n  <label>Name <Input /></label>\n  <Field label=\"Name\"><Input /></Field>\n  <Input onChange={(e) => (e.x > 2 ? f : f)} id=\"late\" />\n  <Input type=\"hidden\" name=\"csrf\" />\n  <code>{\"<button>\"}</code>\n  <div className=\"container hidden\" />\n  <li role=\"option\" onClick={f} />\n  <Select><SelectTrigger aria-label=\"Role\" /></Select>\n  <Button>Save</Button>\n  <Button><IconPlus /> Add</Button>\n  <Button>{label}</Button>\n</>);\n";
const LEGITIMATE_CSS = "@font-face { font-family: \"Inter\"; src: url(/inter.woff2); }\n@media print { .ok { color: black; margin: 1cm; } }\n@media (prefers-reduced-motion: reduce) { .ok { animation-duration: 0.01ms; } }\n.ok:focus:not(:focus-visible) { outline: none; }\n.ok { font-family: var(--vds-font-mono), monospace; transition: opacity 0s; content: \"#abc\"; flex: 1 1 0; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); transition: opacity var(--vds-transition-base); width: 100vw; min-block-size: 100dvh; }\n";

test("known evasions are caught", async (t) => {
  const cwd = await project(t, { "src/app/bypass.tsx": BYPASS_TSX, "src/app/bypass.css": BYPASS_CSS, "src/app/build/nested.css": ".x { position: absolute; }" });
  const result = runCheck({ cwd, inventory });
  const at = (file, line) => result.findings.filter((finding) => finding.file === file && finding.line === line).map((finding) => finding.rule);
  const expectTsx = { 2: "VDS002", 4: "VDS021", 6: "VDS021", 7: "VDS024", 8: "VDS030", 9: "VDS030", 10: "VDS032", 11: "VDS032", 12: "VDS032", 13: "VDS002", 14: "VDS001", 15: "VDS021", 17: "VDS021", 18: "VDS013", 19: "VDS021", 20: "VDS021" };
  for (const [line, rule] of Object.entries(expectTsx)) assert.ok(at("src/app/bypass.tsx", Number(line)).includes(rule), `bypass.tsx:${line} should report ${rule}`);
  const expectCss = { 1: ["VDS021", "VDS022", "VDS001"], 2: ["VDS020", "VDS022"], 3: ["VDS003", "VDS002", "VDS006", "VDS005"], 4: ["VDS024", "VDS007", "VDS008", "VDS021"], 5: ["VDS014"], 6: ["VDS090"], 7: ["VDS021"] };
  for (const [line, rules] of Object.entries(expectCss)) for (const rule of rules) assert.ok(at("src/app/bypass.css", Number(line)).includes(rule), `bypass.css:${line} should report ${rule}`);
  assert.deepEqual(at("src/app/build/nested.css", 1), ["VDS021"]);
  assert.equal(result.allowed.length, 0);
});

test("ordinary correct code is not flagged", async (t) => {
  const cwd = await project(t, { "src/app/ok.tsx": LEGITIMATE_TSX, "src/app/ok.css": LEGITIMATE_CSS });
  assert.deepEqual(runCheck({ cwd, inventory }).findings, []);
});

test("one exception waives one finding and cannot waive itself", async (t) => {
  const cwd = await project(t, {
    "src/a.css": `/* virtari-allow VDS021: unread dot anchored to its avatar */
.a { position: absolute; } .b { position: fixed; }
/* virtari-allow VDS090: silence the allow rule itself */
/* virtari-allow VDS021 */
.c { position: absolute; }
`,
  });
  const result = runCheck({ cwd, inventory });
  assert.equal(result.allowed.length, 1);
  assert.deepEqual(result.findings.map((finding) => `${finding.line}:${finding.rule}`).sort(), ["2:VDS021", "3:VDS090", "4:VDS090", "5:VDS021"]);
});

test("the rule table in docs/design-rules.md matches the checker", async () => {
  const document = await readFile(path.join(repositoryRoot, "docs/design-rules.md"), "utf8");
  const table = document.slice(document.indexOf("<!-- virtari-rules:start -->"), document.indexOf("<!-- virtari-rules:end -->"));
  const documented = Object.fromEntries([...table.matchAll(/^\| (VDS\d{3}) \| ([a-z-]+) \|/gm)].map((match) => [match[1], match[2]]));
  assert.deepEqual(documented, Object.fromEntries(Object.entries(RULES).map(([id, rule]) => [id, rule.name])));
});

test("guides only name tokens and utilities that exist", async () => {
  const known = readInventory([path.join(repositoryRoot, "packages")]);
  const guides = ["AGENTS.md", "AGENT_GUIDE.md", "docs/design-rules.md", "docs/design-language.md", "docs/surface-styles.md", "packages/cli/bin/check.mjs", "packages/cli/bin/virtari.mjs", "ai/authoring/foundations.json"];
  // Deliberately wrong names that the guides quote as examples of mistakes.
  const examples = new Set(["--vds-space-13", "--vds-color-primary-1", "--vds-color-primary-12", "vds-u-gap-13"]);
  const unknown = [];
  for (const guide of guides) {
    const text = await readFile(path.join(repositoryRoot, guide), "utf8");
    for (const match of text.matchAll(/--vds-[a-z0-9-]+(?![a-z0-9-]*[{*$…|[\\])/g)) {
      if (match[0].endsWith("-") || examples.has(match[0])) continue;
      if (!known.tokens.has(match[0])) unknown.push(`${guide}: ${match[0]}`);
    }
    for (const match of text.matchAll(/(?<![\w-])(?:(?:sm|md|lg|xl|2xl):)?vds-u-[a-z0-9/-]+(?![a-z0-9-]*[{*$…|[\\])/g)) {
      if (/[-/]$/.test(match[0]) || examples.has(match[0])) continue;
      if (!known.utilities.has(match[0])) unknown.push(`${guide}: ${match[0]}`);
    }
  }
  assert.deepEqual([...new Set(unknown)], []);
});
