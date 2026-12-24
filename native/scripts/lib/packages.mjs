/* What the generators know about native/packages: files, imports, exports and declarations, read with the TypeScript parser. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTypeScript } from "../virtari-native-check.mjs";

export const native = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const repository = path.resolve(native, "..");
export const ts = loadTypeScript(native);
export const SCOPE = "@virtari-packages/";
/** Packages without a component of their own. */
export const FOUNDATION = new Set(["native-core", "native-tokens", "native-utils", "native-primitives", "native-glass", "native-color-engine"]);

export const posix = (value) => value.split(path.sep).join("/");
export const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
export const readJson = (file) => JSON.parse(read(file));
export const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const pascal = (name) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
export const shortName = (id) => id.replace(/^native-/, "");

export function walk(directory, base = directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).sort((a, b) => byName(a.name, b.name)).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute, base) : entry.isFile() ? [posix(path.relative(base, absolute))] : [];
  });
}

const parsed = new Map();
export function parse(file) {
  if (!parsed.has(file)) parsed.set(file, ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  return parsed.get(file);
}

/** Every module a file asks for: import, export from, import() and require(). */
export function moduleNodes(file) {
  const found = [];
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) found.push(node.moduleSpecifier);
    else if (ts.isCallExpression(node) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0]) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === "require"))) found.push(node.arguments[0]);
    else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) found.push(node.argument.literal);
    ts.forEachChild(node, visit);
  };
  visit(parse(file));
  return found;
}
export const packageOf = (specifier) => specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/");

export function discoverPackages() {
  const root = path.join(native, "packages");
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(root, entry.name, "src/index.ts")))
    .map((entry) => entry.name).sort(byName)
    .map((id) => {
      const directory = path.join(root, id);
      const files = walk(path.join(directory, "src")).filter((file) => /\.(tsx?|json)$/.test(file) && !/\.test\.tsx?$/.test(file));
      const internal = new Set(), external = new Set();
      for (const file of files.filter((name) => !name.endsWith(".json"))) for (const { text } of moduleNodes(path.join(directory, "src", file))) {
        if (text.startsWith(".")) continue;
        const name = packageOf(text);
        if (name.startsWith(SCOPE)) { if (name !== SCOPE + id) internal.add(name.slice(SCOPE.length)); }
        else external.add(name);
      }
      return { id, name: SCOPE + id, short: shortName(id), directory, files, internal: [...internal].sort(byName), external: [...external].sort(byName) };
    });
}

/* ── Exports ─────────────────────────────────────────────────────────────── */

function resolveLocal(from, specifier) {
  const base = path.resolve(path.dirname(from), specifier);
  for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx"), base]) if (/\.tsx?$/.test(candidate) && existsSync(candidate)) return candidate;
  return null;
}
const hasExport = (node) => node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
const declaredNames = (node) => {
  if (ts.isVariableStatement(node)) return node.declarationList.declarations.filter((entry) => ts.isIdentifier(entry.name)).map((entry) => [entry.name.text, entry]);
  if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) && node.name) return [[node.name.text, node]];
  return [];
};

/** name → { file, node } for everything a file exports, followed through its own files. */
export function exportsOf(file, seen = new Set()) {
  const out = new Map(), stars = [];
  if (seen.has(file)) return { out, stars };
  seen.add(file);
  const source = parse(file);
  const local = new Map(source.statements.flatMap(declaredNames));
  for (const statement of source.statements) {
    if (hasExport(statement)) for (const [name, node] of declaredNames(statement)) out.set(name, { file, node });
    if (!ts.isExportDeclaration(statement)) continue;
    const specifier = statement.moduleSpecifier?.text;
    const target = specifier?.startsWith(".") ? resolveLocal(file, specifier) : null;
    if (!statement.exportClause) {
      if (target) { const inner = exportsOf(target, seen); inner.out.forEach((value, name) => { if (!out.has(name)) out.set(name, value); }); stars.push(...inner.stars); }
      else if (specifier) stars.push(specifier);
      continue;
    }
    if (!ts.isNamedExports(statement.exportClause)) continue;
    for (const element of statement.exportClause.elements) {
      const original = (element.propertyName ?? element.name).text;
      if (target) out.set(element.name.text, resolveName(target, original) ?? { file: target, node: null });
      else if (specifier) out.set(element.name.text, { file, node: null, from: specifier });
      else out.set(element.name.text, resolveName(file, original) ?? { file, node: local.get(original) ?? null });
    }
  }
  return { out, stars };
}

/** The declaration a name refers to inside a file: declared there, or imported from a file of the same package. */
export function resolveName(file, name) {
  const source = parse(file);
  for (const statement of source.statements) {
    for (const [declared, node] of declaredNames(statement)) if (declared === name) return { file, node };
  }
  for (const statement of source.statements) {
    const specifier = (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) ? statement.moduleSpecifier?.text : null;
    if (!specifier) continue;
    const bindings = ts.isImportDeclaration(statement) ? statement.importClause?.namedBindings : statement.exportClause;
    const element = bindings && (ts.isNamedImports(bindings) || ts.isNamedExports(bindings)) ? bindings.elements.find((entry) => entry.name.text === name) : null;
    if (element) {
      if (!specifier.startsWith(".")) return { file, node: null, from: specifier };
      const target = resolveLocal(file, specifier);
      return target ? resolveName(target, (element.propertyName ?? element.name).text) : null;
    }
    if (ts.isExportDeclaration(statement) && !statement.exportClause && specifier.startsWith(".")) {
      const target = resolveLocal(file, specifier);
      const found = target && resolveName(target, name);
      if (found) return found;
    }
  }
  return null;
}

/* ── Declarations as text ────────────────────────────────────────────────── */

const isType = (node) => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
export const kindOf = (node) => (!node ? "export" : isType(node) ? "type" : "value");
const doc = (node, source) => {
  const holder = ts.isVariableDeclaration(node) ? node.parent.parent : node;
  const comments = holder.jsDoc ?? [];
  return comments.length ? `${comments.at(-1).getText(source)}\n` : "";
};
const plain = (node, source) => node.getText(source).replace(/^export\s+/, "").replace(/^declare\s+/, "");
const parameters = (node, source) => node.parameters.map((parameter, index) => {
  if (ts.isIdentifier(parameter.name)) return parameter.getText(source);
  return `${index ? `options${index}` : "props"}${parameter.initializer ? "?" : ""}${parameter.type ? `: ${parameter.type.getText(source)}` : ""}`;
}).join(", ");
const signature = (node, source, name, arrow) => `${node.typeParameters ? `<${node.typeParameters.map((entry) => entry.getText(source)).join(", ")}>` : ""}(${parameters(node, source)})${node.type ? `${arrow ? " => " : ": "}${node.type.getText(source)}` : arrow ? " => …" : ""}`;

/** A declaration without its implementation. */
export function describe({ node, from }, name) {
  if (!node) return from ? `export { ${name} } from "${from}";` : `export { ${name} };`;
  const source = node.getSourceFile();
  if ((isType(node) || ts.isEnumDeclaration(node)) && node.name.text !== name) return `/** Another name for \`${node.name.text}\`. */\nexport type ${name} = ${node.name.text};`;
  if (isType(node) || ts.isEnumDeclaration(node)) return `${doc(node, source)}export ${plain(node, source)}`;
  if (ts.isFunctionDeclaration(node)) {
    // Overloads describe the function. The implementation signature does not.
    const overloads = source.statements.filter((entry) => ts.isFunctionDeclaration(entry) && entry.name?.text === node.name.text && !entry.body);
    return (overloads.length ? overloads : [node]).map((entry) => `${doc(entry, source)}export function ${name}${signature(entry, source, name, false)};`).join("\n");
  }
  if (ts.isVariableDeclaration(node)) {
    const init = node.initializer;
    if (node.type) return `${doc(node, source)}export const ${name}: ${node.type.getText(source)};`;
    if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) return `${doc(node, source)}export const ${name}: ${signature(init, source, name, true)};`;
    const text = init?.getText(source) ?? "";
    if (text.length <= 600) return `${doc(node, source)}export const ${name} = ${text};`;
    const object = init && ts.isAsExpression(init) ? init.expression : init;
    const keys = object && ts.isObjectLiteralExpression(object) ? object.properties.map((entry) => entry.name?.text).filter(Boolean) : [];
    return `${doc(node, source)}export const ${name}: ${keys.length ? `{ ${keys.slice(0, 24).map((key) => (/^[A-Za-z_]\w*$/.test(key) ? key : JSON.stringify(key))).join(", ")}${keys.length > 24 ? `, … ${keys.length - 24} more` : ""} }` : "see the source"};`;
  }
  return `${doc(node, source)}export ${plain(node, source).split("{")[0].trim()};`;
}

/** `size = "md"` in a component's destructured props. */
export function defaultsOf({ node }) {
  const fn = node && (ts.isFunctionDeclaration(node) ? node : ts.isVariableDeclaration(node) && node.initializer && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) ? node.initializer : null);
  const pattern = fn?.parameters[0]?.name;
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return [];
  const source = node.getSourceFile();
  return pattern.elements.filter((entry) => entry.initializer).map((entry) => [(entry.propertyName ?? entry.name).getText(source), entry.initializer.getText(source)]).filter(([, value]) => value.length <= 80);
}

/** Type names a declaration mentions, with where each comes from. */
export function mentioned({ node }) {
  const names = new Set();
  if (!node) return names;
  const visit = (child) => {
    if (ts.isTypeReferenceNode(child)) names.add(ts.isIdentifier(child.typeName) ? child.typeName.text : "");
    else if (ts.isExpressionWithTypeArguments(child) && ts.isIdentifier(child.expression)) names.add(child.expression.text);
    if (ts.isBlock(child)) return;
    ts.forEachChild(child, visit);
  };
  visit(node);
  names.delete("");
  return names;
}

/* ── Output ──────────────────────────────────────────────────────────────── */

/** Files that are missing, changed, or no longer produced. `owned` are directories only this generator writes to. */
export function compare(output, owned) {
  const problems = [];
  for (const [relative, expected] of output) {
    const absolute = path.join(native, relative);
    if (!existsSync(absolute)) problems.push(`missing ${relative}`);
    else if (read(absolute) !== expected) problems.push(`stale ${relative}`);
  }
  for (const directory of owned) for (const file of walk(path.join(native, directory))) if (!output.has(`${directory}/${file}`)) problems.push(`extra ${directory}/${file}`);
  return problems;
}
