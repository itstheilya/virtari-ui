#!/usr/bin/env node
/*
 * Generates registry.json and registry/: the same source as packages/, with
 * relative imports, for `virtari add` to copy into an app. The item shape is
 * shadcn's, as on the web.
 *
 *   node scripts/build-registry.mjs            write
 *   node scripts/build-registry.mjs --check    fail when anything is stale
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { FOUNDATION, SCOPE, byName, compare, isOptional, isSurface, discoverPackages, moduleNodes, native, packageOf, read, readJson, repository } from "./lib/packages.mjs";
import { COMPONENT_NEEDS, EVERY_SHADER, SHADER_CORE, installedCoreIndex, isSharedFile, namedShaders, shaderExports, shaderItems } from "../../scripts/lib/shader-items.mjs";

const checkOnly = process.argv.includes("--check");
const FOLDER = "registry/virtari";
/*
 * Dependencies are named in a namespace. The Virtari CLI reads the last part.
 * shadcn refuses a namespace it does not know, so a native item can never pull
 * in the web component of the same name.
 */
const address = (item) => `@virtari-native/${item}`;
const APP_PROVIDES = new Set(["react", "react-native", "react-dom"]);

const packages = discoverPackages();
const versions = readJson(path.join(native, "apps/example/package.json")).dependencies;
/* A module without its own types gets its @types package too, or strict TypeScript fails in the app. */
const typeVersions = readJson(path.join(native, "package.json")).devDependencies;
const withTypes = (name) => { const types = `@types/${name.replace(/^@/, "").replace("/", "__")}`; return [`${name}@${versions[name] ?? "latest"}`, ...(typeVersions[types] ? [`${types}@${typeVersions[types]}`] : [])]; };
const known = new Map(packages.map((entry) => [entry.id, entry]));
const output = new Map(), items = [];
const itemName = ({ id, short }) => (FOUNDATION.has(id) ? `virtari-${short}` : short);
const modeOf = ({ short }) => short.slice("surface-".length);
const targetOf = (entry) => (isSurface(entry.id) ? `src/virtari/surfaces/${modeOf(entry)}` : FOUNDATION.has(entry.id) ? `src/virtari/lib/${entry.short}` : `src/virtari/components/${entry.short}`);
/** Where Expo finds the native code of installed source, once the app names this folder in its autolinking config. */
const MODULES = "src/virtari/native-modules";
const title = (entry) => entry.short.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
const tidy = (text) => text.replace(/\n*$/, "\n");

function add({ files = [], ...item }) {
  items.push({
    ...item,
    author: "Virtari",
    ...(files.length ? { files: files.map(([file, content, target]) => { output.set(`${FOLDER}/${item.name}/${file}`, tidy(content)); return { path: `${FOLDER}/${item.name}/${file}`, type: "registry:file", target: `~/${target}` }; }) } : {}),
  });
}

/** Virtari imports become relative, by their place in the app. */
function rewrite(entry, file) {
  const source = path.join(entry.directory, "src", file);
  let text = read(source);
  const from = path.posix.dirname(`${targetOf(entry)}/${file}`);
  for (const node of moduleNodes(source).sort((a, b) => b.pos - a.pos)) {
    if (!node.text.startsWith(SCOPE)) continue;
    const dependency = known.get(node.text.slice(SCOPE.length));
    if (!dependency) throw new Error(`${entry.id}/src/${file} imports ${node.text}, which is not in packages/ or has a subpath`);
    const relative = path.posix.relative(from, targetOf(dependency));
    const start = node.getStart(), quote = text[start];
    text = `${text.slice(0, start)}${quote}${relative.startsWith(".") ? relative : `./${relative}`}${quote}${text.slice(node.end)}`;
  }
  return text;
}

add({
  name: "virtari-license", type: "registry:file", title: "Virtari license and notices",
  description: "The MIT terms and third-party credits that apply to Virtari source copied into an app.",
  files: [["LICENSE", read(path.join(repository, "LICENSE")), "src/virtari/LICENSE"], ["THIRD_PARTY_NOTICES.md", read(path.join(native, "THIRD_PARTY_NOTICES.md")), "src/virtari/THIRD_PARTY_NOTICES.md"]],
});
add({
  name: "virtari-base", type: "registry:base", title: "Virtari Native base",
  description: "Provider, theme, tokens, springs and primitives that every Virtari Native component needs.",
  registryDependencies: ["virtari-core", "virtari-primitives"].map(address),
  docs: 'Wrap the app in VirtariProvider from "./src/virtari/lib/core".',
});
const shaderCore = packages.find(({ short }) => short === SHADER_CORE), shaderNames = shaderExports(shaderCore.files, (file) => read(path.join(shaderCore.directory, "src", file)));
for (const entry of packages) {
  const guide = path.join(native, "ai/authoring", `${entry.id}.json`);
  const dependencies = entry.external.filter((name) => !APP_PROVIDES.has(name)).flatMap(withTypes).sort(byName);
  const own = entry.internal.filter((id) => known.has(id)).map((id) => address(itemName(known.get(id))));
  const isShaderCore = entry.short === SHADER_CORE;
  if (entry.id === "native-shaders") own.push(...COMPONENT_NEEDS.map(address));
  const installed = (file) => {
    if (file.endsWith(".json")) return read(path.join(entry.directory, "src", file));
    const text = rewrite(entry, file);
    if (isShaderCore && file === "index.ts") return installedCoreIndex(text);
    if (!entry.internal.includes("native-shaders")) return text;
    const named = namedShaders(text, { from: path.posix.dirname(`${targetOf(entry)}/${file}`), component: targetOf(known.get("native-shaders")), core: targetOf(shaderCore), exported: shaderNames });
    own.push(...named.needs.map(address).filter((need) => !own.includes(need)));
    return named.text;
  };
  const files = entry.files.filter((file) => !isShaderCore || isSharedFile(file)).map((file) => [file, installed(file), `${targetOf(entry)}/${file}`]);
  add({
    name: itemName(entry), type: FOUNDATION.has(entry.id) || isSurface(entry.id) ? "registry:lib" : "registry:ui", title: title(entry),
    description: existsSync(guide) ? readJson(guide).description : `${title(entry)} for React Native, as editable source.`,
    ...(own.length ? { registryDependencies: own } : {}),
    ...(dependencies.length ? { dependencies } : {}),
    files: files.concat(entry.nativeFiles.map((file) => [`native/${file}`, read(path.join(entry.directory, file)), `${MODULES}/virtari-${entry.short}/${file}`])),
    docs: isSurface(entry.id)
      ? `${entry.nativeFiles.length ? `It has Android code. Add "expo": { "autolinking": { "nativeModulesDir": "./${MODULES}" } } to package.json (or move ${MODULES}/virtari-${entry.short} into the app's own modules folder) and rebuild the app. Until then Android draws a plain tint. ` : ""}Import its mode from "./${targetOf(entry)}" and pass it to the provider: <VirtariProvider surfaceStyle={…}>. Install only the modes the app uses.`
      : `Import from "./${targetOf(entry)}". The source is yours to edit.`,
  });
  if (isShaderCore) for (const { needs, file, ...item } of shaderItems(entry.files, targetOf(entry), (name) => read(path.join(entry.directory, "src", name)))) {
    add({ ...item, registryDependencies: needs.map(address), files: file ? [[path.posix.basename(file), rewrite(entry, file), `${targetOf(entry)}/${file}`]] : [] });
  }
}
add({
  name: "virtari-all", type: "registry:block", title: "Virtari Native complete",
  description: "Every Virtari Native component. Prefer single items for a smaller app. Surface modes other than tonal are added one by one, with surface-<mode>.",
  registryDependencies: ["virtari-base", ...packages.filter((entry) => !isOptional(entry.id)).map(itemName), EVERY_SHADER].map(address),
});
const consumer = path.join(native, "ai/consumer");
add({
  name: "virtari-ai", type: "registry:file", title: "Virtari Native rules for AI tools",
  description: "The design-rule checker and the project contract for AI coding tools. The skills come with `npx virtari init`.",
  files: [
    ["scripts/virtari-native-check.mjs", read(path.join(native, "scripts/virtari-native-check.mjs")), "src/virtari/ai/virtari-native-check.mjs"],
    ...["AGENTS.md", "CLAUDE.md", "claude-settings.json"].map((file) => [`docs/${file}`, read(path.join(consumer, file)), `src/virtari/ai/${file}`]),
  ],
  docs: "Append src/virtari/ai/AGENTS.md to the project's AGENTS.md. See the Virtari Native README.",
});
for (const item of items) if (item.name !== "virtari-license") item.registryDependencies = [...new Set([address("virtari-license"), ...(item.registryDependencies ?? [])])].sort(byName);

output.set("registry.json", `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "virtari-native", homepage: "https://github.com/itstheilya/virtari-ui/tree/main/native", items }, null, 2)}\n`);

if (checkOnly) {
  const problems = compare(output, ["registry"]);
  if (problems.length) {
    console.error(`The Virtari Native registry is not current. Run \`node scripts/build-registry.mjs\`.\n${problems.slice(0, 30).join("\n")}${problems.length > 30 ? `\n… ${problems.length - 30} more` : ""}`);
    process.exitCode = 1;
  } else console.log(`The Virtari Native registry is current (${items.length} items).`);
} else {
  rmSync(path.join(native, "registry"), { recursive: true, force: true });
  for (const [file, content] of output) { mkdirSync(path.dirname(path.join(native, file)), { recursive: true }); writeFileSync(path.join(native, file), content); }
  console.log(`Built registry.json with ${items.length} items and ${output.size - 1} files.`);
}
