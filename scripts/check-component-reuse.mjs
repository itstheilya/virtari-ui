// Fails when a component, a page of the documentation or a React Native example draws a control that Virtari already has.
// Every raw element that has to stay is listed in component-reuse.json with its reason. The list only gets shorter:
// a new element and an entry that is no longer needed both fail. See VCP020 in docs/component-rules.md.
// node scripts/check-component-reuse.mjs [--list]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const repository = fileURLToPath(new URL("..", import.meta.url));

/** The raw element, and the component that already does its job. */
export const WEB = {
  button: "Button", input: "Input, or the field for the value", select: "Select", textarea: "Textarea", table: "Table",
  dialog: "Dialog", details: "Collapsible", progress: "Progress", meter: "Progress", kbd: "Kbd", hr: "Separator", svg: "Icon",
};
export const NATIVE = {
  TextInput: "Input", Pressable: "Button, or Pressable from native-primitives inside a package", Button: "Button", Switch: "Switch", Modal: "Dialog or Sheet",
  ActivityIndicator: "Spinner", TouchableOpacity: "Button", TouchableHighlight: "Button", TouchableWithoutFeedback: "Button",
};
/** Parts that lend their look to one element and need a real button or link to do so. */
const LENDS_ITS_LOOK = new Set(["Badge", "Chip"]);

/** Raw elements in one file, as `{ element: [line, ...] }`. Text and code samples do not count, only elements that render. */
export function rawElements(text, { native = false, name = "file.tsx" } = {}) {
  const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = {};
  const imported = new Map();
  if (native) {
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== "react-native") continue;
      const names = statement.importClause?.namedBindings;
      if (names && ts.isNamedImports(names)) for (const each of names.elements) imported.set(each.name.text, (each.propertyName ?? each.name).text);
    }
  }
  const attribute = (opening, key) => opening.attributes.properties.find((each) => ts.isJsxAttribute(each) && each.name.getText(source) === key);
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      const element = native ? imported.get(tag) : tag;
      if (element && element in (native ? NATIVE : WEB)) {
        // A hidden input only carries the value to a form.
        const hidden = !native && element === "input" && attribute(node, "type")?.initializer?.text === "hidden";
        let holder = ts.isJsxOpeningElement(node) ? node.parent.parent : node.parent;
        while (ts.isJsxExpression(holder) || ts.isConditionalExpression(holder) || ts.isParenthesizedExpression(holder)) holder = holder.parent;
        const dressed = ts.isJsxElement(holder) && LENDS_ITS_LOOK.has(holder.openingElement.tagName.getText(source)) && attribute(holder.openingElement, "asChild");
        if (!hidden && !dressed) (found[element] ??= []).push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function sources(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "generated" || entry.name === "node_modules" ? [] : sources(file);
    return entry.name.endsWith(".tsx") && !entry.name.includes(".test.") ? [file] : [];
  });
}

export function scan(root = repository) {
  const packages = (base) => (existsSync(path.join(root, base)) ? readdirSync(path.join(root, base)).map((name) => `${base}/${name}/src`) : []);
  const places = [
    ...[...packages("packages"), "apps/docs/src"].map((directory) => [directory, false]),
    ...[...packages("native/packages"), "native/apps/example/src"].map((directory) => [directory, true]),
  ];
  const found = {};
  for (const [directory, native] of places) {
    for (const file of sources(path.join(root, directory))) {
      const raw = rawElements(readFileSync(file, "utf8"), { native, name: file });
      if (Object.keys(raw).length) found[path.relative(root, file).split(path.sep).join("/")] = raw;
    }
  }
  return found;
}

/** Compares what is there with what is listed. `listed` is `{ file: { element: [count, reason] } }`. */
export function compare(found, listed) {
  const problems = [];
  for (const [file, raw] of Object.entries(found)) {
    for (const [element, lines] of Object.entries(raw)) {
      const [allowed = 0] = listed[file]?.[element] ?? [];
      const use = (file.startsWith("native/") ? NATIVE : WEB)[element];
      if (lines.length > allowed) problems.push(`${file}:${lines.join(",")} draws ${lines.length} <${element}>, ${allowed} listed. Use ${use}.`);
      if (lines.length < allowed) problems.push(`${file} draws ${lines.length} <${element}>, ${allowed} listed. Lower the number in component-reuse.json.`);
    }
  }
  for (const [file, entries] of Object.entries(listed)) {
    for (const [element, [, reason]] of Object.entries(entries)) {
      if (!found[file]?.[element]) problems.push(`${file} no longer draws <${element}>. Remove it from component-reuse.json.`);
      if (String(reason ?? "").trim().split(/\s+/).length < 4) problems.push(`${file} <${element}> has no reason in component-reuse.json.`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = scan();
  if (process.argv.includes("--list")) {
    for (const [file, raw] of Object.entries(found)) for (const [element, lines] of Object.entries(raw)) console.log(`${file} ${element} ${lines.length} (${lines.join(",")})`);
  } else {
    const problems = compare(found, JSON.parse(readFileSync(new URL("./component-reuse.json", import.meta.url), "utf8")));
    if (problems.length) {
      console.error(problems.join("\n"));
      process.exitCode = 1;
    } else console.log(`Components are reused: every raw element in ${Object.keys(found).length} files is listed with its reason.`);
  }
}
