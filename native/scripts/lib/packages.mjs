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
export const FOUNDATION = new Set(["native-core", "native-tokens", "native-utils", "native-primitives", "native-travel", "native-color-engine", "native-charts-core", "native-shaders-core", "native-editor-document"]);

/** Installed only when asked for by name: `virtari-all` leaves them out. */
export const isOptional = (id) => isSurface(id) || id === "native-fonts";

/** A surface mode, `native-surface-<mode>`: installed on its own, never with the rest. */
export const isSurface = (id) => id.startsWith("native-surface-");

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
      // Kotlin, Gradle and the Expo module config of a package with native code of its own.
      const nativeFiles = [...walk(path.join(directory, "android")).filter((file) => !/^(build|\.gradle|\.cxx)\//.test(file)).map((file) => `android/${file}`), ...(existsSync(path.join(directory, "expo-module.config.json")) ? ["expo-module.config.json"] : [])];
      return { id, name: SCOPE + id, short: shortName(id), directory, files, nativeFiles, internal: [...internal].sort(byName), external: [...external].sort(byName) };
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

const isType = (node) => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
export const kindOf = (node) => (!node ? "export" : isType(node) ? "type" : "value");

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
